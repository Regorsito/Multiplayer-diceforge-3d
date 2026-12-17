import * as CANNON from '../vendor/cannon-es.js';
import { getCannonShape, readDieResult } from './dice-geometry.js';

export const ARENA_HALF_W = 7.6;
export const ARENA_HALF_D = 4.7;

// 120Hz internal physics for smooth, realistic 3D tumbling; 30fps recorded keyframes.
const FIXED_DT = 1 / 120;
const RECORD_STRIDE = 4;
const MAX_STEPS = 720;
const SETTLE_STEPS_REQUIRED = 16;

// Collision groups:
// Group 1 = Tray floor, ceiling & walnut walls
// Group 2 = Dice (exact 3D ConvexPolyhedron vs floor/walls; exact horizontal cylinder vs other dice
//           so dice bounce cleanly side-to-side and can NEVER climb, dance, or stack on top of each other!)
const GROUP_TRAY = 1;
const GROUP_DICE = 2;

// Exact center-to-face inscribed radius (resting height on the floor) at scale 1.0
const DIE_REST_HEIGHT = {
  d4: 0.417,
  d6: 0.72,
  d8: 0.647,
  d10: 0.74,
  d100_tens: 0.74,
  d100_ones: 0.74,
  d12: 0.874,
  d20: 0.922,
};

// Snug horizontal bounding radius (at scale 1.0) so dice visibly kiss & clack without overlapping or stacking
const DIE_HORIZ_RADIUS = {
  d4: 0.92,
  d6: 0.84,
  d8: 0.86,
  d10: 0.92,
  d100_tens: 0.92,
  d100_ones: 0.92,
  d12: 0.95,
  d20: 0.98,
};

function getRestHeight(type, scale = 1) {
  return (DIE_REST_HEIGHT[type] || 0.72) * scale;
}

function getHorizRadius(type, scale = 1) {
  return (DIE_HORIZ_RADIUS[type] || 0.9) * scale;
}

/**
 * Dynamically scales dice down smoothly when throwing many dice at once
 * so even 20 dice have ample room to roll, clack, and settle naturally on the felt.
 */
export function computeDieScale(physicalCount) {
  if (physicalCount <= 8) return 1.0;
  const raw = Math.sqrt(8.4 / physicalCount);
  const clamped = Math.max(0.64, Math.min(1.0, raw));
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
 * Generates guaranteed non-overlapping single-layer spawn positions inside the tray.
 * Every die starts strictly separated horizontally so no two dice ever start overlapping.
 */
function generateSafeSpawnPositions(physicalDice, dirX, dirZ, dieScale) {
  const count = physicalDice.length;
  const pad = Math.max(0.92, 1.25 * dieScale);
  const marginX = ARENA_HALF_W - pad;
  const marginZ = ARENA_HALF_D - pad;
  const minSep = Math.max(1.5, 2.2 * dieScale);
  const positions = [];

  if (count >= 8) {
    const cols = count <= 12 ? 4 : 5;
    const rows = Math.ceil(count / cols);
    const cellW = (marginX * 2) / cols;
    const cellD = (marginZ * 2) / rows;

    const slots = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) slots.push({ r, c });
    }
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }

    for (let i = 0; i < count; i++) {
      const { r, c } = slots[i];
      const jitterX = (Math.random() - 0.5) * Math.max(0.1, cellW - minSep * 0.92);
      const jitterZ = (Math.random() - 0.5) * Math.max(0.1, cellD - minSep * 0.92);
      const px = Math.max(-marginX, Math.min(marginX, -marginX + (c + 0.5) * cellW + jitterX));
      const pz = Math.max(-marginZ, Math.min(marginZ, -marginZ + (r + 0.5) * cellD + jitterZ));
      const py = 2.1 + Math.random() * 0.6;
      positions.push({ x: px, y: py, z: pz });
    }
    return positions;
  }

  const anchorX = Math.max(-marginX + 1.0, Math.min(marginX - 1.0, -dirX * 3.8));
  const anchorZ = Math.max(-marginZ + 0.8, Math.min(marginZ - 0.8, -dirZ * 1.8));

  for (let i = 0; i < count; i++) {
    let placed = null;
    for (let attempt = 0; attempt < 90; attempt++) {
      const rx = anchorX + (Math.random() - 0.5) * Math.min(marginX * 2, 4.6 + count * 0.45);
      const rz = anchorZ + (Math.random() - 0.5) * Math.min(marginZ * 2, 4.2 + count * 0.35);
      const px = Math.max(-marginX, Math.min(marginX, rx));
      const pz = Math.max(-marginZ, Math.min(marginZ, rz));
      const py = 2.3 + Math.random() * 0.55;

      let ok = true;
      for (const p of positions) {
        if (Math.hypot(px - p.x, pz - p.z) < minSep) {
          ok = false;
          break;
        }
      }
      if (ok) {
        placed = { x: px, y: py, z: pz };
        break;
      }
    }

    if (!placed) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      placed = {
        x: -3.6 + col * 2.4,
        y: 2.3 + Math.random() * 0.4,
        z: -1.6 + row * 2.4,
      };
    }
    positions.push(placed);
  }

  return positions;
}

