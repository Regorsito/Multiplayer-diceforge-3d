import * as THREE from '../vendor/three.module.min.js';
import * as CANNON from '../vendor/cannon-es.js';

export const DICE_THEMES = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Gold',
    swatch: '#1c1f26',
    accent: '#f0c45c',
    bodyColor: '#1a1d24',
    edgeColor: '#3a3f4d',
    bevelLight: 'rgba(255, 224, 150, 0.22)',
    bevelDark: 'rgba(0, 0, 0, 0.55)',
    textColor: '#f5cc66',
    textGlow: 'rgba(245, 204, 102, 0.35)',
    roughness: 0.28,
    metalness: 0.25,
  },
  ruby: {
    id: 'ruby',
    name: 'Crimson Ruby',
    swatch: '#9b1c2e',
    accent: '#fff1d6',
    bodyColor: '#8d182b',
    edgeColor: '#c43248',
    bevelLight: 'rgba(255, 195, 205, 0.28)',
    bevelDark: 'rgba(50, 4, 12, 0.5)',
    textColor: '#fff4dc',
    textGlow: 'rgba(255, 230, 180, 0.3)',
    roughness: 0.2,
    metalness: 0.15,
  },
  sapphire: {
    id: 'sapphire',
    name: 'Royal Sapphire',
    swatch: '#1b4788',
    accent: '#e2f1ff',
    bodyColor: '#183f7d',
    edgeColor: '#3b6fc2',
    bevelLight: 'rgba(180, 220, 255, 0.28)',
    bevelDark: 'rgba(6, 18, 46, 0.5)',
    textColor: '#eaf4ff',
    textGlow: 'rgba(160, 215, 255, 0.35)',
    roughness: 0.22,
    metalness: 0.18,
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Forest',
    swatch: '#136148',
    accent: '#f3d991',
    bodyColor: '#115841',
    edgeColor: '#288868',
    bevelLight: 'rgba(180, 255, 220, 0.25)',
    bevelDark: 'rgba(4, 28, 20, 0.52)',
    textColor: '#f5dc97',
    textGlow: 'rgba(245, 220, 151, 0.3)',
    roughness: 0.24,
    metalness: 0.16,
  },
  ivory: {
    id: 'ivory',
    name: 'Ivory Classic',
    swatch: '#ece4d0',
    accent: '#231f20',
    bodyColor: '#ebe2cc',
    edgeColor: '#c7baa0',
    bevelLight: 'rgba(255, 255, 255, 0.55)',
    bevelDark: 'rgba(110, 96, 74, 0.35)',
    textColor: '#1e1b18',
    textGlow: 'rgba(0, 0, 0, 0.1)',
    roughness: 0.32,
    metalness: 0.05,
  },
  amethyst: {
    id: 'amethyst',
    name: 'Arcane Amethyst',
    swatch: '#5b2a86',
    accent: '#f4dcff',
    bodyColor: '#54247d',
    edgeColor: '#8648ba',
    bevelLight: 'rgba(235, 195, 255, 0.28)',
    bevelDark: 'rgba(26, 8, 44, 0.52)',
    textColor: '#f7e4ff',
    textGlow: 'rgba(220, 165, 255, 0.4)',
    roughness: 0.2,
    metalness: 0.2,
  },
};

export const DICE_CATALOG = [
  { type: 'd4', label: 'd4', sides: 4 },
  { type: 'd6', label: 'd6', sides: 6 },
  { type: 'd8', label: 'd8', sides: 8 },
  { type: 'd10', label: 'd10', sides: 10 },
  { type: 'd12', label: 'd12', sides: 12 },
  { type: 'd20', label: 'd20', sides: 20 },
  { type: 'd100', label: 'd100', sides: 100 },
];

const PHI = (1 + Math.sqrt(5)) / 2;
const INV_PHI = 1 / PHI;

function vec(x, y, z) {
  return new THREE.Vector3(x, y, z);
}

/**
 * Given a face normal and vertex indices, returns the indices ordered
 * strictly counter-clockwise when viewed from outside the polyhedron.
 */
