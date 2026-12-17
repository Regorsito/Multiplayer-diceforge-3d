import * as THREE from '../vendor/three.module.min.js';
import * as CANNON from '../vendor/cannon-es.js';

export const DICE_THEMES = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian & Gold',
    category: 'Glossy Resin',
    swatch: 'radial-gradient(circle at 32% 30%, #3a404e, #12151c 72%)',
    accent: '#f0c45c',
    materialType: 'resin',
    bodyColor: '#12151c',
    bodyMid: '#1e2330',
    swirlColor: 'rgba(218, 178, 92, 0.14)',
    edgeColor: '#2a303e',
    bevelColor: '#1d222d',
    bevelMetalness: 0.35,
    bevelRoughness: 0.18,
    textColor: '#ffe082',
    textColorDeep: '#ecc154',
    grooveShadow: 'rgba(4, 5, 8, 0.72)',
    inkMetalness: 0.42,
    inkRoughness: 0.28,
    inkEmissive: 0.14,
    roughness: 0.24,
    metalness: 0.14,
    clearcoat: 0.62,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.38,
  },
  sapphire: {
    id: 'sapphire',
    name: 'Midnight Sapphire',
    category: 'Glossy Resin',
    swatch: 'radial-gradient(circle at 32% 30%, #356bc4, #0f2550 75%)',
    accent: '#e6f2ff',
    materialType: 'resin',
    bodyColor: '#0e244f',
    bodyMid: '#1b3f82',
    swirlColor: 'rgba(130, 195, 255, 0.22)',
    edgeColor: '#2d5fb0',
    bevelColor: '#1a3b75',
    bevelMetalness: 0.28,
    bevelRoughness: 0.16,
    textColor: '#f4f9ff',
    textColorDeep: '#d4e6fc',
    grooveShadow: 'rgba(4, 10, 26, 0.74)',
    inkMetalness: 0.36,
    inkRoughness: 0.26,
    inkEmissive: 0.14,
    roughness: 0.22,
    metalness: 0.14,
    clearcoat: 0.65,
    clearcoatRoughness: 0.17,
    envMapIntensity: 1.42,
  },
  burnished_gold: {
    id: 'burnished_gold',
    name: 'Burnished Gold',
    category: 'Forged Metal',
    swatch: 'radial-gradient(circle at 30% 28%, #ffe59c, #b58024 72%)',
    accent: '#1c1509',
    materialType: 'metal',
    bodyColor: '#b9862c',
    bodyMid: '#ddb053',
    swirlColor: 'rgba(255, 240, 185, 0.28)',
    edgeColor: '#e8c46f',
    bevelColor: '#d9ab4c',
    bevelMetalness: 0.92,
    bevelRoughness: 0.22,
    textColor: '#160f05',
    textColorDeep: '#090602',
    grooveShadow: 'rgba(26, 15, 3, 0.5)',
    inkMetalness: 0.06,
    inkRoughness: 0.58,
    inkEmissive: 0,
    roughness: 0.27,
    metalness: 0.92,
    clearcoat: 0.22,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.65,
  },
  forged_iron: {
    id: 'forged_iron',
    name: 'Iron & Copper',
    category: 'Forged Metal',
    swatch: 'radial-gradient(circle at 32% 30%, #68707d, #262a32 72%)',
    accent: '#e89563',
    materialType: 'metal',
    bodyColor: '#2c313a',
    bodyMid: '#484f5c',
    swirlColor: 'rgba(200, 215, 235, 0.14)',
    edgeColor: '#697282',
    bevelColor: '#555d6b',
    bevelMetalness: 0.9,
    bevelRoughness: 0.26,
    textColor: '#ffba8a',
    textColorDeep: '#e68c55',
    grooveShadow: 'rgba(8, 10, 14, 0.78)',
    inkMetalness: 0.44,
    inkRoughness: 0.28,
    inkEmissive: 0.14,
    roughness: 0.3,
    metalness: 0.88,
    clearcoat: 0.18,
    clearcoatRoughness: 0.26,
    envMapIntensity: 1.6,
  },
  ruby: {
    id: 'ruby',
    name: 'Ruby Crystal',
    category: 'Gemstone',
    swatch: 'radial-gradient(circle at 32% 28%, #e83553, #6d0d1f 75%)',
    accent: '#fff2d8',
    materialType: 'gemstone',
    bodyColor: '#6e0d1e',
    bodyMid: '#b91b38',
    swirlColor: 'rgba(255, 130, 150, 0.36)',
    edgeColor: '#e3425f',
    bevelColor: '#a61832',
    bevelMetalness: 0.12,
    bevelRoughness: 0.08,
    textColor: '#fff6e4',
    textColorDeep: '#ebd6b0',
    grooveShadow: 'rgba(42, 3, 10, 0.78)',
    inkMetalness: 0.32,
    inkRoughness: 0.28,
    inkEmissive: 0.15,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.74,
    clearcoatRoughness: 0.13,
    opacity: 0.93,
    envMapIntensity: 1.55,
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Quartz',
    category: 'Gemstone',
    swatch: 'radial-gradient(circle at 32% 28%, #28b57d, #0a4530 75%)',
    accent: '#f7db8e',
    materialType: 'gemstone',
    bodyColor: '#0b4430',
    bodyMid: '#157d58',
    swirlColor: 'rgba(120, 255, 198, 0.32)',
    edgeColor: '#30b583',
    bevelColor: '#126b4b',
    bevelMetalness: 0.12,
    bevelRoughness: 0.09,
    textColor: '#ffe79e',
    textColorDeep: '#e8c464',
    grooveShadow: 'rgba(3, 22, 15, 0.78)',
    inkMetalness: 0.38,
    inkRoughness: 0.28,
    inkEmissive: 0.15,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.74,
    clearcoatRoughness: 0.13,
    opacity: 0.93,
    envMapIntensity: 1.55,
  },
  amethyst: {
    id: 'amethyst',
    name: 'Amethyst Jewel',
    category: 'Gemstone',
    swatch: 'radial-gradient(circle at 32% 28%, #a657e0, #3e1463 75%)',
    accent: '#f5e6ff',
    materialType: 'gemstone',
    bodyColor: '#3c1461',
    bodyMid: '#6f2ca8',
    swirlColor: 'rgba(220, 165, 255, 0.36)',
    edgeColor: '#a45ce0',
    bevelColor: '#5f2591',
    bevelMetalness: 0.14,
    bevelRoughness: 0.09,
    textColor: '#fbf4ff',
    textColorDeep: '#e1cef7',
    grooveShadow: 'rgba(22, 5, 38, 0.78)',
    inkMetalness: 0.34,
    inkRoughness: 0.26,
    inkEmissive: 0.15,
    roughness: 0.16,
    metalness: 0.1,
    clearcoat: 0.74,
    clearcoatRoughness: 0.13,
    opacity: 0.93,
    envMapIntensity: 1.55,
  },
  ivory: {
    id: 'ivory',
    name: 'Ivory Pearl Marble',
    category: 'Swirled Marble',
    swatch: 'radial-gradient(circle at 32% 28%, #fffbf2, #cfc2a7 75%)',
    accent: '#3c2a14',
    materialType: 'marble',
    bodyColor: '#ebe2cf',
    bodyMid: '#f7f1e3',
    swirlColor: 'rgba(176, 142, 86, 0.34)',
    edgeColor: '#d9ccb0',
    bevelColor: '#e2d7bf',
    bevelMetalness: 0.06,
    bevelRoughness: 0.16,
    textColor: '#22160a',
    textColorDeep: '#120b04',
    grooveShadow: 'rgba(55, 38, 20, 0.42)',
    inkMetalness: 0.18,
    inkRoughness: 0.44,
    inkEmissive: 0,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.25,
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

function orderFaceCCW(vertices, indices, normal) {
  const center = new THREE.Vector3();
  for (const idx of indices) center.add(vertices[idx]);
  center.divideScalar(indices.length);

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
    bevelInset: 0.095,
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
    bevelInset: 0.115,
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
    bevelInset: 0.095,
    radius,
  };
}

