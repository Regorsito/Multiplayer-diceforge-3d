import * as CANNON from '../vendor/cannon-es.js';
import { getCannonShape, readDieResult } from './dice-geometry.js';

export const ARENA_HALF_W = 6.2;
export const ARENA_HALF_D = 4.2;

// 120Hz internal physics for smooth, realistic polyhedron collisions; 30fps recorded keyframes.
const FIXED_DT = 1 / 120;
const RECORD_STRIDE = 4;
const SETTLE_STEPS_REQUIRED = 26;

// Exact center-to-face resting height on the floor for each die type (at scale 1.0)
const DIE_REST_HEIGHT = {
  d4: 0.44,
  d6: 0.72,
  d8: 0.65,
  d10: 0.76,
  d100_tens: 0.76,
  d100_ones: 0.76,
  d12: 0.87,
  d20: 0.92,
};

// Conservative physical inner radius (only used to stop true geometric interpenetration)
const DIE_SOLID_RADIUS = {
  d4: 0.72,
  d6: 0.74,
  d8: 0.74,
  d10: 0.78,
  d100_tens: 0.78,
  d100_ones: 0.78,
  d12: 0.88,
  d20: 0.92,
};

function getRestHeight(type, scale = 1) {
  return (DIE_REST_HEIGHT[type] || 0.72) * scale;
}

function getSolidRadius(type, scale = 1) {
  return (DIE_SOLID_RADIUS[type] || 0.76) * scale;
}

/**
 * Dynamically scales dice down smoothly when throwing many dice at once
 * so every die has generous room to roll and settle naturally on the felt.
 */
export function computeDieScale(physicalCount) {
  if (physicalCount <= 6) return 1.0;
  const raw = Math.sqrt(7.2 / physicalCount);
  const clamped = Math.max(0.62, Math.min(1.0, raw));
  return Math.round(clamped * 100) / 100;
}

/**
 * Expand requested dice pool into physical dice instances to spawn.
 */
export function expandDicePool(poolEntries) {
  const physical = [];
  let pairCounter = 0;

  for (const entry of poolEntries) {
    const count = Math.max(0, Math.min(20, entry.count | 0));
    for (let i = 0; i < count; i++) {
      if (physical.length >= 20) break;
      if (entry.type === 'd100') {
        if (physical.length + 2 > 20) break;
        const pairId = `p${pairCounter++}`;
        physical.push({ type: 'd100_tens', displayType: 'd100', pairId, role: 'tens' });
        physical.push({ type: 'd100_ones', displayType: 'd100', pairId, role: 'ones' });
      } else {
        physical.push({ type: entry.type, displayType: entry.type, pairId: null, role: null });
      }
    }
  }
  return physical;
}

/**
 * Generates guaranteed non-overlapping 3D spawn positions at natural wrist-toss height.
 */
function generateSafeSpawnPositions(count, dirX, dirZ, dieScale) {
  const pad = Math.max(0.95, 1.35 * dieScale);
  const marginX = ARENA_HALF_W - pad;
  const marginZ = ARENA_HALF_D - pad;
  const minSep = Math.max(1.65, 2.5 * dieScale);
  const positions = [];

  const wideThrow = count >= 8;
  const anchorX = wideThrow ? -dirX * 0.7 : Math.max(-marginX + 1.0, Math.min(marginX - 1.0, -dirX * 2.5));
  const anchorZ = wideThrow ? -dirZ * 0.4 : Math.max(-marginZ + 0.8, Math.min(marginZ - 0.8, -dirZ * 1.1));

  for (let i = 0; i < count; i++) {
    let placed = null;

    for (let layer = 0; layer < 4 && !placed; layer++) {
      // Natural wrist-level toss height (not dropped from way up high)
      const baseY = 2.05 + layer * (2.15 * dieScale + 0.35);
      const spreadX = wideThrow
        ? marginX * 2
        : Math.min(marginX * 2, 4.4 + layer * 1.6 + count * 0.4);
      const spreadZ = wideThrow
        ? marginZ * 2
        : Math.min(marginZ * 2, 4.2 + layer * 1.4 + count * 0.3);

      for (let attempt = 0; attempt < 90; attempt++) {
        const rx = anchorX + (Math.random() - 0.5) * spreadX;
        const rz = anchorZ + (Math.random() - 0.5) * spreadZ;
        const px = Math.max(-marginX, Math.min(marginX, rx));
        const pz = Math.max(-marginZ, Math.min(marginZ, rz));
        const py = baseY + Math.random() * 0.4;

        let ok = true;
        for (const p of positions) {
          const dist2D = Math.hypot(px - p.x, pz - p.z);
          const dist3D = Math.hypot(px - p.x, py - p.y, pz - p.z);
          if (layer === 0 ? dist2D < minSep : dist3D < minSep) {
            ok = false;
            break;
          }
        }
        if (ok) {
          placed = { x: px, y: py, z: pz };
          break;
        }
      }
    }

    if (!placed) {
      const cols = 5;
      const rows = 4;
      const col = i % cols;
      const row = Math.floor(i / cols) % rows;
      const cellW = (marginX * 2) / Math.max(1, cols - 1);
      const cellD = (marginZ * 2) / Math.max(1, rows - 1);
      placed = {
        x: -marginX + col * cellW,
        y: 2.2 + Math.floor(i / 20) * 2.1 + (row % 2) * 0.2,
        z: -marginZ + row * cellD,
      };
    }

    positions.push(placed);
  }

  return positions;
}