function orderFaceCCW(vertices, indices, normal) {
  const center = new THREE.Vector3();
  for (const idx of indices) center.add(vertices[idx]);
  center.divideScalar(indices.length);

  // Choose stable tangent basis (tx, ty) with tx x ty = normal
  const ref = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const tx = new THREE.Vector3().crossVectors(ref, normal).normalize();
  const ty = new THREE.Vector3().crossVectors(normal, tx).normalize();

  return [...indices].sort((a, b) => {
    const da = new THREE.Vector3().subVectors(vertices[a], center);
    const db = new THREE.Vector3().subVectors(vertices[b], center);
    const angA = Math.atan2(da.dot(ty), da.dot(tx));
    const angB = Math.atan2(db.dot(ty), db.dot(tx));
    return angA - angB;
  });
}

/**
 * Assign balanced opposite-face numbers (opposite faces sum to N+1).
 */
function assignOppositeNumbers(faces) {
  const n = faces.length;
  const used = new Array(n).fill(false);
  const pairs = [];

  for (let i = 0; i < n; i++) {
    if (used[i]) continue;
    used[i] = true;
    let bestJ = -1;
    let minDot = Infinity;
    for (let j = i + 1; j < n; j++) {
      if (used[j]) continue;
      const d = faces[i].normal.dot(faces[j].normal);
      if (d < minDot) {
        minDot = d;
        bestJ = j;
      }
    }
    if (bestJ >= 0) {
      used[bestJ] = true;
      pairs.push([i, bestJ]);
    }
  }

  // Spread high/low numbers nicely around the die
  pairs.forEach(([a, b], idx) => {
    const valA = idx + 1;
    const valB = n + 1 - valA;
    if (idx % 2 === 0) {
      faces[a].value = valA;
      faces[a].label = String(valA);
      faces[b].value = valB;
      faces[b].label = String(valB);
    } else {
      faces[a].value = valB;
      faces[a].label = String(valB);
      faces[b].value = valA;
      faces[b].label = String(valA);
    }
  });
}

function buildD4Spec() {
  const radius = 1.25;
  const raw = [
    vec(1, 1, 1),
    vec(1, -1, -1),
    vec(-1, 1, -1),
    vec(-1, -1, 1),
  ].map((v) => v.normalize().multiplyScalar(radius));

  const vertexValues = [1, 2, 3, 4];
  const rawFaces = [
    [1, 2, 3],
    [0, 3, 2],
    [0, 1, 3],
    [0, 2, 1],
  ];

  const faces = rawFaces.map((idxs, fi) => {
    const center = new THREE.Vector3();
    idxs.forEach((i) => center.add(raw[i]));
    center.divideScalar(3);
    const normal = center.clone().normalize();
    const ccw = orderFaceCCW(raw, idxs, normal);
    return {
      indices: ccw,
      normal,
      center,
      value: fi + 1,
      label: String(fi + 1),
      cornerValues: ccw.map((vi) => vertexValues[vi]),
    };
  });

  return {
    type: 'd4',
    vertices: raw,
    vertexValues,
    faces,
    isVertexRead: true,
    radius,
  };
}

function buildD6Spec() {
  const half = 0.72;
  const vertices = [];
  for (const x of [-half, half]) {
    for (const y of [-half, half]) {
      for (const z of [-half, half]) {
        vertices.push(vec(x, y, z));
      }
    }
  }

  const faceDefs = [
    { normal: vec(0, 1, 0), value: 6 },
    { normal: vec(0, -1, 0), value: 1 },
    { normal: vec(1, 0, 0), value: 3 },
    { normal: vec(-1, 0, 0), value: 4 },
    { normal: vec(0, 0, 1), value: 2 },
    { normal: vec(0, 0, -1), value: 5 },
  ];

  const faces = faceDefs.map((def) => {
    const idxs = [];
    vertices.forEach((v, i) => {
      if (v.dot(def.normal) > 0.1) idxs.push(i);
    });
    const ccw = orderFaceCCW(vertices, idxs, def.normal);
    const center = new THREE.Vector3();
    ccw.forEach((i) => center.add(vertices[i]));
    center.divideScalar(ccw.length);
    return {
      indices: ccw,
      normal: def.normal.clone(),
      center,
      value: def.value,
      label: String(def.value),
    };
  });

  return {
    type: 'd6',
    vertices,
    faces,
    isVertexRead: false,
    radius: half * Math.sqrt(3),
  };
}

