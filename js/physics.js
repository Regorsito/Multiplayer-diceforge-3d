import * as CANNON from '../vendor/cannon-es.js';
import { getCannonShape, readDieResult } from './dice-geometry.js';

export const ARENA_HALF_W = 6.2;
export const ARENA_HALF_D = 4.2;

// Higher physics precision (120Hz) prevents convex polyhedra from tunneling or interlocking,
// while recording every 4th step keeps network/playback keyframes compact at 30fps.
const FIXED_DT = 1 / 120;
const RECORD_STRIDE = 4;
const SETTLE_STEPS_REQUIRED = 24;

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

// Safe anti-interlock clearance radius (at scale 1.0) so sharp polyhedra never clip or wedge
const DIE_CLEAR_RADIUS = {
  d4: 0.92,
  d6: 0.82,
  d8: 0.86,
  d10: 0.9,
  d100_tens: 0.9,
  d100_ones: 0.9,
  d12: 0.96,
  d20: 1.0,
};

function getRestHeight(type, scale = 1) {
  return (DIE_REST_HEIGHT[type] || 0.72) * scale;
}

function getClearRadius(type, scale = 1) {
  return (DIE_CLEAR_RADIUS[type] || 0.88) * scale;
}

/**
 * Dynamically scales dice down smoothly when throwing many dice at once
 * so every single die has ample room to land flat on the felt tray without stacking.
 */
export function computeDieScale(physicalCount) {
  if (physicalCount <= 6) return 1.0;
  // Keeps total occupied floor area comfortably below tray area even at 20 dice
  const raw = Math.sqrt(7.2 / physicalCount);
  const clamped = Math.max(0.62, Math.min(1.0, raw));
  return Math.round(clamped * 100) / 100;
}

/**
 * Expand requested dice pool (e.g. [{ type: 'd20', count: 2 }, { type: 'd100', count: 1 }])
 * into physical dice instances to spawn.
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
 * Generates guaranteed non-overlapping 3D spawn positions safely inside the tray bounds.
 * When throwing many dice, spreads them cleanly across the entire tray in a single air layer
 * (only adding a second layer if strictly needed) so dice never rain directly onto each other.
 */