function buildD10Spec(variant = 'd10') {
  const radius = 1.12;
  const H = 1.0;
  const cos36 = Math.cos(Math.PI / 5);
  const h = H * ((1 - cos36) / (1 + cos36));

  const vertices = [
    vec(0, H, 0),
    vec(0, -H, 0),
  ];

  for (let k = 0; k < 5; k++) {
    const a = (2 * Math.PI * k) / 5;
    vertices.push(vec(Math.cos(a), h, Math.sin(a)));
  }
  for (let k = 0; k < 5; k++) {
    const a = (2 * Math.PI * k) / 5 + Math.PI / 5;
    vertices.push(vec(Math.cos(a), -h, Math.sin(a)));
  }

  vertices.forEach((v) => v.multiplyScalar(radius));

  const rawFaces = [];
  for (let k = 0; k < 5; k++) {
    const u0 = 2 + k;
    const u1 = 2 + ((k + 1) % 5);
    const l0 = 7 + k;
    rawFaces.push({ idxs: [0, u0, l0, u1], poleIdx: 0, half: 'upper', k });
  }
  for (let k = 0; k < 5; k++) {
    const l0 = 7 + k;
    const l1 = 7 + ((k + 1) % 5);
    const u1 = 2 + ((k + 1) % 5);
    rawFaces.push({ idxs: [1, l0, u1, l1], poleIdx: 1, half: 'lower', k });
  }

  const upperOrder = [1, 7, 3, 9, 5];
  const lowerOrder = [6, 2, 8, 4, 10];

  const faces = rawFaces.map((rf) => {
    const center = new THREE.Vector3();
    rf.idxs.forEach((i) => center.add(vertices[i]));
    center.divideScalar(4);

    const pPole = vertices[rf.idxs[0]];
    const e1 = new THREE.Vector3().subVectors(vertices[rf.idxs[1]], pPole);
    const e2 = new THREE.Vector3().subVectors(vertices[rf.idxs[3]], pPole);
    const normal = new THREE.Vector3().crossVectors(e1, e2).normalize();
    if (normal.dot(center) < 0) normal.negate();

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
    bevelInset: 0.085,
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

  const normals = [];
  for (const a of [-1, 1]) {
    for (const b of [-PHI, PHI]) {
      normals.push(vec(0, b, a).normalize());
      normals.push(vec(a, 0, b).normalize());
      normals.push(vec(b, a, 0).normalize());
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
    bevelInset: 0.095,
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
      normals.push(vec(0, b, a).normalize());
      normals.push(vec(b, a, 0).normalize());
      normals.push(vec(a, 0, b).normalize());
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
    bevelInset: 0.09,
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

function getFaceTangentFrame(spec, face) {
  const n = face.normal;
  let ty;
  if (spec.isKite) {
    const pPole = spec.vertices[face.indices[0]];
    ty = new THREE.Vector3().subVectors(pPole, face.center);
    ty.addScaledVector(n, -ty.dot(n)).normalize();
  } else if (face.indices.length === 4) {
    const p0 = spec.vertices[face.indices[0]];
    const p1 = spec.vertices[face.indices[1]];
    const tx = new THREE.Vector3().subVectors(p1, p0).normalize();
    ty = new THREE.Vector3().crossVectors(n, tx).normalize();
    return { tx, ty };
  } else {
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

export function clearDieMaterialCache() {
  for (const mats of MAT_CACHE.values()) {
    for (const m of mats) {
      if (m.map) m.map.dispose();
      if (m.normalMap) m.normalMap.dispose();
      if (m.roughnessMap) m.roughnessMap.dispose();
      if (m.metalnessMap) m.metalnessMap.dispose();
      if (m.clearcoatMap) m.clearcoatMap.dispose();
      if (m.emissiveMap) m.emissiveMap.dispose();
      m.dispose();
    }
  }
  MAT_CACHE.clear();
}

function buildBufferGeometry(spec) {
  if (GEOM_CACHE.has(spec.type)) return GEOM_CACHE.get(spec.type);

  const { cols, rows } = getAtlasGrid(spec.faces.length);
  const inset = spec.bevelInset ?? 0.095;

  const positions = [];
  const normals = [];
  const uvs = [];

  const insetMap = new Map();
  const faceInsetPts = spec.faces.map((face, fi) => {
    return face.indices.map((vi) => {
      const p = spec.vertices[vi].clone().lerp(face.center, inset);
      insetMap.set(`${fi}:${vi}`, p);
      return p;
    });
  });

  const group0Start = 0;

  spec.faces.forEach((face, fi) => {
    const col = fi % cols;
    const row = Math.floor(fi / cols);
    const { tx, ty } = getFaceTangentFrame(spec, face);
    const pts3D = faceInsetPts[fi];

    const pts2D = pts3D.map((p) => {
      const d = new THREE.Vector3().subVectors(p, face.center);
      return { x: d.dot(tx), y: d.dot(ty) };
    });

    let maxR = 0;
    for (const p of pts2D) {
      const r = Math.hypot(p.x, p.y);
      if (r > maxR) maxR = r;
    }
    const uvScale = 0.45 / (maxR || 1);

    const faceUVs = pts2D.map((p) => {
      const uLocal = 0.5 + p.x * uvScale;
      const vLocal = 0.5 + p.y * uvScale;
      return {
        u: (col + uLocal) / cols,
        v: (rows - 1 - row + vLocal) / rows,
      };
    });

    for (let i = 1; i < pts3D.length - 1; i++) {
      const tri = [0, i, i + 1];
      for (const k of tri) {
        const v = pts3D[k];
        positions.push(v.x, v.y, v.z);
        normals.push(face.normal.x, face.normal.y, face.normal.z);
        uvs.push(faceUVs[k].u, faceUVs[k].v);
      }
    }
  });

  const group0Count = positions.length / 3;

  const tmpE1 = new THREE.Vector3();
  const tmpE2 = new THREE.Vector3();
  const tmpCross = new THREE.Vector3();
  function pushBevelTri(p0, n0, p1, n1, p2, n2, refNormal) {
    tmpE1.subVectors(p1, p0);
    tmpE2.subVectors(p2, p0);
    tmpCross.crossVectors(tmpE1, tmpE2);
    if (tmpCross.dot(refNormal) >= 0) {
      positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      normals.push(n0.x, n0.y, n0.z, n1.x, n1.y, n1.z, n2.x, n2.y, n2.z);
    } else {
      positions.push(p0.x, p0.y, p0.z, p2.x, p2.y, p2.z, p1.x, p1.y, p1.z);
      normals.push(n0.x, n0.y, n0.z, n2.x, n2.y, n2.z, n1.x, n1.y, n1.z);
    }
    uvs.push(0.5, 0.5, 0.5, 0.5, 0.5, 0.5);
  }

  const edgeRegistry = new Map();
  spec.faces.forEach((face, fi) => {
    const n = face.indices.length;
    for (let k = 0; k < n; k++) {
      const u = face.indices[k];
      const v = face.indices[(k + 1) % n];
      const key = u < v ? `${u}_${v}` : `${v}_${u}`;
      if (!edgeRegistry.has(key)) {
        edgeRegistry.set(key, { u: Math.min(u, v), v: Math.max(u, v), faces: [fi] });
      } else {
        edgeRegistry.get(key).faces.push(fi);
      }
    }
  });

  for (const edge of edgeRegistry.values()) {
    if (edge.faces.length !== 2) continue;
    const [fa, fb] = edge.faces;
    const nA = spec.faces[fa].normal;
    const nB = spec.faces[fb].normal;
    const nMid = new THREE.Vector3().addVectors(nA, nB).normalize();

    const nSideA = nA.clone().lerp(nMid, 0.42).normalize();
    const nSideB = nB.clone().lerp(nMid, 0.42).normalize();

    const pAu = insetMap.get(`${fa}:${edge.u}`);
    const pAv = insetMap.get(`${fa}:${edge.v}`);
    const pBu = insetMap.get(`${fb}:${edge.u}`);
    const pBv = insetMap.get(`${fb}:${edge.v}`);

    pushBevelTri(pAu, nSideA, pBu, nSideB, pBv, nSideB, nMid);
    pushBevelTri(pAu, nSideA, pBv, nSideB, pAv, nSideA, nMid);
  }

  const vertexFaces = spec.vertices.map(() => []);
  spec.faces.forEach((face, fi) => {
    for (const vi of face.indices) {
      vertexFaces[vi].push(fi);
    }
  });

  vertexFaces.forEach((fList, vi) => {
    if (fList.length < 3) return;
    const cornerNormal = spec.vertices[vi].clone().normalize();
    const pts = fList.map((fi) => ({
      pos: insetMap.get(`${fi}:${vi}`),
      norm: spec.faces[fi].normal.clone().lerp(cornerNormal, 0.58).normalize(),
    }));

    const center = new THREE.Vector3();
    for (const p of pts) center.add(p.pos);
    center.divideScalar(pts.length);

    const ref =
      Math.abs(cornerNormal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const tx = new THREE.Vector3().crossVectors(ref, cornerNormal).normalize();
    const ty = new THREE.Vector3().crossVectors(cornerNormal, tx).normalize();

    pts.sort((a, b) => {
      const da = new THREE.Vector3().subVectors(a.pos, center);
      const db = new THREE.Vector3().subVectors(b.pos, center);
      return Math.atan2(da.dot(ty), da.dot(tx)) - Math.atan2(db.dot(ty), db.dot(tx));
    });

    for (let i = 1; i < pts.length - 1; i++) {
      pushBevelTri(
        pts[0].pos,
        pts[0].norm,
        pts[i].pos,
        pts[i].norm,
        pts[i + 1].pos,
        pts[i + 1].norm,
        cornerNormal
      );
    }
  });

  const group1Count = positions.length / 3 - group0Count;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.addGroup(group0Start, group0Count, 0);
  geometry.addGroup(group0Count, group1Count, 1);
  geometry.computeBoundingSphere();

  GEOM_CACHE.set(spec.type, geometry);
  return geometry;
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function grayStr(val01) {
  const c = Math.max(0, Math.min(255, Math.round(val01 * 255)));
  return `rgb(${c},${c},${c})`;
}

/**
 * Convert a grayscale engraved height canvas into a smooth tangent-space Normal Map
 * so recessed numerals have true 3D carved V-groove walls catching directional light.
 */
function buildNormalMapFromHeight(heightCanvas, strength = 4.2) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  for (let y = 0; y < h; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < h - 1 ? y + 1 : h - 1;
    const row = y * w;
    const rowUp = ym1 * w;
    const rowDn = yp1 * w;

    for (let x = 0; x < w; x++) {
      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x < w - 1 ? x + 1 : w - 1;

      // Sobel kernel on red channel (0..1 height)
      const tl = src[(rowUp + xm1) * 4] / 255;
      const t = src[(rowUp + x) * 4] / 255;
      const tr = src[(rowUp + xp1) * 4] / 255;
      const l = src[(row + xm1) * 4] / 255;
      const r = src[(row + xp1) * 4] / 255;
      const bl = src[(rowDn + xm1) * 4] / 255;
      const b = src[(rowDn + x) * 4] / 255;
      const br = src[(rowDn + xp1) * 4] / 255;

      // dH/du (right) and dH/dv (up = -canvasY)
      const dHdu = (tr + 2 * r + br - (tl + 2 * l + bl)) * 0.25;
      const dHdv = (tl + 2 * t + tr - (bl + 2 * b + br)) * 0.25;

      let nx = -dHdu * strength;
      let ny = -dHdv * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (row + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  const tex = new THREE.CanvasTexture(outCanvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function paintMaterialBase(ctx, heightCtx, roughCtx, metalCtx, clearCtx, theme, ox, oy, cellSize, fi) {
  const cx = ox + cellSize * 0.5;
  const cy = oy + cellSize * 0.5;
  const rand = seededRand(fi * 9973 + theme.id.charCodeAt(0) * 131 + 17);

  // Flat smooth base values across PBR maps
  heightCtx.fillStyle = '#f2f2f2';
  heightCtx.fillRect(ox, oy, cellSize, cellSize);

  roughCtx.fillStyle = grayStr(theme.roughness);
  roughCtx.fillRect(ox, oy, cellSize, cellSize);

  metalCtx.fillStyle = grayStr(theme.metalness);
  metalCtx.fillRect(ox, oy, cellSize, cellSize);

  clearCtx.fillStyle = '#ffffff';
  clearCtx.fillRect(ox, oy, cellSize, cellSize);

  if (theme.materialType === 'metal') {
    const grad = ctx.createLinearGradient(ox, oy, ox + cellSize, oy + cellSize);
    grad.addColorStop(0, theme.bodyMid);
    grad.addColorStop(0.45, theme.bodyColor);
    grad.addColorStop(0.8, theme.bodyMid);
    grad.addColorStop(1, theme.bodyColor);
    ctx.fillStyle = grad;
    ctx.fillRect(ox, oy, cellSize, cellSize);

    ctx.save();
    for (let i = 0; i < 80; i++) {
      const y = oy + rand() * cellSize;
      const dy = (rand() - 0.5) * 10;
      const alpha = 0.04 + rand() * 0.075;
      ctx.strokeStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 1.2})`;
      ctx.lineWidth = 0.8 + rand() * 1.2;
      ctx.beginPath();
      ctx.moveTo(ox, y);
      ctx.lineTo(ox + cellSize, y + dy);
      ctx.stroke();

      heightCtx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(180,180,180,0.09)';
      heightCtx.lineWidth = 1;
      heightCtx.beginPath();
      heightCtx.moveTo(ox, y);
      heightCtx.lineTo(ox + cellSize, y + dy);
      heightCtx.stroke();

      roughCtx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
      roughCtx.lineWidth = 1.1;
      roughCtx.beginPath();
      roughCtx.moveTo(ox, y);
      roughCtx.lineTo(ox + cellSize, y + dy);
      roughCtx.stroke();
    }
    ctx.restore();
  } else if (theme.materialType === 'gemstone') {
    const grad = ctx.createRadialGradient(
      cx - cellSize * 0.12,
      cy - cellSize * 0.14,
      cellSize * 0.04,
      cx,
      cy,
      cellSize * 0.56
    );
    grad.addColorStop(0, theme.edgeColor);
    grad.addColorStop(0.42, theme.bodyMid);
    grad.addColorStop(1, theme.bodyColor);
    ctx.fillStyle = grad;
    ctx.fillRect(ox, oy, cellSize, cellSize);

    ctx.save();
    for (let i = 0; i < 6; i++) {
      const x1 = ox + rand() * cellSize;
      const y1 = oy + rand() * cellSize;
      const rad = cellSize * (0.14 + rand() * 0.24);
      const cg = ctx.createRadialGradient(x1, y1, 2, x1, y1, rad);
      cg.addColorStop(0, theme.swirlColor);
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.fillRect(ox, oy, cellSize, cellSize);
    }
    ctx.restore();
  } else if (theme.materialType === 'marble') {
    const grad = ctx.createRadialGradient(cx, cy, cellSize * 0.08, cx, cy, cellSize * 0.6);
    grad.addColorStop(0, theme.bodyMid);
    grad.addColorStop(1, theme.bodyColor);
    ctx.fillStyle = grad;
    ctx.fillRect(ox, oy, cellSize, cellSize);

    ctx.save();
    for (let v = 0; v < 5; v++) {
      ctx.beginPath();
      let vx = ox + rand() * cellSize * 0.3;
      let vy = oy + rand() * cellSize;
      ctx.moveTo(vx, vy);
      for (let step = 0; step < 5; step++) {
        vx += cellSize * 0.22;
        vy += (rand() - 0.5) * cellSize * 0.26;
        ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle = theme.swirlColor;
      ctx.lineWidth = 1.4 + rand() * 2.2;
      ctx.stroke();
    }
    ctx.restore();
  } else {
    const grad = ctx.createRadialGradient(
      cx - cellSize * 0.1,
      cy - cellSize * 0.1,
      cellSize * 0.04,
      cx,
      cy,
      cellSize * 0.56
    );
    grad.addColorStop(0, theme.bodyMid);
    grad.addColorStop(0.65, theme.bodyColor);
    grad.addColorStop(1, theme.bodyColor);
    ctx.fillStyle = grad;
    ctx.fillRect(ox, oy, cellSize, cellSize);

    ctx.save();
    for (let s = 0; s < 4; s++) {
      ctx.beginPath();
      const sx = ox + rand() * cellSize;
      const sy = oy + rand() * cellSize;
      const r = cellSize * (0.2 + rand() * 0.28);
      const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
      sg.addColorStop(0, theme.swirlColor);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(ox, oy, cellSize, cellSize);
    }
    ctx.restore();
  }
}

function createDieMaterials(spec, themeId) {
  const theme = DICE_THEMES[themeId] || DICE_THEMES.obsidian;
  const cacheKey = `${spec.type}::${theme.id}`;
  if (MAT_CACHE.has(cacheKey)) return MAT_CACHE.get(cacheKey);

  const { cols, rows } = getAtlasGrid(spec.faces.length);
  const cellSize = 256;
  const atlasW = cols * cellSize;
  const atlasH = rows * cellSize;

  const makeCanvas = () => {
    const c = document.createElement('canvas');
    c.width = atlasW;
    c.height = atlasH;
    return [c, c.getContext('2d')];
  };

  const [colorCanvas, ctx] = makeCanvas();
  const [heightCanvas, heightCtx] = makeCanvas();
  const [roughCanvas, roughCtx] = makeCanvas();
  const [metalCanvas, metalCtx] = makeCanvas();
  const [clearCanvas, clearCtx] = makeCanvas();
  const [emissiveCanvas, emissiveCtx] = makeCanvas();

  // Separate crisp mask canvas for smooth V-groove normal bevels
  const [grooveCanvas, grooveCtx] = makeCanvas();
  grooveCtx.fillStyle = '#f2f2f2';
  grooveCtx.fillRect(0, 0, atlasW, atlasH);

  ctx.fillStyle = theme.bodyColor;
  ctx.fillRect(0, 0, atlasW, atlasH);
  heightCtx.fillStyle = '#f2f2f2';
  heightCtx.fillRect(0, 0, atlasW, atlasH);
  roughCtx.fillStyle = grayStr(theme.roughness);
  roughCtx.fillRect(0, 0, atlasW, atlasH);
  metalCtx.fillStyle = grayStr(theme.metalness);
  metalCtx.fillRect(0, 0, atlasW, atlasH);
  clearCtx.fillStyle = '#ffffff';
  clearCtx.fillRect(0, 0, atlasW, atlasH);
  emissiveCtx.fillStyle = '#000000';
  emissiveCtx.fillRect(0, 0, atlasW, atlasH);

  const inset = spec.bevelInset ?? 0.095;
  const fontFamily = '"Montserrat", "Inter", "Segoe UI", system-ui, -apple-system, sans-serif';
  const inkRoughStr = grayStr(theme.inkRoughness ?? 0.28);
  const inkMetalStr = grayStr(theme.inkMetalness ?? 0.4);
  const hasInkEmissive = (theme.inkEmissive || 0) > 0;

  spec.faces.forEach((face, fi) => {
    const col = fi % cols;
    const row = Math.floor(fi / cols);
    const ox = col * cellSize;
    const oy = row * cellSize;
    const cx = ox + cellSize * 0.5;
    const cy = oy + cellSize * 0.5;

    const { tx, ty } = getFaceTangentFrame(spec, face);
    const pts2D = face.indices.map((vi) => {
      const p = spec.vertices[vi].clone().lerp(face.center, inset);
      const d = new THREE.Vector3().subVectors(p, face.center);
      return { x: d.dot(tx), y: d.dot(ty) };
    });

    let maxR = 0;
    for (const p of pts2D) {
      const r = Math.hypot(p.x, p.y);
      if (r > maxR) maxR = r;
    }
    const scale = (0.45 * cellSize) / (maxR || 1);
    const polyPts = pts2D.map((p) => ({
      x: cx + p.x * scale,
      y: cy - p.y * scale,
    }));

    const allCtxs = [ctx, heightCtx, roughCtx, metalCtx, clearCtx, grooveCtx, emissiveCtx];
    for (const c of allCtxs) {
      c.save();
      c.beginPath();
      c.rect(ox, oy, cellSize, cellSize);
      c.clip();
    }

    paintMaterialBase(ctx, heightCtx, roughCtx, metalCtx, clearCtx, theme, ox, oy, cellSize, fi);

    // Subtle shaded rim around the inset polygon edge
    ctx.beginPath();
    polyPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.lineWidth = 5;
    ctx.strokeStyle =
      theme.materialType === 'marble' ? 'rgba(130, 112, 84, 0.18)' : 'rgba(255, 255, 255, 0.07)';
    ctx.stroke();

    /**
     * Draw cleanly carved & high-contrast satin-metallic inlaid numerals across PBR maps:
     *  - Crisp recessed V-groove slope on normalMap so digits genuinely sit inside the die
     *  - Balanced satin-metallic inlay (stays bright & ultra-legible from every camera angle!)
     *  - Clearcoat dip inside the carving so polished varnish frames each recessed digit
     *  - Whisper-subtle emissive mask on bright inks so shadowed faces remain effortlessly readable
     */
    const drawEngravedNumeral = (text, x, y, fontSize, underline = false) => {
      const fontSpec = `900 ${fontSize}px ${fontFamily}`;
      const barW = fontSize * 0.48;
      const barH = Math.max(5.2, fontSize * 0.082);
      const barY = y + fontSize * 0.46;
      const bx = x - barW * 0.5;

      const stamp = (targetCtx) => {
        targetCtx.font = fontSpec;
        targetCtx.textAlign = 'center';
        targetCtx.textBaseline = 'middle';
        targetCtx.fillText(text, x, y);
        if (underline) {
          targetCtx.beginPath();
          targetCtx.roundRect(bx, barY, barW, barH, barH * 0.45);
          targetCtx.fill();
        }
      };

      // 1. Clean chamfered V-groove recess on grooveCanvas (converted to 3D Normal Map)
      grooveCtx.save();
      grooveCtx.font = fontSpec;
      grooveCtx.textAlign = 'center';
      grooveCtx.textBaseline = 'middle';
      grooveCtx.lineJoin = 'round';
      grooveCtx.strokeStyle = '#9a9a9a';
      grooveCtx.lineWidth = Math.max(3.0, fontSize * 0.044);
      grooveCtx.strokeText(text, x, y);
      grooveCtx.fillStyle = '#242424';
      stamp(grooveCtx);
      if (underline) {
        grooveCtx.strokeStyle = '#9a9a9a';
        grooveCtx.lineWidth = 2.6;
        grooveCtx.beginPath();
        grooveCtx.roundRect(bx, barY, barW, barH, barH * 0.45);
        grooveCtx.stroke();
      }
      grooveCtx.restore();

      // 2. Roughness, Metalness, Clearcoat & subtle readability Emissive masks
      roughCtx.fillStyle = inkRoughStr;
      stamp(roughCtx);

      metalCtx.fillStyle = inkMetalStr;
      stamp(metalCtx);

      clearCtx.fillStyle = '#262626';
      stamp(clearCtx);

      if (hasInkEmissive) {
        emissiveCtx.fillStyle = theme.textColor;
        stamp(emissiveCtx);
      }

      // 3. Albedo: crisp recessed groove pocket + pure, high-contrast satin-metallic ink fill
      ctx.save();
      ctx.font = fontSpec;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';

      // Subtle outer lip catch-light on bottom-right edge where die body bevels into engraving
      ctx.fillStyle =
        theme.materialType === 'marble' || theme.id === 'burnished_gold'
          ? 'rgba(255, 250, 232, 0.36)'
          : 'rgba(255, 245, 215, 0.14)';
      ctx.fillText(text, x + 0.8, y + 1.1);

      // Clean carved recess pocket behind the ink (adds crisp contrast & depth without muddying stroke)
      ctx.lineWidth = Math.max(2.4, fontSize * 0.042);
      ctx.strokeStyle = theme.grooveShadow;
      ctx.strokeText(text, x - 0.5, y - 0.7);

      // Bright, rich satin-metallic gradient fill (unobstructed — no muddy top stroke!)
      const inkGrad = ctx.createLinearGradient(x, y - fontSize * 0.44, x, y + fontSize * 0.46);
      inkGrad.addColorStop(0, theme.textColorDeep);
      inkGrad.addColorStop(0.24, theme.textColor);
      inkGrad.addColorStop(0.78, theme.textColor);
      inkGrad.addColorStop(1, theme.textColorDeep);

      ctx.fillStyle = inkGrad;
      ctx.fillText(text, x, y);

      if (underline) {
        ctx.fillStyle = theme.grooveShadow;
        ctx.beginPath();
        ctx.roundRect(bx - 1, barY - 1.1, barW + 2, barH + 2, barH * 0.5);
        ctx.fill();

        ctx.fillStyle = inkGrad;
        ctx.beginPath();
        ctx.roundRect(bx, barY, barW, barH, barH * 0.45);
        ctx.fill();
      }
      ctx.restore();
    };

    if (spec.isVertexRead) {
      const fontSize = 57;
      polyPts.forEach((pt, ci) => {
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        const angle = Math.atan2(dy, dx) + Math.PI / 2;
        const txPos = cx + dx * 0.55;
        const tyPos = cy + dy * 0.55;

        for (const c of allCtxs) {
          c.save();
          c.translate(txPos, tyPos);
          c.rotate(angle);
        }

        drawEngravedNumeral(String(face.cornerValues[ci]), 0, 0, fontSize, false);

        for (const c of allCtxs) {
          c.restore();
        }
      });
    } else {
      const label = face.label;
      let fontSize = 114;
      let yOffset = 0;
      if (spec.type === 'd6') {
        fontSize = 128;
      } else if (spec.type === 'd8') {
        fontSize = 95;
        yOffset = 6;
      } else if (spec.isKite) {
        fontSize = label.length >= 2 ? 66 : 84;
        yOffset = 15;
      } else if (spec.type === 'd12') {
        fontSize = label.length >= 2 ? 84 : 98;
      } else if (spec.type === 'd20') {
        fontSize = label.length >= 2 ? 67 : 82;
        yOffset = 7;
      }

      const needsUnderline =
        (label === '6' || label === '9') &&
        (spec.type === 'd10' ||
          spec.type === 'd100_ones' ||
          spec.type === 'd12' ||
          spec.type === 'd20');

      drawEngravedNumeral(label, cx, cy + yOffset, fontSize, needsUnderline);
    }

    for (const c of allCtxs) {
      c.restore();
    }
  });

  // Gently blur the carved groove height map onto heightCanvas for clean 3D chamfered walls
  heightCtx.save();
  heightCtx.globalCompositeOperation = 'multiply';
  heightCtx.filter = 'blur(1.25px)';
  heightCtx.drawImage(grooveCanvas, 0, 0);
  heightCtx.filter = 'none';
  heightCtx.restore();

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;
  colorTex.needsUpdate = true;

  const normalTex = buildNormalMapFromHeight(heightCanvas, 3.1);

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.anisotropy = 4;
  roughTex.needsUpdate = true;

  const metalTex = new THREE.CanvasTexture(metalCanvas);
  metalTex.anisotropy = 4;
  metalTex.needsUpdate = true;

  const clearTex = new THREE.CanvasTexture(clearCanvas);
  clearTex.anisotropy = 4;
  clearTex.needsUpdate = true;

  let emissiveTex = null;
  if (hasInkEmissive) {
    emissiveTex = new THREE.CanvasTexture(emissiveCanvas);
    emissiveTex.colorSpace = THREE.SRGBColorSpace;
    emissiveTex.anisotropy = 4;
    emissiveTex.needsUpdate = true;
  }

  const isGem = theme.materialType === 'gemstone';

  // Material 0: Main numbered faces with crisp recessed engraving + high-clarity satin-metallic inlay
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    normalMap: normalTex,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 1.0,
    roughnessMap: roughTex,
    metalness: 1.0,
    metalnessMap: metalTex,
    clearcoat: theme.clearcoat ?? 0.6,
    clearcoatMap: clearTex,
    clearcoatRoughness: theme.clearcoatRoughness ?? 0.16,
    emissive: hasInkEmissive ? new THREE.Color('#ffffff') : new THREE.Color('#000000'),
    emissiveMap: emissiveTex,
    emissiveIntensity: hasInkEmissive ? theme.inkEmissive : 0,
    reflectivity: 0.9,
    envMapIntensity: theme.envMapIntensity ?? 1.4,
    transparent: isGem,
    opacity: isGem ? theme.opacity ?? 0.93 : 1,
  });

  // Material 1: Smooth-shaded chamfered bevels & corners
  const bevelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(theme.bevelColor || theme.edgeColor),
    roughness: theme.bevelRoughness ?? theme.roughness,
    metalness: theme.bevelMetalness ?? theme.metalness,
    clearcoat: theme.clearcoat ?? 0.65,
    clearcoatRoughness: theme.clearcoatRoughness ?? 0.14,
    reflectivity: 0.95,
    envMapIntensity: (theme.envMapIntensity ?? 1.4) * 1.12,
    transparent: isGem,
    opacity: isGem ? 0.9 : 1,
  });

  const mats = [faceMat, bevelMat];
  MAT_CACHE.set(cacheKey, mats);
  return mats;
}

export function createDieMesh(type, themeId = 'obsidian') {
  const spec = getDieSpec(type);
  const geometry = buildBufferGeometry(spec);
  const materials = createDieMaterials(spec, themeId);

  const mesh = new THREE.Mesh(geometry, materials);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const theme = DICE_THEMES[themeId] || DICE_THEMES.obsidian;
  if (theme.materialType === 'gemstone') {
    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.edgeColor),
      emissive: new THREE.Color(theme.bodyMid),
      emissiveIntensity: 0.32,
      roughness: 0.25,
      metalness: 0.2,
    });
    const core = new THREE.Mesh(geometry, coreMat);
    core.scale.setScalar(0.68);
    mesh.add(core);
  }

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

export function readDieResult(type, quaternion) {
  const spec = getDieSpec(type);
  const q = new THREE.Quaternion(quaternion.x, quaternion.y, quaternion.z, quaternion.w);

  if (spec.isVertexRead) {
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