function buildD8Spec() {
  const radius = 1.12;
  const vertices = [
    vec(1, 0, 0),
    vec(-1, 0, 0),
    vec(0, 1, 0),
    vec(0, -1, 0),
    vec(0, 0, 1),
    vec(0, 0, -1),
  ].map((v) => v.multiplyScalar(radius));

  const normals = [];
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        normals.push(vec(x, y, z).normalize());
      }
    }
  }

  const faces = normals.map((normal) => {
    const idxs = [];
    vertices.forEach((v, i) => {
      if (v.dot(normal) > 0.01) idxs.push(i);
    });
    const ccw = orderFaceCCW(vertices, idxs, normal);
    const center = new THREE.Vector3();
    ccw.forEach((i) => center.add(vertices[i]));
    center.divideScalar(ccw.length);
    return {
      indices: ccw,
      normal,
      center,
      value: 0,
      label: '',
    };
  });

  assignOppositeNumbers(faces);

  return {
    type: 'd8',
    vertices,
    faces,
    isVertexRead: false,
    radius,
  };
}

function buildD10Spec(variant = 'd10') {
  const radius = 1.12;
  const H = 1.0;
  const cos36 = Math.cos(Math.PI / 5);
  const h = H * ((1 - cos36) / (1 + cos36));

  const vertices = [
    vec(0, H, 0), // 0: North pole
    vec(0, -H, 0), // 1: South pole
  ];

  // 2..6: Upper ring
  for (let k = 0; k < 5; k++) {
    const a = (2 * Math.PI * k) / 5;
    vertices.push(vec(Math.cos(a), h, Math.sin(a)));
  }
  // 7..11: Lower ring
  for (let k = 0; k < 5; k++) {
    const a = (2 * Math.PI * k) / 5 + Math.PI / 5;
    vertices.push(vec(Math.cos(a), -h, Math.sin(a)));
  }

  // Uniform scale
  vertices.forEach((v) => v.multiplyScalar(radius));

  const rawFaces = [];
  // Upper 5 kites (pole index 0)
  for (let k = 0; k < 5; k++) {
    const u0 = 2 + k;
    const u1 = 2 + ((k + 1) % 5);
    const l0 = 7 + k;
    rawFaces.push({ idxs: [0, u0, l0, u1], poleIdx: 0, half: 'upper', k });
  }
  // Lower 5 kites (pole index 1)
  for (let k = 0; k < 5; k++) {
    const l0 = 7 + k;
    const l1 = 7 + ((k + 1) % 5);
    const u1 = 2 + ((k + 1) % 5);
    rawFaces.push({ idxs: [1, l0, u1, l1], poleIdx: 1, half: 'lower', k });
  }

  // Standard tabletop d10 numbering: odd on upper half, even on lower half
  const upperOrder = [1, 7, 3, 9, 5];
  const lowerOrder = [6, 2, 8, 4, 10]; // 10 -> '0' on d100_ones, '00' on d100_tens

  const faces = rawFaces.map((rf) => {
    const center = new THREE.Vector3();
    rf.idxs.forEach((i) => center.add(vertices[i]));
    center.divideScalar(4);

    // Compute exact planar normal from pole + two adjacent vertices
    const pPole = vertices[rf.idxs[0]];
    const e1 = new THREE.Vector3().subVectors(vertices[rf.idxs[1]], pPole);
    const e2 = new THREE.Vector3().subVectors(vertices[rf.idxs[3]], pPole);
    const normal = new THREE.Vector3().crossVectors(e1, e2).normalize();
    if (normal.dot(center) < 0) normal.negate();

    // Order CCW, then rotate array so poleIdx is first (for upright kite UV!)
    const ccw = orderFaceCCW(vertices, rf.idxs, normal);
    const polePos = ccw.indexOf(rf.poleIdx);
    const rotated = [];
    for (let i = 0; i < 4; i++) {
      rotated.push(ccw[(polePos + i) % 4]);
    }

    const baseNum = rf.half === 'upper' ? upperOrder[rf.k] : lowerOrder[rf.k];
    let value = baseNum;
    let label = String(baseNum);

    if (variant === 'd100_tens') {
      value = baseNum === 10 ? 0 : baseNum * 10;
      label = baseNum === 10 ? '00' : String(baseNum * 10);
    } else if (variant === 'd100_ones') {
      value = baseNum === 10 ? 0 : baseNum;
      label = String(value);
    }

    return {
      indices: rotated,
      normal,
      center,
      poleIndex: rf.poleIdx,
      value,
      label,
    };
  });

  return {
    type: variant,
    vertices,
    faces,
    isVertexRead: false,
    isKite: true,
    radius,
  };
}