function generateSafeSpawnPositions(count, dirX, dirZ, dieScale) {
  const pad = Math.max(0.95, 1.35 * dieScale);
  const marginX = ARENA_HALF_W - pad;
  const marginZ = ARENA_HALF_D - pad;
  const minSep = Math.max(1.65, 2.55 * dieScale);
  const positions = [];

  // For small throws, launch from one side; for large throws, spread across the whole tray
  const wideThrow = count >= 8;
  const anchorX = wideThrow ? -dirX * 0.6 : Math.max(-marginX + 1.0, Math.min(marginX - 1.0, -dirX * 2.4));
  const anchorZ = wideThrow ? -dirZ * 0.4 : Math.max(-marginZ + 0.8, Math.min(marginZ - 0.8, -dirZ * 1.1));

  for (let i = 0; i < count; i++) {
    let placed = null;

    for (let layer = 0; layer < 4 && !placed; layer++) {
      const baseY = 2.6 + layer * (2.3 * dieScale + 0.4);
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
        const py = baseY + Math.random() * 0.45;

        let ok = true;
        for (const p of positions) {
          // Enforce horizontal separation even across layers so upper dice don't drop straight onto lower ones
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

    // Clean deterministic grid fallback (5 cols x 4 rows = 20 non-overlapping slots!)
    if (!placed) {
      const cols = 5;
      const rows = 4;
      const col = i % cols;
      const row = Math.floor(i / cols) % rows;
      const cellW = (marginX * 2) / Math.max(1, cols - 1);
      const cellD = (marginZ * 2) / Math.max(1, rows - 1);
      placed = {
        x: -marginX + col * cellW,
        y: 2.8 + Math.floor(i / 20) * 2.4 + (row % 2) * 0.25,
        z: -marginZ + row * cellD,
      };
    }

    positions.push(placed);
  }

  return positions;
}

/**
 * Synchronously simulates a complete 3D dice throw and returns:
 * - dice: metadata + exact final face results
 * - dieScale: uniform scale factor applied to both physics and 3D visuals
 * - results: logical results (combining d100 pairs)
 * - total: sum of results + modifier
 * - frames: compact quantized keyframe array (30fps) for identical playback on every device
 * - impacts: collision sound cue events { f: frameIndex, v: intensity 0..1, k: 'floor'|'wall'|'die' }
 * - fps: 30
 */
export function simulateDiceRoll(poolEntries, options = {}) {
  const physicalDice = expandDicePool(poolEntries);
  if (physicalDice.length === 0) return null;

  const dieScale = computeDieScale(physicalDice.length);
  const maxSteps = physicalDice.length >= 10 ? 820 : 680;
  const modifier = Number.isFinite(options.modifier) ? Math.trunc(options.modifier) : 0;
  const throwVec = options.throwVector || null;

  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -38, 0),
  });
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = false;
  world.solver.iterations = 18;
  world.defaultContactMaterial.contactEquationStiffness = 1e7;
  world.defaultContactMaterial.contactEquationRelaxation = 3;

  const diceMat = new CANNON.Material('dice');
  const floorMat = new CANNON.Material('floor');
  const wallMat = new CANNON.Material('wall');

  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, floorMat, {
      friction: 0.42,
      restitution: 0.36,
    })
  );
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, wallMat, {
      friction: 0.22,
      restitution: 0.52,
    })
  );
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, diceMat, {
      friction: 0.14, // Low die-on-die friction helps dice slide right off each other instead of stacking!
      restitution: 0.55,
    })
  );

  // Floor plane (y = 0, facing +Y)
  const floorBody = new CANNON.Body({ mass: 0, material: floorMat });
  floorBody.addShape(new CANNON.Plane());
  floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  floorBody.userData = { kind: 'floor' };
  world.addBody(floorBody);

  // Ceiling plane (y = 16, facing -Y) so dice never escape
  const ceilBody = new CANNON.Body({ mass: 0, material: wallMat });
  ceilBody.addShape(new CANNON.Plane());
  ceilBody.position.set(0, 16, 0);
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

  // Choose throw direction: user swipe vector or randomized natural throw
  let dirX, dirZ, speedBase;
  if (throwVec && Math.hypot(throwVec.vx, throwVec.vz) > 0.2) {
    const mag = Math.hypot(throwVec.vx, throwVec.vz);
    dirX = throwVec.vx / mag;
    dirZ = throwVec.vz / mag;
    speedBase = Math.max(8.5, Math.min(17, mag * 0.78));
  } else {
    const fromLeft = Math.random() < 0.5;
    const angle = fromLeft
      ? (Math.random() - 0.5) * 0.5
      : Math.PI + (Math.random() - 0.5) * 0.5;
    dirX = Math.cos(angle);
    dirZ = Math.sin(angle);
    // Slightly calmer horizontal speed for large pools so they don't pile up against the far wall
    speedBase = physicalDice.length >= 10 ? 5.5 + Math.random() * 3.0 : 8.5 + Math.random() * 3.8;
  }

  const perpX = -dirZ;
  const perpZ = dirX;
  const spawnPositions = generateSafeSpawnPositions(physicalDice.length, dirX, dirZ, dieScale);

  const bodies = [];
  const restHeights = [];
  const clearRadii = [];
  const impacts = [];
  let currentFrame = 0;

  physicalDice.forEach((die, idx) => {
    const shape = getCannonShape(die.type, dieScale);
    const body = new CANNON.Body({
      mass: 1.0,
      material: diceMat,
      linearDamping: 0.16,
      angularDamping: 0.18,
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

    const spd = speedBase * (0.8 + Math.random() * 0.36);
    const lateral = (Math.random() - 0.5) * 3.8;
    body.velocity.set(
      dirX * spd + perpX * lateral,
      -2.2 - Math.random() * 2.0,
      dirZ * spd + perpZ * lateral
    );

    body.angularVelocity.set(
      (Math.random() - 0.5) * 24,
      (Math.random() - 0.5) * 24,
      (Math.random() - 0.5) * 24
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
    clearRadii.push(getClearRadius(die.type, dieScale));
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
   * Horizontal-first anti-interlock & anti-stacking guard:
   * - Prevents convex polyhedra from wedging/penetrating.
   * - Never lifts one die UP onto another die; instead slides overlapping/stacked dice
   *   cleanly apart horizontally so every die lands flat on the felt floor.
   */
  const separateAndPreventStacking = () => {
    const n = bodies.length;
    if (n < 2) return;
    const wallMargin = Math.max(0.65, 0.88 * dieScale);

    for (let i = 0; i < n; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < n; j++) {
        const b = bodies[j];
        let dx = b.position.x - a.position.x;
        let dy = b.position.y - a.position.y;
        let dz = b.position.z - a.position.z;
        const dist2D = Math.hypot(dx, dz);
        const dist3D = Math.hypot(dx, dy, dz);
        const minHoriz = (clearRadii[i] + clearRadii[j]) * 1.03;

        // Case 1: One die is sitting/landing on top of another die -> slide upper die off horizontally!
        const verticalStackBand = (restHeights[i] + restHeights[j]) * 1.85;
        if (dist2D < minHoriz && Math.abs(dy) < verticalStackBand) {
          let hx = dx;
          let hz = dz;
          let hLen = dist2D;
          if (hLen < 0.02) {
            const ang = (i * 2.39996 + j * 1.1) % (Math.PI * 2);
            hx = Math.cos(ang);
            hz = Math.sin(ang);
            hLen = 1;
          }
          const nx = hx / hLen;
          const nz = hz / hLen;

          // If truly stacked (one clearly above the other near the floor), push the upper die sideways off!
          const heightDiff = Math.abs(dy);
          const isVerticalStack = heightDiff > Math.min(restHeights[i], restHeights[j]) * 0.65;

          if (isVerticalStack && (a.position.y < restHeights[i] * 2.4 || b.position.y < restHeights[j] * 2.4)) {
            const upper = a.position.y > b.position.y ? a : b;
            const sign = upper === b ? 1 : -1;
            const slide = Math.min(0.18, (minHoriz - dist2D) * 0.45);
            upper.position.x = Math.max(
              -ARENA_HALF_W + wallMargin,
              Math.min(ARENA_HALF_W - wallMargin, upper.position.x + nx * sign * slide)
            );
            upper.position.z = Math.max(
              -ARENA_HALF_D + wallMargin,
              Math.min(ARENA_HALF_D - wallMargin, upper.position.z + nz * sign * slide)
            );
            upper.velocity.x += nx * sign * 0.45;
            upper.velocity.z += nz * sign * 0.45;
            continue;
          }

          // Case 2: Side-by-side interpenetration/wedging -> push both cleanly apart horizontally
          if (dist3D < minHoriz) {
            const overlap = minHoriz - dist3D;
            const halfPush = overlap * 0.54;
            a.position.x = Math.max(
              -ARENA_HALF_W + wallMargin,
              Math.min(ARENA_HALF_W - wallMargin, a.position.x - nx * halfPush)
            );
            a.position.z = Math.max(
              -ARENA_HALF_D + wallMargin,
              Math.min(ARENA_HALF_D - wallMargin, a.position.z - nz * halfPush)
            );
            b.position.x = Math.max(
              -ARENA_HALF_W + wallMargin,
              Math.min(ARENA_HALF_W - wallMargin, b.position.x + nx * halfPush)
            );
            b.position.z = Math.max(
              -ARENA_HALF_D + wallMargin,
              Math.min(ARENA_HALF_D - wallMargin, b.position.z + nz * halfPush)
            );

            const relVn = (b.velocity.x - a.velocity.x) * nx + (b.velocity.z - a.velocity.z) * nz;
            if (relVn < 1.4) {
              const kick = (1.6 - relVn) * 0.5;
              a.velocity.x -= nx * kick;
              a.velocity.z -= nz * kick;
              b.velocity.x += nx * kick;
              b.velocity.z += nz * kick;
            }
          }
        }
      }
    }
  };

  recordFrame();

  let settledStreak = 0;
  let nudgeCount = 0;

  for (let step = 1; step <= maxSteps; step++) {
    world.step(FIXED_DT);
    separateAndPreventStacking();

    if (step % RECORD_STRIDE === 0) {
      currentFrame = frames.length;
      recordFrame();
    }

    // Check if all dice have come to rest
    let allSlow = true;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (b.velocity.lengthSquared() > 0.014 || b.angularVelocity.lengthSquared() > 0.024) {
        allSlow = false;
        break;
      }
    }

    if (allSlow) {
      // Check for cocked, stacked, or crowded dice
      let needsUnstick = false;
      if (nudgeCount < 10 && step < maxSteps - 70) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const res = readDieResult(physicalDice[i].type, b.quaternion);
          const isCocked = res.alignment < 0.89;
          const isStacked = b.position.y > restHeights[i] + 0.26 * dieScale;

          let wedgedDirX = 0;
          let wedgedDirZ = 0;
          let isWedged = false;
          for (let j = 0; j < bodies.length; j++) {
            if (i === j) continue;
            const o = bodies[j];
            const ddx = b.position.x - o.position.x;
            const ddz = b.position.z - o.position.z;
            const dist2D = Math.hypot(ddx, ddz);
            const minClear = (clearRadii[i] + clearRadii[j]) * 1.04;
            if (dist2D < minClear) {
              isWedged = true;
              const inv = dist2D > 0.001 ? 1 / dist2D : 1;
              wedgedDirX += dist2D > 0.001 ? ddx * inv : Math.random() - 0.5;
              wedgedDirZ += dist2D > 0.001 ? ddz * inv : Math.random() - 0.5;
            }
          }

          if (isCocked || isStacked || isWedged) {
            needsUnstick = true;
            let pushX = wedgedDirX;
            let pushZ = wedgedDirZ;
            if (Math.hypot(pushX, pushZ) < 0.1) {
              pushX = -b.position.x * 0.35 + (Math.random() - 0.5) * 1.4;
              pushZ = -b.position.z * 0.35 + (Math.random() - 0.5) * 1.4;
            }
            const pMag = Math.hypot(pushX, pushZ) || 1;
            const hopSpeed = isStacked ? 4.2 : isWedged ? 3.0 : 1.7;
            b.velocity.set(
              (pushX / pMag) * hopSpeed,
              isStacked ? 1.8 : 2.1,
              (pushZ / pMag) * hopSpeed
            );
            b.angularVelocity.set(
              (Math.random() - 0.5) * 6,
              (Math.random() - 0.5) * 6,
              (Math.random() - 0.5) * 6
            );
          }
        }
      }

      if (needsUnstick) {
        nudgeCount++;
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