/**
 * Trims trailing visually-still frames so results appear the exact moment rolling ends
 * — zero awkward dead wait!
 */
function trimTrailingStillFrames(frames, impacts) {
  if (frames.length <= 12) return { frames, impacts };

  const last = frames[frames.length - 1];
  const dieCount = last.length / 7;
  let lastMovingIdx = frames.length - 1;

  for (let k = frames.length - 2; k >= 8; k--) {
    const f = frames[k];
    let maxPosDiff = 0;
    let maxQuatDiff = 0;

    for (let i = 0; i < dieCount; i++) {
      const base = i * 7;
      const pDiff = Math.max(
        Math.abs(f[base] - last[base]),
        Math.abs(f[base + 1] - last[base + 1]),
        Math.abs(f[base + 2] - last[base + 2])
      );
      if (pDiff > maxPosDiff) maxPosDiff = pDiff;

      const dot =
        f[base + 3] * last[base + 3] +
        f[base + 4] * last[base + 4] +
        f[base + 5] * last[base + 5] +
        f[base + 6] * last[base + 6];
      const sign = dot < 0 ? -1 : 1;
      const qDiff = Math.max(
        Math.abs(f[base + 3] - sign * last[base + 3]),
        Math.abs(f[base + 4] - sign * last[base + 4]),
        Math.abs(f[base + 5] - sign * last[base + 5]),
        Math.abs(f[base + 6] - sign * last[base + 6])
      );
      if (qDiff > maxQuatDiff) maxQuatDiff = qDiff;
    }

    if (maxPosDiff > 7 || maxQuatDiff > 220) {
      lastMovingIdx = k;
      break;
    }
  }

  const keepEnd = Math.min(frames.length - 1, lastMovingIdx + 4);
  if (keepEnd < frames.length - 2) {
    const trimmed = frames.slice(0, keepEnd);
    trimmed.push(last);
    const maxFrameIdx = trimmed.length - 1;
    const trimmedImpacts = impacts.filter((imp) => imp.f <= maxFrameIdx);
    return { frames: trimmed, impacts: trimmedImpacts };
  }

  return { frames, impacts };
}

/**
 * Synchronously simulates a lively, realistic 3D tabletop dice roll.
 *
 * Hybrid architecture:
 * - Die vs Tray (floor & walnut rails): Exact 3D CANNON.ConvexPolyhedron so every die tumbles
 *   on its real corners/edges and settles 100% flat on its exact polyhedral face.
 * - Die vs Die: Exact analytical horizontal rigid-body cylinder collisions so dice clack and
 *   scatter realistically side-to-side, while making it mathematically IMPOSSIBLE for dice to
 *   climb on top of each other, dance/spin above another die, or interlock!
 */