function buildD12Spec() {
  const radius = 1.1;
  const raw = [];
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        raw.push(vec(x, y, z));
      }
    }
  }
  for (const a of [-INV_PHI, INV_PHI]) {
    for (const b of [-PHI, PHI]) {
      raw.push(vec(0, a, b));
      raw.push(vec(b, 0, a));
      raw.push(vec(a, b, 0));
    }
  }

  const normFactor = radius / raw[0].length();
  const vertices = raw.map((v) => v.multiplyScalar(normFactor));

  // 12 face normals = dual icosahedron vertices aligned with dodecahedron axes
  const normals = [];
  for (const a of [-1, 1]) {
    for (const b of [-PHI, PHI]) {
      normals.push(vec(0, b, a).normalize()); // (0, ±φ, ±1)
      normals.push(vec(a, 0, b).normalize()); // (±1, 0, ±φ)
      normals.push(vec(b, a, 0).normalize()); // (±φ, ±1, 0)
    }
  }

  const faces = normals.map((normal) => {
    const scored = vertices.map((v, i) => ({ i, d: v.dot(normal) }));
    scored.sort((a, b) => b.d - a.d);
    const idxs = scored.slice(0, 5).map((s) => s.i);
    const ccw = orderFaceCCW(vertices, idxs, normal);
    const center = new THREE.Vector3();
    ccw.forEach((i) => center.add(vertices[i]));
    center.divideScalar(5);
    return {
      indices: ccw,
      normal,
      center,
      value: 0,
      label: '',
    };
  });

  assignOppositeNumbers(faces);

  return {
    type: 'd12',
    vertices,
    faces,
    isVertexRead: false,
    radius,
  };
}

function buildD20Spec() {
  const radius = 1.16;
  const raw = [];
  for (const a of [-1, 1]) {
    for (const b of [-PHI, PHI]) {
      raw.push(vec(0, a, b));
      raw.push(vec(a, b, 0));
      raw.push(vec(b, 0, a));
    }
  }
  const normFactor = radius / raw[0].length();
  const vertices = raw.map((v) => v.multiplyScalar(normFactor));

  // 20 face normals = dual dodecahedron vertices aligned with icosahedron axes
  const normals = [];
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        normals.push(vec(x, y, z).normalize());
      }
    }
  }
  for (const a of [-INV_PHI, INV_PHI]) {
    for (const b of [-PHI, PHI]) {
      normals.push(vec(0, b, a).normalize()); // (0, ±φ, ±1/φ)
      normals.push(vec(b, a, 0).normalize()); // (±φ, ±1/φ, 0)
      normals.push(vec(a, 0, b).normalize()); // (±1/φ, 0, ±φ)
    }
  }

  const faces = normals.map((normal) => {
    const scored = vertices.map((v, i) => ({ i, d: v.dot(normal) }));
    scored.sort((a, b) => b.d - a.d);
    const idxs = scored.slice(0, 3).map((s) => s.i);
    const ccw = orderFaceCCW(vertices, idxs, normal);
    const center = new THREE.Vector3();
    ccw.forEach((i) => center.add(vertices[i]));
    center.divideScalar(3);
    return {
      indices: ccw,
      normal,
      center,
      value: 0,
      label: '',
    };
  });

  assignOppositeNumbers(faces);

  return {
    type: 'd20',
    vertices,
    faces,
    isVertexRead: false,
    radius,
  };
}