/**
 * Synchronously simulates a realistic, weighty 3D tabletop dice roll.
 */
export function simulateDiceRoll(poolEntries, options = {}) {
  const physicalDice = expandDicePool(poolEntries);
  if (physicalDice.length === 0) return null;

  const dieScale = computeDieScale(physicalDice.length);
  const maxSteps = physicalDice.length >= 10 ? 780 : 640;
  const modifier = Number.isFinite(options.modifier) ? Math.trunc(options.modifier) : 0;
  const throwVec = options.throwVector || null;

  // Weighty tabletop gravity + realistic damped felt/wood/resin contact materials
  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -45, 0),
  });
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = false;
  world.solver.iterations = 20;
  world.defaultContactMaterial.contactEquationStiffness = 2e7;
  world.defaultContactMaterial.contactEquationRelaxation = 4;

  const diceMat = new CANNON.Material('dice');
  const floorMat = new CANNON.Material('floor');
  const wallMat = new CANNON.Material('wall');

  // Padded felt absorbs excess vertical bounce so dice tumble & settle naturally
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, floorMat, {
      friction: 0.52,
      restitution: 0.21,
    })
  );
  // Walnut wood rail gives a crisp, controlled bank
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, wallMat, {
      friction: 0.28,
      restitution: 0.35,
    })
  );
  // Resin-on-resin: low friction so dice slide cleanly off one another without rubbery bouncing
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, diceMat, {
      friction: 0.14,
      restitution: 0.26,
    })
  );

  // Floor plane (y = 0, facing +Y)
  const floorBody = new CANNON.Body({ mass: 0, material: floorMat });
  floorBody.addShape(new CANNON.Plane());
  floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  floorBody.userData = { kind: 'floor' };
  world.addBody(floorBody);

  // Ceiling plane (y = 14, facing -Y)
  const ceilBody = new CANNON.Body({ mass: 0, material: wallMat });
  ceilBody.addShape(new CANNON.Plane());
  ceilBody.position.set(0, 14, 0);
  ceilBody.quaternion.setFromEuler(Math.PI / 2, 0, 0);
  ceilBody.userData = { kind: 'wall' };
  world.addBody(ceilBody);

  // 4 inner tray walls
  const walls = [
    { pos: [0, 0, -ARENA_HALF_D], rot: [0, 0, 0] },
    { pos: [0, 0, ARENA_HALF_D], rot: [0, Math.PI, 0] },
    { pos: [-ARENA_HALF_W, 0, 0], rot: [0, Math.PI / 2, 0] },
    { pos: [ARENA_HALF_W, 0, 0], rot: [0, -Math.PI / 2, 0] },
  ];
  for (const w of walls) {
    const wb = new CANNON.Body({ mass: 0, material: wallMat });
    wb.addShape(new CANNON.Plane());
    wb.position.set(w.pos[0], w.pos[1], w.pos[2]);
    wb.quaternion.setFromEuler(w.rot[0], w.rot[1], w.rot[2]);
    wb.userData = { kind: 'wall' };
    world.addBody(wb);
  }

  // Natural tabletop throw vector
  let dirX, dirZ, speedBase;
  if (throwVec && Math.hypot(throwVec.vx, throwVec.vz) > 0.2) {
    const mag = Math.hypot(throwVec.vx, throwVec.vz);
    dirX = throwVec.vx / mag;
    dirZ = throwVec.vz / mag;
    speedBase = Math.max(7.5, Math.min(15.5, mag * 0.72));
  } else {
    const fromLeft = Math.random() < 0.5;
    const angle = fromLeft
      ? (Math.random() - 0.5) * 0.48
      : Math.PI + (Math.random() - 0.5) * 0.48;
    dirX = Math.cos(angle);
    dirZ = Math.sin(angle);
    speedBase = physicalDice.length >= 10 ? 5.2 + Math.random() * 2.8 : 7.8 + Math.random() * 3.4;
  }

  const perpX = -dirZ;
  const perpZ = dirX;
  const spawnPositions = generateSafeSpawnPositions(physicalDice.length, dirX, dirZ, dieScale);

  const bodies = [];
  const restHeights = [];
  const solidRadii = [];
  const impacts = [];
  let currentFrame = 0;

  physicalDice.forEach((die, idx) => {
    const shape = getCannonShape(die.type, dieScale);
    const body = new CANNON.Body({
      mass: 1.0,
      material: diceMat,
      linearDamping: 0.18,
      angularDamping: 0.24,
    });
    body.addShape(shape);
    body.userData = { kind: 'die', idx };

    const sp = spawnPositions[idx];
    body.position.set(sp.x, sp.y, sp.z);

    // Uniform random 3D initial rotation (Shoemake algorithm)
    const u1 = Math.random();
    const u2 = Math.random() * Math.PI * 2;
    const u3 = Math.random() * Math.PI * 2;
    const s1 = Math.sqrt(1 - u1);
    const s2 = Math.sqrt(u1);
    body.quaternion.set(
      s1 * Math.sin(u2),
      s1 * Math.cos(u2),
      s2 * Math.sin(u3),
      s2 * Math.cos(u3)
    );

    const spd = speedBase * (0.82 + Math.random() * 0.32);
    const lateral = (Math.random() - 0.5) * 3.2;
    body.velocity.set(
      dirX * spd + perpX * lateral,
      -1.2 - Math.random() * 1.4,
      dirZ * spd + perpZ * lateral
    );

    // Natural wrist tumble spin (energetic but not chaotic)
    body.angularVelocity.set(
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 18
    );

    body.addEventListener('collide', (ev) => {
      if (impacts.length > 110) return;
      const other = ev.body;
      const otherKind = other?.userData?.kind || 'floor';

      if (otherKind === 'die' && other.userData.idx < idx) return;

      let impactVel = 0;
      try {
        impactVel = Math.abs(ev.contact.getImpactVelocityAlongNormal());
      } catch {
        impactVel = 0;
      }
      if (impactVel < 0.4 && other) {
        const dvx = body.velocity.x - other.velocity.x;
        const dvy = body.velocity.y - other.velocity.y;
        const dvz = body.velocity.z - other.velocity.z;
        impactVel = Math.hypot(dvx, dvy, dvz) * 0.55;
      }
      if (impactVel < 1.1) return;

      const intensity = Math.min(1, Math.max(0.14, (impactVel - 0.9) / 11));
      const prev = impacts[impacts.length - 1];
      if (prev && prev.f === currentFrame && prev.k === otherKind) {
        if (intensity > prev.v) prev.v = Math.round(intensity * 100) / 100;
        return;
      }
      impacts.push({
        f: currentFrame,
        v: Math.round(intensity * 100) / 100,
        k: otherKind,
      });
    });

    world.addBody(body);
    bodies.push(body);
    restHeights.push(getRestHeight(die.type, dieScale));
    solidRadii.push(getSolidRadius(die.type, dieScale));
  });

  const frames = [];

  const recordFrame = () => {
    const f = new Array(bodies.length * 7);
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const base = i * 7;
      f[base] = Math.round(b.position.x * 1000);
      f[base + 1] = Math.round(b.position.y * 1000);
      f[base + 2] = Math.round(b.position.z * 1000);
      f[base + 3] = Math.round(b.quaternion.x * 10000);
      f[base + 4] = Math.round(b.quaternion.y * 10000);
      f[base + 5] = Math.round(b.quaternion.z * 10000);
      f[base + 6] = Math.round(b.quaternion.w * 10000);
    }
    frames.push(f);
  };

  /**
   * Gentle, zero-popcorn anti-interlock & natural slide-off guard:
   * - Never adds sudden upward impulses or bouncy velocity kicks.
   * - Only resolves true geometric overlap (penetration) positionally.
   * - If one die lands directly on top of another, gently glides it sideways so it
   *   tumbles naturally off onto the felt floor instead of balancing or popping.
   */
  const gentleAntiStickAndSlideOff = () => {
    const n = bodies.length;
    if (n < 2) return;
    const wallMargin = Math.max(0.68, 0.9 * dieScale);

    for (let i = 0; i < n; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < n; j++) {
        const b = bodies[j];
        const dx = b.position.x - a.position.x;
        const dy = b.position.y - a.position.y;
        const dz = b.position.z - a.position.z;
        const dist2D = Math.hypot(dx, dz);
        const dist3D = Math.hypot(dx, dy, dz);
        const sumSolid = solidRadii[i] + solidRadii[j];

        // 1. True geometric penetration guard (prevents convex-hull interlocking without bouncing!)
        if (dist3D < sumSolid * 0.96) {
          let hx = dx;
          let hz = dz;
          let hLen = dist2D;
          if (hLen < 0.01) {
            const ang = (i * 2.39996 + j * 1.1) % (Math.PI * 2);
            hx = Math.cos(ang);
            hz = Math.sin(ang);
            hLen = 1;
          }
          const nx = hx / hLen;
          const nz = hz / hLen;
          const overlap = sumSolid * 0.98 - dist3D;
          const halfPush = Math.min(0.14, overlap * 0.45);

          a.position.x = Math.max(-ARENA_HALF_W + wallMargin, Math.min(ARENA_HALF_W - wallMargin, a.position.x - nx * halfPush));
          a.position.z = Math.max(-ARENA_HALF_D + wallMargin, Math.min(ARENA_HALF_D - wallMargin, a.position.z - nz * halfPush));
          b.position.x = Math.max(-ARENA_HALF_W + wallMargin, Math.min(ARENA_HALF_W - wallMargin, b.position.x + nx * halfPush));
          b.position.z = Math.max(-ARENA_HALF_D + wallMargin, Math.min(ARENA_HALF_D - wallMargin, b.position.z + nz * halfPush));

          // Cancel inward approach velocity without adding artificial bouncy kick
          const relVn = (b.velocity.x - a.velocity.x) * nx + (b.velocity.z - a.velocity.z) * nz;
          if (relVn < 0) {
            const damp = -relVn * 0.5;
            a.velocity.x -= nx * damp;
            a.velocity.z -= nz * damp;
            b.velocity.x += nx * damp;
            b.velocity.z += nz * damp;
          }
          continue;
        }

        // 2. Smooth natural slide-off when one die lands on top of another near the floor
        const stackBand = (restHeights[i] + restHeights[j]) * 1.75;
        const heightDiff = Math.abs(dy);
        if (
          dist2D < sumSolid * 1.05 &&
          heightDiff > Math.min(restHeights[i], restHeights[j]) * 0.6 &&
          heightDiff < stackBand
        ) {
          const upper = a.position.y > b.position.y ? a : b;
          const lower = upper === a ? b : a;
          const lowerRest = upper === a ? restHeights[j] : restHeights[i];

          // Only slide off once the lower die is near/on the felt
          if (lower.position.y < lowerRest * 1.9) {
            let sx = upper.position.x - lower.position.x;
            let sz = upper.position.z - lower.position.z;
            let sLen = Math.hypot(sx, sz);
            if (sLen < 0.05) {
              // Slide gently toward the center of the tray if directly centered on top
              sx = -upper.position.x * 0.4 + Math.cos(i * 2.1 + j);
              sz = -upper.position.z * 0.4 + Math.sin(i * 2.1 + j);
              sLen = Math.hypot(sx, sz) || 1;
            }
            const snx = sx / sLen;
            const snz = sz / sLen;

            // Gentle horizontal glide + subtle rolling torque (zero upward jump!)
            upper.velocity.x += snx * 0.22;
            upper.velocity.z += snz * 0.22;
            upper.angularVelocity.x += snz * 0.35;
            upper.angularVelocity.z -= snx * 0.35;
          }
        }
      }
    }
  };

  recordFrame();

  let settledStreak = 0;
  let tipAttempts = 0;

  for (let step = 1; step <= maxSteps; step++) {
    world.step(FIXED_DT);
    gentleAntiStickAndSlideOff();

    if (step % RECORD_STRIDE === 0) {
      currentFrame = frames.length;
      recordFrame();
    }

    // Check if all dice have come to rest
    let allSlow = true;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (b.velocity.lengthSquared() > 0.012 || b.angularVelocity.lengthSquared() > 0.02) {
        allSlow = false;
        break;
      }
    }

    if (allSlow) {
      // ONLY intervene if a die is genuinely cocked on an edge OR genuinely stacked on top of another die.
      // Never pop dice upward — use pure horizontal slide or gentle rotational tip!
      let needsGentleTip = false;
      if (tipAttempts < 5 && step < maxSteps - 60) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const res = readDieResult(physicalDice[i].type, b.quaternion);
          const isCocked = res.alignment < 0.87;
          const isStacked = b.position.y > restHeights[i] + 0.34 * dieScale;

          if (isStacked) {
            needsGentleTip = true;
            // Slide smoothly off horizontally toward open space (vy = 0, no popcorn hop!)
            let sx = -b.position.x * 0.3;
            let sz = -b.position.z * 0.3;
            for (let j = 0; j < bodies.length; j++) {
              if (i === j) continue;
              const o = bodies[j];
              const ddx = b.position.x - o.position.x;
              const ddz = b.position.z - o.position.z;
              const d2 = Math.hypot(ddx, ddz);
              if (d2 < (solidRadii[i] + solidRadii[j]) * 1.4 && d2 > 0.001) {
                sx += ddx / d2;
                sz += ddz / d2;
              }
            }
            const sMag = Math.hypot(sx, sz) || 1;
            b.velocity.set((sx / sMag) * 2.4, 0, (sz / sMag) * 2.4);
            b.angularVelocity.set((sz / sMag) * 3.5, 0, -(sx / sMag) * 3.5);
          } else if (isCocked) {
            needsGentleTip = true;
            // Pure gentle rotational nudge to tip flat onto a face (zero upward pop!)
            b.angularVelocity.set(
              (Math.random() - 0.5) * 4.2,
              (Math.random() - 0.5) * 1.5,
              (Math.random() - 0.5) * 4.2
            );
          }
        }
      }

      if (needsGentleTip) {
        tipAttempts++;
        settledStreak = 0;
      } else {
        settledStreak++;
        if (settledStreak >= SETTLE_STEPS_REQUIRED) {
          break;
        }
      }
    } else {
      settledStreak = 0;
    }
  }

  recordFrame();

  const diceOut = physicalDice.map((die, idx) => {
    const b = bodies[idx];
    const read = readDieResult(die.type, b.quaternion);
    return {
      type: die.type,
      displayType: die.displayType,
      pairId: die.pairId,
      role: die.role,
      value: read.value,
      label: read.label,
    };
  });

  const logicalResults = [];
  const d100Pairs = new Map();

  for (const d of diceOut) {
    if (d.pairId) {
      if (!d100Pairs.has(d.pairId)) d100Pairs.set(d.pairId, {});
      d100Pairs.get(d.pairId)[d.role] = d.value;
    } else {
      logicalResults.push({
        type: d.displayType,
        value: d.value,
        isCrit: d.displayType === 'd20' && d.value === 20,
        isFumble: d.displayType === 'd20' && d.value === 1,
      });
    }
  }

  for (const pair of d100Pairs.values()) {
    const tens = pair.tens || 0;
    const ones = pair.ones || 0;
    const combined = tens === 0 && ones === 0 ? 100 : tens + ones;
    logicalResults.push({
      type: 'd100',
      value: combined,
      detail: `${tens === 0 ? '00' : tens} + ${ones}`,
      isCrit: combined === 100,
      isFumble: combined === 1,
    });
  }

  const diceSum = logicalResults.reduce((acc, r) => acc + r.value, 0);
  const total = diceSum + modifier;

  return {
    dice: diceOut,
    dieScale,
    results: logicalResults,
    modifier,
    diceSum,
    total,
    frames,
    impacts,
    fps: Math.round(1 / (FIXED_DT * RECORD_STRIDE)),
  };
}