export function simulateDiceRoll(poolEntries, options = {}) {
  const physicalDice = expandDicePool(poolEntries);
  if (physicalDice.length === 0) return null;

  const dieScale = computeDieScale(physicalDice.length);
  const modifier = Number.isFinite(options.modifier) ? Math.trunc(options.modifier) : 0;
  const throwVec = options.throwVector || null;

  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -40, 0),
  });
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = false;
  world.solver.iterations = 14;
  world.defaultContactMaterial.contactEquationStiffness = 2e7;
  world.defaultContactMaterial.contactEquationRelaxation = 3.5;

  const diceMat = new CANNON.Material('dice');
  const floorMat = new CANNON.Material('floor');
  const wallMat = new CANNON.Material('wall');

  // Authentic felt tabletop: moderate friction lets dice tumble & roll naturally
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, floorMat, {
      friction: 0.42,
      restitution: 0.27,
    })
  );
  // Crisp walnut tray rail: lively realistic bank back into the felt
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, wallMat, {
      friction: 0.24,
      restitution: 0.46,
    })
  );

  // Floor plane (y = 0, facing +Y) — Group 1
  const floorBody = new CANNON.Body({
    mass: 0,
    material: floorMat,
    collisionFilterGroup: GROUP_TRAY,
    collisionFilterMask: GROUP_DICE,
  });
  floorBody.addShape(new CANNON.Plane());
  floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  floorBody.userData = { kind: 'floor' };
  world.addBody(floorBody);

  // Ceiling plane (y = 14, facing -Y) — Group 1
  const ceilBody = new CANNON.Body({
    mass: 0,
    material: wallMat,
    collisionFilterGroup: GROUP_TRAY,
    collisionFilterMask: GROUP_DICE,
  });
  ceilBody.addShape(new CANNON.Plane());
  ceilBody.position.set(0, 14, 0);
  ceilBody.quaternion.setFromEuler(Math.PI / 2, 0, 0);
  ceilBody.userData = { kind: 'wall' };
  world.addBody(ceilBody);

  // 4 inner tray walls — Group 1
  const walls = [
    { pos: [0, 0, -ARENA_HALF_D], rot: [0, 0, 0] },
    { pos: [0, 0, ARENA_HALF_D], rot: [0, Math.PI, 0] },
    { pos: [-ARENA_HALF_W, 0, 0], rot: [0, Math.PI / 2, 0] },
    { pos: [ARENA_HALF_W, 0, 0], rot: [0, -Math.PI / 2, 0] },
  ];
  for (const w of walls) {
    const wb = new CANNON.Body({
      mass: 0,
      material: wallMat,
      collisionFilterGroup: GROUP_TRAY,
      collisionFilterMask: GROUP_DICE,
    });
    wb.addShape(new CANNON.Plane());
    wb.position.set(w.pos[0], w.pos[1], w.pos[2]);
    wb.quaternion.setFromEuler(w.rot[0], w.rot[1], w.rot[2]);
    wb.userData = { kind: 'wall' };
    world.addBody(wb);
  }

  // Lively, realistic throw direction & speed
  let dirX, dirZ, speedBase;
  if (throwVec && Math.hypot(throwVec.vx, throwVec.vz) > 0.2) {
    const mag = Math.hypot(throwVec.vx, throwVec.vz);
    dirX = throwVec.vx / mag;
    dirZ = throwVec.vz / mag;
    speedBase = Math.max(9.0, Math.min(18.0, mag * 0.85));
  } else {
    const fromLeft = Math.random() < 0.5;
    const angle = fromLeft
      ? (Math.random() - 0.5) * 0.52
      : Math.PI + (Math.random() - 0.5) * 0.52;
    dirX = Math.cos(angle);
    dirZ = Math.sin(angle);
    speedBase = physicalDice.length >= 10 ? 8.4 + Math.random() * 3.4 : 11.6 + Math.random() * 4.0;
  }

  const perpX = -dirZ;
  const perpZ = dirX;
  const spawnPositions = generateSafeSpawnPositions(physicalDice, dirX, dirZ, dieScale);

  const bodies = [];
  const restHeights = [];
  const horizRadii = [];
  const impacts = [];
  let currentFrame = 0;

  const pushImpact = (kind, impactVel) => {
    if (impacts.length > 110 || impactVel < 1.15) return;
    const intensity = Math.min(1, Math.max(0.14, (impactVel - 0.95) / 11));
    const prev = impacts[impacts.length - 1];
    if (prev && prev.f === currentFrame && prev.k === kind) {
      if (intensity > prev.v) prev.v = Math.round(intensity * 100) / 100;
      return;
    }
    impacts.push({
      f: currentFrame,
      v: Math.round(intensity * 100) / 100,
      k: kind,
    });
  };

  physicalDice.forEach((die, idx) => {
    const restH = getRestHeight(die.type, dieScale);
    const hRad = getHorizRadius(die.type, dieScale);
    const polyShape = getCannonShape(die.type, dieScale);

    const body = new CANNON.Body({
      mass: 1.0,
      material: diceMat,
      linearDamping: 0.08,
      angularDamping: 0.11,
      // Collide via exact 3D ConvexPolyhedron with the tray (GROUP_TRAY) only;
      // Die-to-die collisions are handled analytically below so dice NEVER stack or interlock!
      collisionFilterGroup: GROUP_DICE,
      collisionFilterMask: GROUP_TRAY,
    });
    body.addShape(polyShape);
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

    const spd = speedBase * (0.8 + Math.random() * 0.38);
    const lateral = (Math.random() - 0.5) * (physicalDice.length >= 10 ? 4.4 : 3.8);
    body.velocity.set(
      dirX * spd + perpX * lateral,
      -1.0 - Math.random() * 1.4,
      dirZ * spd + perpZ * lateral
    );

    // Lively natural hand-tossed spin
    body.angularVelocity.set(
      (Math.random() - 0.5) * 23,
      (Math.random() - 0.5) * 23,
      (Math.random() - 0.5) * 23
    );

    body.addEventListener('collide', (ev) => {
      const otherKind = ev.body?.userData?.kind || 'floor';
      let impactVel = 0;
      try {
        impactVel = Math.abs(ev.contact.getImpactVelocityAlongNormal());
      } catch {
        impactVel = 0;
      }
      if (impactVel < 0.4) {
        impactVel = body.velocity.length() * 0.55;
      }
      pushImpact(otherKind, impactVel);
    });

    world.addBody(body);
    bodies.push(body);
    restHeights.push(restH);
    horizRadii.push(hRad);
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
   * Exact analytical 2D horizontal rigid-body cylinder collision between dice.
   * - Makes it 100% IMPOSSIBLE for any die to climb, land, or spin on top of another die.
   * - Delivers crisp, realistic side-to-side billiard clacks with spin transfer and sound cues.
   * - Runs 3 relaxation passes so even crowded 20-dice clusters resolve cleanly inside the walls.
   */
  const resolveHorizontalDieCollisions = () => {
    const n = bodies.length;
    if (n < 2) return;

    const restitution = 0.42;

    for (let pass = 0; pass < 3; pass++) {
      let anyOverlap = false;

      for (let i = 0; i < n; i++) {
        const a = bodies[i];
        const rA = horizRadii[i];

        for (let j = i + 1; j < n; j++) {
          const b = bodies[j];
          const rB = horizRadii[j];

          let dx = b.position.x - a.position.x;
          let dz = b.position.z - a.position.z;
          let dist = Math.hypot(dx, dz);
          const minDist = rA + rB;

          if (dist < minDist) {
            anyOverlap = true;

            if (dist < 0.0001) {
              const ang = (i * 2.39996 + j * 1.1) % (Math.PI * 2);
              dx = Math.cos(ang);
              dz = Math.sin(ang);
              dist = 1;
            }
            const nx = dx / dist;
            const nz = dz / dist;
            const overlap = minDist - dist;

            // Push dice apart horizontally, respecting walnut tray walls cleanly
            const maxAX = ARENA_HALF_W - rA * 0.92;
            const maxAZ = ARENA_HALF_D - rA * 0.92;
            const maxBX = ARENA_HALF_W - rB * 0.92;
            const maxBZ = ARENA_HALF_D - rB * 0.92;

            let moveAX = -nx * overlap * 0.5;
            let moveAZ = -nz * overlap * 0.5;
            let moveBX = nx * overlap * 0.5;
            let moveBZ = nz * overlap * 0.5;

            const nextAX = Math.max(-maxAX, Math.min(maxAX, a.position.x + moveAX));
            const nextAZ = Math.max(-maxAZ, Math.min(maxAZ, a.position.z + moveAZ));
            const clampDiffAX = a.position.x + moveAX - nextAX;
            const clampDiffAZ = a.position.z + moveAZ - nextAZ;

            // Transfer any wall-blocked push to the other die so they stay strictly separated
            a.position.x = nextAX;
            a.position.z = nextAZ;
            b.position.x = Math.max(-maxBX, Math.min(maxBX, b.position.x + moveBX - clampDiffAX));
            b.position.z = Math.max(-maxBZ, Math.min(maxBZ, b.position.z + moveBZ - clampDiffAZ));

            // On first pass, apply true elastic horizontal momentum exchange + subtle spin transfer
            if (pass === 0) {
              const rvx = b.velocity.x - a.velocity.x;
              const rvz = b.velocity.z - a.velocity.z;
              const relVn = rvx * nx + rvz * nz;

              if (relVn < 0) {
                const approachSpeed = -relVn;
                // Only apply elastic bounce when actually moving; damp gentle resting touches cleanly
                const e = approachSpeed > 0.6 ? restitution : 0.05;
                const jImp = -(1 + e) * relVn * 0.5;

                a.velocity.x -= jImp * nx;
                a.velocity.z -= jImp * nz;
                b.velocity.x += jImp * nx;
                b.velocity.z += jImp * nz;

                // Realistic subtle rotational deflection on energetic side impacts
                if (approachSpeed > 1.2) {
                  const spinKick = Math.min(3.5, approachSpeed * 0.25);
                  a.angularVelocity.y += (Math.random() - 0.5) * spinKick;
                  b.angularVelocity.y += (Math.random() - 0.5) * spinKick;
                  a.angularVelocity.x -= nz * spinKick * 0.35;
                  a.angularVelocity.z += nx * spinKick * 0.35;
                  b.angularVelocity.x += nz * spinKick * 0.35;
                  b.angularVelocity.z -= nx * spinKick * 0.35;

                  pushImpact('die', approachSpeed);
                }
              }
            }
          }
        }
      }

      if (!anyOverlap) break;
    }
  };

  recordFrame();

  let settledStreak = 0;
  let tipAttempts = 0;

  for (let step = 1; step <= MAX_STEPS; step++) {
    // Natural, free rolling for the first 3.2s; gentle late settling safety net afterwards
    if (step > 384) {
      const ramp = Math.min(1, (step - 384) / 200);
      const linDamp = 0.08 + ramp * 0.48;
      const angDamp = 0.11 + ramp * 0.5;
      for (let i = 0; i < bodies.length; i++) {
        bodies[i].linearDamping = linDamp;
        bodies[i].angularDamping = angDamp;
      }
    }

    world.step(FIXED_DT);
    resolveHorizontalDieCollisions();

    // Smoothly bring nearly-stopped flat dice to a crisp halt (eliminates micro-wobble delays)
    let allSettled = true;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const v2 = b.velocity.lengthSquared();
      const w2 = b.angularVelocity.lengthSquared();

      if (step > 140 && v2 < 0.05 && w2 < 0.1 && b.position.y < restHeights[i] * 1.25) {
        const res = readDieResult(physicalDice[i].type, b.quaternion);
        if (res.alignment > 0.96) {
          b.velocity.scale(0.8, b.velocity);
          b.angularVelocity.scale(0.8, b.angularVelocity);
          if (v2 < 0.015 && w2 < 0.03) {
            b.velocity.set(0, 0, 0);
            b.angularVelocity.set(0, 0, 0);
          }
        }
      }

      if (b.velocity.lengthSquared() > 0.02 || b.angularVelocity.lengthSquared() > 0.035) {
        allSettled = false;
      }
    }

    if (step % RECORD_STRIDE === 0) {
      currentFrame = frames.length;
      recordFrame();
    }

    if (allSettled) {
      // Rare safety check in case a die somehow balanced on an exact edge against a wall
      let needsGentleTip = false;
      if (tipAttempts < 3 && step < MAX_STEPS - 60) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const res = readDieResult(physicalDice[i].type, b.quaternion);
          if (res.alignment < 0.87) {
            needsGentleTip = true;
            b.angularVelocity.set(
              (Math.random() - 0.5) * 3.8,
              (Math.random() - 0.5) * 1.0,
              (Math.random() - 0.5) * 3.8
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

  // Trim visually-still trailing frames so the result pops the exact instant motion stops
  const trimmed = trimTrailingStillFrames(frames, impacts);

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
    frames: trimmed.frames,
    impacts: trimmed.impacts,
    fps: Math.round(1 / (FIXED_DT * RECORD_STRIDE)),
  };
}