const SPEC_CACHE = new Map();

export function getDieSpec(type) {
  if (SPEC_CACHE.has(type)) return SPEC_CACHE.get(type);
  let spec;
  switch (type) {
    case 'd4':
      spec = buildD4Spec();
      break;
    case 'd6':
      spec = buildD6Spec();
      break;
    case 'd8':
      spec = buildD8Spec();
      break;
    case 'd10':
      spec = buildD10Spec('d10');
      break;
    case 'd100_tens':
      spec = buildD10Spec('d100_tens');
      break;
    case 'd100_ones':
      spec = buildD10Spec('d100_ones');
      break;
    case 'd12':
      spec = buildD12Spec();
      break;
    case 'd20':
      spec = buildD20Spec();
      break;
    default:
      spec = buildD6Spec();
  }
  SPEC_CACHE.set(type, spec);
  return spec;
}

/**
 * Compute consistent local 2D axes (tx, ty) for a face so textures & UVs align.
 * Looking from outside along -normal: tx points RIGHT, ty points UP.
 */
function getFaceTangentFrame(spec, face) {
  const n = face.normal;
  let ty;
  if (spec.isKite) {
    // Point UP toward the pole vertex (indices[0])
    const pPole = spec.vertices[face.indices[0]];
    ty = new THREE.Vector3().subVectors(pPole, face.center);
    ty.addScaledVector(n, -ty.dot(n)).normalize();
  } else if (face.indices.length === 4) {
    // Square: align edge 0->1 horizontally
    const p0 = spec.vertices[face.indices[0]];
    const p1 = spec.vertices[face.indices[1]];
    const tx = new THREE.Vector3().subVectors(p1, p0).normalize();
    ty = new THREE.Vector3().crossVectors(n, tx).normalize();
    return { tx, ty };
  } else {
    // Triangle / Pentagon: point UP toward vertex 0
    const p0 = spec.vertices[face.indices[0]];
    ty = new THREE.Vector3().subVectors(p0, face.center);
    ty.addScaledVector(n, -ty.dot(n)).normalize();
  }
  const tx = new THREE.Vector3().crossVectors(ty, n).normalize();
  return { tx, ty };
}

function getAtlasGrid(faceCount) {
  if (faceCount <= 4) return { cols: 2, rows: 2 };
  if (faceCount <= 6) return { cols: 3, rows: 2 };
  if (faceCount <= 8) return { cols: 4, rows: 2 };
  if (faceCount <= 12) return { cols: 4, rows: 3 };
  return { cols: 5, rows: 4 };
}

const GEOM_CACHE = new Map();
const MAT_CACHE = new Map();
const SHAPE_CACHE = new Map();

function buildBufferGeometry(spec) {
  if (GEOM_CACHE.has(spec.type)) return GEOM_CACHE.get(spec.type);

  const { cols, rows } = getAtlasGrid(spec.faces.length);
  const positions = [];
  const normals = [];
  const uvs = [];

  spec.faces.forEach((face, fi) => {
    const col = fi % cols;
    const row = Math.floor(fi / cols);
    const { tx, ty } = getFaceTangentFrame(spec, face);

    const pts2D = face.indices.map((vi) => {
      const d = new THREE.Vector3().subVectors(spec.vertices[vi], face.center);
      return { x: d.dot(tx), y: d.dot(ty) };
    });

    let maxR = 0;
    for (const p of pts2D) {
      const r = Math.hypot(p.x, p.y);
      if (r > maxR) maxR = r;
    }
    const uvScale = 0.44 / (maxR || 1);

    const faceUVs = pts2D.map((p) => {
      const uLocal = 0.5 + p.x * uvScale;
      const vLocal = 0.5 + p.y * uvScale;
      return {
        u: (col + uLocal) / cols,
        v: (rows - 1 - row + vLocal) / rows,
      };
    });

    // Fan-triangulate convex polygon (0, i, i+1)
    for (let i = 1; i < face.indices.length - 1; i++) {
      const tri = [0, i, i + 1];
      for (const k of tri) {
        const v = spec.vertices[face.indices[k]];
        positions.push(v.x, v.y, v.z);
        normals.push(face.normal.x, face.normal.y, face.normal.z);
        uvs.push(faceUVs[k].u, faceUVs[k].v);
      }
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();

  GEOM_CACHE.set(spec.type, geometry);
  return geometry;
}

function createFaceAtlasMaterial(spec, themeId) {
  const theme = DICE_THEMES[themeId] || DICE_THEMES.obsidian;
  const cacheKey = `${spec.type}::${theme.id}`;
  if (MAT_CACHE.has(cacheKey)) return MAT_CACHE.get(cacheKey);

  const { cols, rows } = getAtlasGrid(spec.faces.length);
  const cellSize = 256;
  const canvas = document.createElement('canvas');
  canvas.width = cols * cellSize;
  canvas.height = rows * cellSize;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = theme.bodyColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  spec.faces.forEach((face, fi) => {
    const col = fi % cols;
    const row = Math.floor(fi / cols);
    const ox = col * cellSize;
    const oy = row * cellSize;
    const cx = ox + cellSize * 0.5;
    const cy = oy + cellSize * 0.5;

    const { tx, ty } = getFaceTangentFrame(spec, face);
    const pts2D = face.indices.map((vi) => {
      const d = new THREE.Vector3().subVectors(spec.vertices[vi], face.center);
      return { x: d.dot(tx), y: d.dot(ty) };
    });

    let maxR = 0;
    for (const p of pts2D) {
      const r = Math.hypot(p.x, p.y);
      if (r > maxR) maxR = r;
    }
    const scale = (0.44 * cellSize) / (maxR || 1);
    const polyPts = pts2D.map((p) => ({
      x: cx + p.x * scale,
      y: cy - p.y * scale, // Canvas Y goes downward
    }));

    ctx.save();

    // Base polygon fill with subtle radial sheen
    const grad = ctx.createRadialGradient(
      cx - cellSize * 0.08,
      cy - cellSize * 0.08,
      cellSize * 0.04,
      cx,
      cy,
      cellSize * 0.48
    );
    grad.addColorStop(0, theme.edgeColor);
    grad.addColorStop(0.55, theme.bodyColor);
    grad.addColorStop(1, theme.bodyColor);

    ctx.beginPath();
    polyPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle inner bevel border
    ctx.lineWidth = 7;
    ctx.strokeStyle = theme.bevelDark;
    ctx.stroke();

    // Crisp inset highlight polygon
    const insetPts = polyPts.map((p) => ({
      x: cx + (p.x - cx) * 0.87,
      y: cy + (p.y - cy) * 0.87,
    }));
    ctx.beginPath();
    insetPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = theme.bevelLight;
    ctx.stroke();

    // Subtle specular micro-speckle texture for tactile finish
    ctx.fillStyle = theme.bevelLight;
    for (let s = 0; s < 14; s++) {
      const sx = ox + ((fi * 73 + s * 97) % 190) + 32;
      const sy = oy + ((fi * 41 + s * 61) % 190) + 32;
      ctx.globalAlpha = 0.08;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;

    // Draw numbers
    ctx.fillStyle = theme.textColor;
    ctx.shadowColor = theme.textGlow;
    ctx.shadowBlur = 8;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (spec.isVertexRead) {
      // d4: draw each corner's number oriented upright pointing toward that corner
      const fontSize = 54;
      ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, -apple-system, sans-serif`;
      polyPts.forEach((pt, ci) => {
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        const angle = Math.atan2(dy, dx) + Math.PI / 2;
        const txPos = cx + dx * 0.56;
        const tyPos = cy + dy * 0.56;
        ctx.save();
        ctx.translate(txPos, tyPos);
        ctx.rotate(angle);
        ctx.fillText(String(face.cornerValues[ci]), 0, 0);
        ctx.restore();
      });
    } else {
      const label = face.label;
      let fontSize = 104;
      let yOffset = 0;
      if (spec.type === 'd6') {
        fontSize = 114;
      } else if (spec.type === 'd8') {
        fontSize = 86;
        yOffset = 6;
      } else if (spec.isKite) {
        fontSize = label.length >= 2 ? 62 : 76;
        // Center slightly below geometric center where kite is widest
        yOffset = 14;
      } else if (spec.type === 'd12') {
        fontSize = label.length >= 2 ? 78 : 88;
      } else if (spec.type === 'd20') {
        fontSize = label.length >= 2 ? 62 : 74;
        yOffset = 6;
      }

      ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, -apple-system, sans-serif`;
      ctx.fillText(label, cx, cy + yOffset);

      // Underline 6 and 9 on multi-sided dice so orientation is unmistakable
      const needsUnderline =
        (label === '6' || label === '9') &&
        (spec.type === 'd10' ||
          spec.type === 'd100_ones' ||
          spec.type === 'd12' ||
          spec.type === 'd20');

      if (needsUnderline) {
        const barW = fontSize * 0.44;
        const barY = cy + yOffset + fontSize * 0.44;
        ctx.fillRect(cx - barW * 0.5, barY, barW, 5);
      }
    }

    ctx.restore();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: theme.roughness,
    metalness: theme.metalness,
  });

  MAT_CACHE.set(cacheKey, material);
  return material;
}

export function createDieMesh(type, themeId = 'obsidian') {
  const spec = getDieSpec(type);
  const geometry = buildBufferGeometry(spec);
  const material = createFaceAtlasMaterial(spec, themeId);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Crisp subtle edge accent lines so polyhedron facets pop in 3D
  const edgesGeom = new THREE.EdgesGeometry(geometry, 15);
  const theme = DICE_THEMES[themeId] || DICE_THEMES.obsidian;
  const edgesMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(theme.edgeColor),
    transparent: true,
    opacity: 0.45,
  });
  const wireframe = new THREE.LineSegments(edgesGeom, edgesMat);
  mesh.add(wireframe);

  return mesh;
}

export function getCannonShape(type, scale = 1) {
  const s = Math.round(scale * 100) / 100;
  const cacheKey = `${type}@${s}`;
  if (SHAPE_CACHE.has(cacheKey)) return SHAPE_CACHE.get(cacheKey);
  const spec = getDieSpec(type);
  const verts = spec.vertices.map((v) => new CANNON.Vec3(v.x * s, v.y * s, v.z * s));
  const faces = spec.faces.map((f) => [...f.indices]);
  const shape = new CANNON.ConvexPolyhedron({ vertices: verts, faces });
  SHAPE_CACHE.set(cacheKey, shape);
  return shape;
}

/**
 * Determine the exact face value currently facing UP (+Y) for a die with given quaternion.
 */
export function readDieResult(type, quaternion) {
  const spec = getDieSpec(type);
  const q = new THREE.Quaternion(quaternion.x, quaternion.y, quaternion.z, quaternion.w);

  if (spec.isVertexRead) {
    // d4: highest vertex in world Y
    let bestIdx = 0;
    let maxY = -Infinity;
    const tmp = new THREE.Vector3();
    for (let i = 0; i < spec.vertices.length; i++) {
      tmp.copy(spec.vertices[i]).applyQuaternion(q);
      if (tmp.y > maxY) {
        maxY = tmp.y;
        bestIdx = i;
      }
    }
    const val = spec.vertexValues[bestIdx];
    return {
      value: val,
      label: String(val),
      alignment: maxY / spec.radius,
    };
  }

  // Standard polyhedra: face normal with largest world Y
  let bestFace = spec.faces[0];
  let maxY = -Infinity;
  const tmp = new THREE.Vector3();
  for (const face of spec.faces) {
    tmp.copy(face.normal).applyQuaternion(q);
    if (tmp.y > maxY) {
      maxY = tmp.y;
      bestFace = face;
    }
  }
  return {
    value: bestFace.value,
    label: bestFace.label,
    alignment: maxY,
  };
}
