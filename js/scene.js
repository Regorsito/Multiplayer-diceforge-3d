import * as THREE from '../vendor/three.module.min.js';
import { createDieMesh, clearDieMaterialCache } from './dice-geometry.js';
import { ARENA_HALF_W, ARENA_HALF_D } from './physics.js';

export const TRAY_THEMES = {
  emerald: {
    id: 'emerald',
    name: 'Emerald Velvet',
    category: 'Plush Velvet',
    swatch: 'radial-gradient(circle at 35% 35%, #1d5c4c, #0a251f 75%)',
    accent: '#d9b25f',
    centerColor: '#195042',
    midColor: '#113a30',
    edgeColor: '#09231d',
    rimColor: '#0c261f',
    stitchColor: 'rgba(232, 196, 112, 0.56)',
    filigreeColor: 'rgba(228, 192, 108, 0.3)',
    filigreeSubtle: 'rgba(228, 192, 108, 0.2)',
    embossShadow: 'rgba(3, 14, 10, 0.55)',
    surfaceType: 'velvet',
    roughness: 0.9,
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Leather',
    category: 'Stitched Leather',
    swatch: 'radial-gradient(circle at 35% 35%, #751f2c, #300a11 75%)',
    accent: '#dfb664',
    centerColor: '#691b27',
    midColor: '#4c121b',
    edgeColor: '#29080d',
    rimColor: '#2c0a10',
    stitchColor: 'rgba(238, 200, 118, 0.56)',
    filigreeColor: 'rgba(234, 196, 114, 0.3)',
    filigreeSubtle: 'rgba(234, 196, 114, 0.21)',
    embossShadow: 'rgba(20, 3, 6, 0.58)',
    surfaceType: 'leather',
    roughness: 0.72,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Slate',
    category: 'Woven Velvet',
    swatch: 'radial-gradient(circle at 35% 35%, #2f3642, #12151c 75%)',
    accent: '#d8b464',
    centerColor: '#262c37',
    midColor: '#1a1f28',
    edgeColor: '#101319',
    rimColor: '#14171e',
    stitchColor: 'rgba(228, 192, 110, 0.52)',
    filigreeColor: 'rgba(224, 188, 108, 0.28)',
    filigreeSubtle: 'rgba(224, 188, 108, 0.19)',
    embossShadow: 'rgba(4, 5, 8, 0.62)',
    surfaceType: 'velvet',
    roughness: 0.86,
  },
  navy: {
    id: 'navy',
    name: 'Royal Navy',
    category: 'Plush Velvet',
    swatch: 'radial-gradient(circle at 35% 35%, #1e3b6e, #0b1833 75%)',
    accent: '#dfc179',
    centerColor: '#1a3666',
    midColor: '#12264b',
    edgeColor: '#09152b',
    rimColor: '#0c1830',
    stitchColor: 'rgba(236, 204, 128, 0.55)',
    filigreeColor: 'rgba(232, 200, 124, 0.3)',
    filigreeSubtle: 'rgba(232, 200, 124, 0.2)',
    embossShadow: 'rgba(4, 10, 24, 0.58)',
    surfaceType: 'velvet',
    roughness: 0.9,
  },
  amethyst: {
    id: 'amethyst',
    name: 'Arcane Plum',
    category: 'Plush Velvet',
    swatch: 'radial-gradient(circle at 35% 35%, #5b2b7a, #210d30 75%)',
    accent: '#e2c58a',
    centerColor: '#482063',
    midColor: '#311445',
    edgeColor: '#1a0926',
    rimColor: '#1e0b2b',
    stitchColor: 'rgba(232, 204, 146, 0.54)',
    filigreeColor: 'rgba(230, 198, 138, 0.3)',
    filigreeSubtle: 'rgba(230, 198, 138, 0.2)',
    embossShadow: 'rgba(14, 4, 22, 0.6)',
    surfaceType: 'velvet',
    roughness: 0.88,
  },
  cognac: {
    id: 'cognac',
    name: 'Tavern Saddle',
    category: 'Stitched Leather',
    swatch: 'radial-gradient(circle at 35% 35%, #7c4724, #381d0c 75%)',
    accent: '#ebc575',
    centerColor: '#693c1e',
    midColor: '#4c2913',
    edgeColor: '#2a1509',
    rimColor: '#2d160a',
    stitchColor: 'rgba(240, 205, 126, 0.58)',
    filigreeColor: 'rgba(238, 200, 120, 0.3)',
    filigreeSubtle: 'rgba(238, 200, 120, 0.21)',
    embossShadow: 'rgba(22, 9, 3, 0.6)',
    surfaceType: 'leather',
    roughness: 0.7,
  },
  teal: {
    id: 'teal',
    name: 'Abyssal Teal',
    category: 'Plush Velvet',
    swatch: 'radial-gradient(circle at 35% 35%, #165e6b, #082830 75%)',
    accent: '#e3c072',
    centerColor: '#134f5a',
    midColor: '#0c3942',
    edgeColor: '#061f25',
    rimColor: '#082329',
    stitchColor: 'rgba(234, 200, 120, 0.54)',
    filigreeColor: 'rgba(230, 196, 116, 0.3)',
    filigreeSubtle: 'rgba(230, 196, 116, 0.2)',
    embossShadow: 'rgba(3, 14, 18, 0.58)',
    surfaceType: 'velvet',
    roughness: 0.88,
  },
  parchment: {
    id: 'parchment',
    name: 'Aged Parchment',
    category: 'Suede Map',
    swatch: 'radial-gradient(circle at 35% 35%, #ccb892, #87714d 75%)',
    accent: '#4a3216',
    centerColor: '#b9a37b',
    midColor: '#9c8660',
    edgeColor: '#735f40',
    rimColor: '#5c4a30',
    stitchColor: 'rgba(66, 44, 18, 0.62)',
    filigreeColor: 'rgba(62, 40, 16, 0.36)',
    filigreeSubtle: 'rgba(62, 40, 16, 0.26)',
    embossShadow: 'rgba(255, 244, 218, 0.32)',
    surfaceType: 'leather',
    roughness: 0.82,
  },
};

export const MAT_ENGRAVINGS = [
  { id: 'compass', name: 'D20 Compass', group: 'Tabletop', badge: '✦' },
  { id: 'none', name: 'Clean Minimal', group: 'Tabletop', badge: '○' },
  { id: 'barbarian', name: 'Barbarian', group: 'D&D Class', badge: '🪓' },
  { id: 'bard', name: 'Bard', group: 'D&D Class', badge: '♫' },
  { id: 'cleric', name: 'Cleric', group: 'D&D Class', badge: '☀' },
  { id: 'druid', name: 'Druid', group: 'D&D Class', badge: '☾' },
  { id: 'fighter', name: 'Fighter', group: 'D&D Class', badge: '⚔' },
  { id: 'monk', name: 'Monk', group: 'D&D Class', badge: '❀' },
  { id: 'paladin', name: 'Paladin', group: 'D&D Class', badge: '🛡' },
  { id: 'ranger', name: 'Ranger', group: 'D&D Class', badge: '🏹' },
  { id: 'rogue', name: 'Rogue', group: 'D&D Class', badge: '🗡' },
  { id: 'sorcerer', name: 'Sorcerer', group: 'D&D Class', badge: '🔥' },
  { id: 'warlock', name: 'Warlock', group: 'D&D Class', badge: '👁' },
  { id: 'wizard', name: 'Wizard', group: 'D&D Class', badge: '✧' },
];

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#141110');

  // Gentle overhead dome so flat top faces stay deep & high-contrast
  const topDome = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffebc4').multiplyScalar(0.55), side: THREE.DoubleSide })
  );
  topDome.position.set(0, 12, 0);
  topDome.rotation.x = Math.PI / 2;
  envScene.add(topDome);

  // Off-axis angled warm chandelier key softbox (hits beveled edges & side facets cleanly)
  const warmKey = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0cf').multiplyScalar(2.2), side: THREE.DoubleSide })
  );
  warmKey.position.set(11, 7.5, 9);
  warmKey.lookAt(0, 0, 0);
  envScene.add(warmKey);

  // Warm amber candle-side bounce panel
  const warmSide = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffba68').multiplyScalar(1.75), side: THREE.DoubleSide })
  );
  warmSide.position.set(13, 4.5, -5);
  warmSide.lookAt(0, 0, 0);
  envScene.add(warmSide);

  // Cool moonlight rim accent panel on far corner for crisp dark-obsidian & metal contrast
  const coolRim = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#8cb8f0').multiplyScalar(1.45), side: THREE.DoubleSide })
  );
  coolRim.position.set(-12, 6.5, -9);
  coolRim.lookAt(0, 0, 0);
  envScene.add(coolRim);

  // Subtle champagne front-left rim strip
  const frontStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 4.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#f7d594').multiplyScalar(1.2), side: THREE.DoubleSide })
  );
  frontStrip.position.set(-9, 5, 11);
  frontStrip.lookAt(0, 0, 0);
  envScene.add(frontStrip);

  const envRT = pmrem.fromScene(envScene, 0.045);
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Rich smoked dark-oak plank tabletop surface that sits underneath the playmat.
 */
function createOakTableTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1b130d';
  ctx.fillRect(0, 0, size, size);

  const plankCount = 9;
  const plankH = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const baseR = 38 + ((p * 9) % 10);
    const baseG = 26 + ((p * 7) % 8);
    const baseB = 17 + ((p * 5) % 6);
    ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
    ctx.fillRect(0, y0, size, plankH);

    // Warm oak grain fibers along each plank
    for (let y = 0; y < plankH; y += 2) {
      const wave =
        Math.sin((y + p * 23) * 0.15) * 4.5 +
        Math.cos(y * 0.38) * 2.5 +
        Math.sin(y * 0.06 + p) * 3;
      ctx.fillStyle =
        wave > 0
          ? `rgba(138, 92, 54, ${(0.07 + wave * 0.008).toFixed(3)})`
          : `rgba(8, 4, 2, ${(0.14 - wave * 0.01).toFixed(3)})`;
      ctx.fillRect(0, y0 + y, size, 2);
    }

    // Subtle vertical butt-joint seam per plank (staggered)
    const jointX = ((p * 373 + 180) % (size - 160)) + 80;
    ctx.fillStyle = 'rgba(5, 3, 2, 0.55)';
    ctx.fillRect(jointX, y0, 2, plankH);

    // Dark horizontal plank groove + fine warm highlight lip
    ctx.fillStyle = 'rgba(5, 3, 2, 0.78)';
    ctx.fillRect(0, y0, size, 3);
    ctx.fillStyle = 'rgba(155, 106, 64, 0.1)';
    ctx.fillRect(0, y0 + 3, size, 1.5);
  }

  // Gentle tavern lamp pool vignette
  const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.18, size / 2, size / 2, size * 0.62);
  vig.addColorStop(0, 'rgba(255, 205, 130, 0.07)');
  vig.addColorStop(0.65, 'rgba(0, 0, 0, 0.18)');
  vig.addColorStop(1, 'rgba(4, 3, 4, 0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Helper to create a rounded-rectangle THREE.Shape centered at (0,0).
 */
function createRoundedRectShape(width, height, radius) {
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * Draw crisp heraldic D&D class crest or tabletop medallion centered at (0, 0) in a ~185px radius.
 * Called for both the debossed shadow pass, the gold/bronze foil pass, and the bump map pass.
 */
function drawHeraldicCrest(ctx, engravingId) {
  if (engravingId === 'none') return;

  const drawOuterRing = (r1 = 186, r2 = 170) => {
    ctx.beginPath();
    ctx.arc(0, 0, r1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r2, 0, Math.PI * 2);
    ctx.stroke();
  };

  const drawStar = (cx, cy, spikes, rOuter, rInner, rot = -Math.PI / 2) => {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = rot + (i * Math.PI) / spikes;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (engravingId === 'compass') {
    drawOuterRing(182, 166);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rOut = i % 2 === 0 ? 164 : 126;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 72, Math.sin(a) * 72);
      ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      ctx.stroke();
    }
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      const px = Math.cos(a) * 70;
      const py = Math.sin(a) * 70;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      const px = Math.cos(a) * 54;
      const py = Math.sin(a) * 54;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (engravingId === 'barbarian') {
    // Fierce double-headed battleaxe framed by spiked tribal ring
    drawOuterRing(186, 172);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 172, Math.sin(a) * 172);
      ctx.lineTo(Math.cos(a) * 154, Math.sin(a) * 154);
      ctx.stroke();
    }
    // Central haft + pommel spike
    ctx.lineWidth *= 1.35;
    ctx.beginPath();
    ctx.moveTo(0, -142);
    ctx.lineTo(0, 142);
    ctx.stroke();
    // Spear-tip top & pommel diamond
    ctx.beginPath();
    ctx.moveTo(0, -158);
    ctx.lineTo(14, -126);
    ctx.lineTo(-14, -126);
    ctx.closePath();
    ctx.stroke();
    // Twin sweeping curved battleaxe blades
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 12, -52);
      ctx.quadraticCurveTo(s * 68, -62, s * 118, -108);
      ctx.quadraticCurveTo(s * 144, -22, s * 116, 62);
      ctx.quadraticCurveTo(s * 66, 22, s * 12, 16);
      ctx.closePath();
      ctx.stroke();
      // Inner blade fuller curve
      ctx.beginPath();
      ctx.moveTo(s * 88, -74);
      ctx.quadraticCurveTo(s * 106, -22, s * 86, 28);
      ctx.stroke();
    }
    // Cross-wrapped grip
    for (let y = 52; y <= 112; y += 20) {
      ctx.beginPath();
      ctx.moveTo(-12, y - 6);
      ctx.lineTo(12, y + 6);
      ctx.stroke();
    }
  } else if (engravingId === 'bard') {
    // Classic Renaissance Lute + swirling musical arcs
    drawOuterRing(184, 170);
    // Sounding flourish arcs flanking the lute
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(0, 18, 128, s > 0 ? -0.55 : Math.PI - 0.55, s > 0 ? 0.55 : Math.PI + 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 18, 146, s > 0 ? -0.36 : Math.PI - 0.36, s > 0 ? 0.36 : Math.PI + 0.36);
      ctx.stroke();
    }
    ctx.save();
    ctx.rotate(Math.PI / 9);
    // Pear-shaped lute body
    ctx.lineWidth *= 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.bezierCurveTo(68, -26, 86, 46, 56, 98);
    ctx.quadraticCurveTo(0, 134, -56, 98);
    ctx.bezierCurveTo(-86, 46, -68, -26, 0, -34);
    ctx.closePath();
    ctx.stroke();
    // Rosette sound hole
    ctx.beginPath();
    ctx.arc(0, 32, 24, 0, Math.PI * 2);
    ctx.stroke();
    drawStar(0, 32, 6, 18, 8);
    // Bridge
    ctx.beginPath();
    ctx.moveTo(-26, 78);
    ctx.lineTo(26, 78);
    ctx.stroke();
    // Neck & pegbox
    ctx.beginPath();
    ctx.moveTo(-10, -34);
    ctx.lineTo(-8, -124);
    ctx.lineTo(8, -124);
    ctx.lineTo(10, -34);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -124);
    ctx.lineTo(-24, -148);
    ctx.lineTo(-8, -156);
    ctx.lineTo(8, -124);
    ctx.stroke();
    // 4 delicate strings
    ctx.lineWidth *= 0.55;
    for (const sx of [-6, -2, 2, 6]) {
      ctx.beginPath();
      ctx.moveTo(sx, -120);
      ctx.lineTo(sx * 1.4, 78);
      ctx.stroke();
    }
    ctx.restore();
  } else if (engravingId === 'cleric') {
    // Sacred sunburst halo & flanged ceremonial mace
    drawOuterRing(186, 170);
    drawStar(0, -10, 12, 152, 92);
    ctx.beginPath();
    ctx.arc(0, -10, 74, 0, Math.PI * 2);
    ctx.stroke();
    // Ceremonial flanged mace in center
    ctx.lineWidth *= 1.35;
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.lineTo(0, 136);
    ctx.stroke();
    // Flanged mace head
    ctx.beginPath();
    ctx.moveTo(0, -112);
    ctx.quadraticCurveTo(46, -80, 40, -36);
    ctx.lineTo(0, -16);
    ctx.lineTo(-40, -36);
    ctx.quadraticCurveTo(-46, -80, 0, -112);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-38, -62);
    ctx.lineTo(38, -62);
    ctx.stroke();
    // Radiant crossguard collar
    ctx.beginPath();
    ctx.moveTo(-28, 84);
    ctx.lineTo(28, 84);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 140, 10, 0, Math.PI * 2);
    ctx.stroke();
  } else if (engravingId === 'druid') {
    // Crescent moon embracing stag antlers & oak leaf
    drawOuterRing(184, 170);
    // Crescent moon cradle along bottom
    ctx.lineWidth *= 1.35;
    ctx.beginPath();
    ctx.arc(0, 10, 118, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.quadraticCurveTo(0, 78, -110, 54);
    ctx.closePath();
    ctx.stroke();
    // Sweeping symmetrical stag antlers rising from center
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 14, 38);
      ctx.bezierCurveTo(s * 36, -6, s * 108, -22, s * 112, -106);
      ctx.stroke();
      // Antler tines
      ctx.beginPath();
      ctx.moveTo(s * 54, -18);
      ctx.quadraticCurveTo(s * 58, -66, s * 40, -98);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 84, -44);
      ctx.quadraticCurveTo(s * 116, -64, s * 130, -88);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 34, 8);
      ctx.quadraticCurveTo(s * 76, 10, s * 100, -14);
      ctx.stroke();
    }
    // Central leaf / seed gem
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.quadraticCurveTo(26, -24, 0, 26);
    ctx.quadraticCurveTo(-26, -24, 0, -78);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(0, 24);
    ctx.stroke();
  } else if (engravingId === 'fighter') {
    // Crossed longswords behind a heraldic kite shield
    drawOuterRing(186, 172);
    // Two crossed greatswords
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.rotate(s * 0.72);
      ctx.lineWidth *= 1.25;
      // Blade
      ctx.beginPath();
      ctx.moveTo(0, -158);
      ctx.lineTo(13, -124);
      ctx.lineTo(11, 78);
      ctx.lineTo(-11, 78);
      ctx.lineTo(-13, -124);
      ctx.closePath();
      ctx.stroke();
      // Fuller line
      ctx.beginPath();
      ctx.moveTo(0, -130);
      ctx.lineTo(0, 74);
      ctx.stroke();
      // Crossguard & pommel
      ctx.beginPath();
      ctx.moveTo(-36, 78);
      ctx.lineTo(36, 78);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 78);
      ctx.lineTo(0, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 136, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Central heraldic heater shield
    ctx.lineWidth *= 1.4;
    ctx.beginPath();
    ctx.moveTo(-66, -72);
    ctx.lineTo(66, -72);
    ctx.lineTo(66, 4);
    ctx.quadraticCurveTo(64, 72, 0, 108);
    ctx.quadraticCurveTo(-64, 72, -66, 4);
    ctx.closePath();
    ctx.stroke();
    // Shield chevron
    ctx.beginPath();
    ctx.moveTo(-54, -22);
    ctx.lineTo(0, -52);
    ctx.lineTo(54, -22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(0, 92);
    ctx.stroke();
  } else if (engravingId === 'monk') {
    // Balanced sacred lotus & concentric ki-flow rings
    drawOuterRing(186, 170);
    ctx.beginPath();
    ctx.arc(0, 0, 126, 0, Math.PI * 2);
    ctx.stroke();
    // Flowing yin-yang / ki spiral inner circle
    ctx.lineWidth *= 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -28, 28, -Math.PI / 2, Math.PI / 2);
    ctx.arc(0, 28, 28, -Math.PI / 2, Math.PI / 2, true);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -28, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 28, 7, 0, Math.PI * 2);
    ctx.stroke();
    // 8 symmetrical lotus petals radiating around the ki core
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.beginPath();
      ctx.moveTo(0, -158);
      ctx.quadraticCurveTo(32, -108, 22, -60);
      ctx.quadraticCurveTo(0, -72, -22, -60);
      ctx.quadraticCurveTo(-32, -108, 0, -158);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
  } else if (engravingId === 'paladin') {
    // Winged radiant greatsword & oath shield crest
    drawOuterRing(186, 172);
    // Twin angelic wings sweeping upward
    for (const s of [-1, 1]) {
      ctx.lineWidth *= 1.1;
      for (let f = 0; f < 4; f++) {
        const y0 = -18 + f * 24;
        const tipX = s * (146 - f * 18);
        const tipY = -88 + f * 36;
        ctx.beginPath();
        ctx.moveTo(s * 24, y0);
        ctx.quadraticCurveTo(s * (88 - f * 8), y0 - 26, tipX, tipY);
        ctx.quadraticCurveTo(s * (92 - f * 10), y0 + 18, s * 24, y0 + 20);
        ctx.stroke();
      }
      ctx.lineWidth /= 1.1;
    }
    // Radiant upright greatsword + halo crown
    ctx.lineWidth *= 1.35;
    ctx.beginPath();
    ctx.moveTo(0, -156);
    ctx.lineTo(14, -120);
    ctx.lineTo(11, 56);
    ctx.lineTo(-11, 56);
    ctx.lineTo(-14, -120);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -138);
    ctx.lineTo(0, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-48, 56);
    ctx.quadraticCurveTo(0, 42, 48, 56);
    ctx.stroke();
    drawStar(0, -76, 4, 42, 14);
    ctx.beginPath();
    ctx.arc(0, 136, 10, 0, Math.PI * 2);
    ctx.stroke();
  } else if (engravingId === 'ranger') {
    // Drawn recurve longbow, notched feathered arrow & compass points
    drawOuterRing(186, 172);
    // Cardinal trail ticks
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 172, Math.sin(a) * 172);
      ctx.lineTo(Math.cos(a) * 144, Math.sin(a) * 144);
      ctx.stroke();
    }
    ctx.save();
    ctx.rotate(-Math.PI / 4);
    ctx.lineWidth *= 1.35;
    // Recurve bow limbs
    ctx.beginPath();
    ctx.moveTo(-36, -132);
    ctx.bezierCurveTo(44, -110, 62, -48, 48, 0);
    ctx.bezierCurveTo(62, 48, 44, 110, -36, 132);
    ctx.stroke();
    // Drawn bowstring pulled back
    ctx.lineWidth *= 0.65;
    ctx.beginPath();
    ctx.moveTo(-36, -132);
    ctx.lineTo(-96, 0);
    ctx.lineTo(-36, 132);
    ctx.stroke();
    // Notched arrow shaft + broadhead + fletching
    ctx.lineWidth *= 1.55;
    ctx.beginPath();
    ctx.moveTo(-112, 0);
    ctx.lineTo(132, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(148, 0);
    ctx.lineTo(104, -18);
    ctx.lineTo(116, 0);
    ctx.lineTo(104, 18);
    ctx.closePath();
    ctx.stroke();
    // Fletching feathers
    for (const fx of [-108, -92, -76]) {
      ctx.beginPath();
      ctx.moveTo(fx, 0);
      ctx.lineTo(fx - 18, -16);
      ctx.moveTo(fx, 0);
      ctx.lineTo(fx - 18, 16);
      ctx.stroke();
    }
    ctx.restore();
  } else if (engravingId === 'rogue') {
    // Twin crossed curved daggers framing a sharp shadow-cloak diamond
    drawOuterRing(184, 170);
    // Subtle diamond cloak emblem behind
    ctx.beginPath();
    ctx.moveTo(0, -142);
    ctx.lineTo(94, 0);
    ctx.lineTo(0, 142);
    ctx.lineTo(-94, 0);
    ctx.closePath();
    ctx.stroke();
    // Twin crossed stiletto daggers
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.rotate(s * 0.66);
      ctx.lineWidth *= 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -146);
      ctx.quadraticCurveTo(16, -54, 10, 48);
      ctx.lineTo(-10, 48);
      ctx.quadraticCurveTo(-16, -54, 0, -146);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -124);
      ctx.lineTo(0, 48);
      ctx.stroke();
      // Curved stealth crossguard
      ctx.beginPath();
      ctx.moveTo(-36, 40);
      ctx.quadraticCurveTo(0, 62, 36, 40);
      ctx.stroke();
      // Grip & ring pommel
      ctx.beginPath();
      ctx.moveTo(0, 52);
      ctx.lineTo(0, 104);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 118, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (engravingId === 'sorcerer') {
    // Coiled dragon flame & draconic wing flares
    drawOuterRing(186, 170);
    drawStar(0, 0, 8, 154, 118);
    // Central swirling dragon flame crest
    ctx.lineWidth *= 1.35;
    ctx.beginPath();
    ctx.moveTo(0, -138);
    ctx.bezierCurveTo(64, -74, 92, 12, 54, 78);
    ctx.quadraticCurveTo(26, 122, 0, 124);
    ctx.quadraticCurveTo(-26, 122, -54, 78);
    ctx.bezierCurveTo(-92, 12, -64, -74, 0, -138);
    ctx.closePath();
    ctx.stroke();
    // Inner wild-magic flame tongue
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.bezierCurveTo(36, -24, 42, 34, 0, 84);
    ctx.bezierCurveTo(-42, 34, -36, -24, 0, -76);
    ctx.closePath();
    ctx.stroke();
    // Draconic spark core
    drawStar(0, 16, 4, 28, 10);
  } else if (engravingId === 'warlock') {
    // Eldritch all-seeing eye inside an arcane hexagram & crescent
    drawOuterRing(186, 170);
    // Interlocking hexagram (two opposing triangles)
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * Math.PI) / 3 + (dir > 0 ? -Math.PI / 2 : Math.PI / 2);
        const px = Math.cos(a) * 156;
        const py = Math.sin(a) * 156;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    // Central Eldritch Eye
    ctx.lineWidth *= 1.35;
    ctx.beginPath();
    ctx.moveTo(-88, 0);
    ctx.quadraticCurveTo(0, -64, 88, 0);
    ctx.quadraticCurveTo(0, 64, -88, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    // Vertical slit pupil
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(10, 0, 0, 24);
    ctx.quadraticCurveTo(-10, 0, 0, -24);
    ctx.closePath();
    ctx.stroke();
  } else if (engravingId === 'wizard') {
    // Celestial astrolabe rings, open spellbook & arcane 8-point star
    drawOuterRing(186, 170);
    // Tilted orbital astrolabe ellipses
    for (const rot of [-0.52, 0.52]) {
      ctx.save();
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 152, 56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Crisp 8-point arcane star
    ctx.lineWidth *= 1.3;
    drawStar(0, 0, 8, 134, 48);
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    // Tiny celestial moons on orbital nodes
    for (const [mx, my] of [
      [0, -142],
      [0, 142],
      [-142, 0],
      [142, 0],
    ]) {
      ctx.beginPath();
      ctx.arc(mx, my, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * High-res procedural stitched luxury rolling mat texture + bump map.
 * Its outer edge matches the exact physics arena (ARENA_HALF_W*2 x ARENA_HALF_D*2) 1:1.
 */
function createPlaymatTextures(themeId, engravingId = 'compass') {
  const theme = TRAY_THEMES[themeId] || TRAY_THEMES.emerald;
  const w = 1440;
  const h = 960;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rich radial pool shading across the mat
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 40, w * 0.5, h * 0.5, w * 0.62);
  grad.addColorStop(0, theme.centerColor);
  grad.addColorStop(0.65, theme.midColor);
  grad.addColorStop(1, theme.edgeColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Tactile woven velvet or pebbled leather grain + matching bump map
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bumpCtx = bumpCanvas.getContext('2d');
  const bumpImg = bumpCtx.createImageData(w, h);
  const bd = bumpImg.data;

  const isLeather = theme.surfaceType === 'leather';
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      let grain;
      if (isLeather) {
        const cell =
          Math.sin(x * 0.28 + Math.sin(y * 0.18) * 2.0) *
          Math.cos(y * 0.28 + Math.cos(x * 0.18) * 2.0);
        grain = cell * 7 + (Math.random() - 0.5) * 9;
      } else {
        const weave = ((x + y) & 1 ? 1.5 : -1.5);
        grain = weave + (Math.random() - 0.5) * 13;
      }
      d[idx] = Math.max(0, Math.min(255, d[idx] + grain));
      d[idx + 1] = Math.max(0, Math.min(255, d[idx + 1] + grain));
      d[idx + 2] = Math.max(0, Math.min(255, d[idx + 2] + grain));

      const bVal = Math.max(0, Math.min(255, 128 + grain * 4));
      bd[idx] = bVal;
      bd[idx + 1] = bVal;
      bd[idx + 2] = bVal;
      bd[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  // Subtle rounded-edge bevel darkening along the very rim of the mat
  const rOuter = 44;
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(7, 7, w - 14, h - 14, rOuter);
  ctx.stroke();

  // Tactile saddle stitching hugging the mat's physical border
  ctx.strokeStyle = theme.stitchColor;
  ctx.lineWidth = 2.6;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.roundRect(18, 18, w - 36, h - 36, rOuter - 10);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fine recessed stitching groove on bump map
  bumpCtx.strokeStyle = '#5a5a5a';
  bumpCtx.lineWidth = 3;
  bumpCtx.setLineDash([12, 8]);
  bumpCtx.beginPath();
  bumpCtx.roundRect(18, 18, w - 36, h - 36, rOuter - 10);
  bumpCtx.stroke();
  bumpCtx.setLineDash([]);

  // Delicate inlaid inner frame & tiny corner diamond accents
  ctx.strokeStyle = theme.filigreeColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(36, 36, w - 72, h - 72, rOuter - 20);
  ctx.stroke();

  const corners = [
    [48, 48, 1, 1],
    [w - 48, 48, -1, 1],
    [48, h - 48, 1, -1],
    [w - 48, h - 48, -1, -1],
  ];
  ctx.fillStyle = theme.filigreeColor;
  for (const [cx, cy, sx, sy] of corners) {
    const dx = cx + sx * 10;
    const dy = cy + sy * 10;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 4.5);
    ctx.lineTo(dx + 4.5, dy);
    ctx.lineTo(dx, dy + 4.5);
    ctx.lineTo(dx - 4.5, dy);
    ctx.closePath();
    ctx.fill();
  }

  // Embossed center engraving (subtle deboss shadow + warm gold/bronze foil + bump groove)
  if (engravingId && engravingId !== 'none') {
    const cx = w * 0.5;
    const cy = h * 0.5;

    // 1. Debossed micro-shadow offset 2px top-left so crest looks stamped into the mat
    ctx.save();
    ctx.translate(cx - 1.6, cy - 1.8);
    ctx.strokeStyle = theme.embossShadow || 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3.2;
    drawHeraldicCrest(ctx, engravingId);
    ctx.restore();

    // 2. Main stamped foil crest
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = theme.filigreeSubtle;
    ctx.lineWidth = 2.4;
    drawHeraldicCrest(ctx, engravingId);
    ctx.restore();

    // 3. Recessed groove on bump map so overhead light catches the embossed edges
    bumpCtx.save();
    bumpCtx.translate(cx, cy);
    bumpCtx.strokeStyle = '#484848';
    bumpCtx.lineWidth = 3.2;
    drawHeraldicCrest(bumpCtx, engravingId);
    bumpCtx.restore();
  }

  ctx.restore();

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Soft feathered drop shadow directly beneath the slim rounded playmat so it looks
 * physically laid flat on the oak table.
 */
function createMatShadowTexture() {
  const w = 512;
  const h = 352;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);
  const steps = 14;
  for (let i = steps; i >= 1; i--) {
    const pad = (i / steps) * 28;
    const alpha = Math.pow(1 - i / (steps + 1), 1.7) * 0.17;
    ctx.fillStyle = `rgba(0, 0, 0, ${alpha.toFixed(4)})`;
    const rx = 30 - pad;
    const ry = 28 - pad * 0.92;
    ctx.beginPath();
    ctx.roundRect(rx, ry, w - rx * 2, h - ry * 2, 22 + pad * 0.4);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * Transparent glowing rounded-rectangle perimeter outline for Secret DM mode.
 */
function createSecretBorderTexture() {
  const w = 1024;
  const h = 682;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Soft outer arcane bloom + crisp thin inner violet border line
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, h - 28, 34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(216, 180, 254, 0.95)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, h - 28, 34);
  ctx.stroke();

  return new THREE.CanvasTexture(canvas);
}

function createGlowParticleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.32, 'rgba(255, 255, 255, 0.85)');
  g.addColorStop(0.68, 'rgba(255, 255, 255, 0.24)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHaloRingTexture(innerColor, outerColor) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.16, size / 2, size / 2, size * 0.5);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.45, innerColor);
  g.addColorStop(0.7, outerColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft, understated heavenly golden blessing sigil for Natural 20 */
function createGoldenRuneCircleTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft warm spotlight pool on the mat directly under the blessed die
  const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.49);
  glow.addColorStop(0, 'rgba(255, 246, 200, 0.72)');
  glow.addColorStop(0.38, 'rgba(255, 214, 106, 0.34)');
  glow.addColorStop(0.72, 'rgba(242, 180, 58, 0.1)');
  glow.addColorStop(1, 'rgba(242, 180, 58, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(255, 224, 120, 0.55)';
  ctx.shadowBlur = 8;
  ctx.strokeStyle = 'rgba(255, 238, 174, 0.52)';

  // Delicate thin concentric blessing rings
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 198, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 178, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle 8-point celestial rays
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rOut = i % 2 === 0 ? 216 : 178;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 116, Math.sin(a) * 116);
    ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Realistic 3D displaced scorched impact crater textures (albedo, bump, and subtle deep coal-ember emissive)
 * — ZERO neon lines, looks like genuine burnt earth, cracked soot, and deep cooling embers.
 */
function createRealisticCraterTextures() {
  const size = 512;
  const cx = size / 2;
  const cy = size / 2;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = size;
  emCanvas.height = size;
  const eCtx = emCanvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // 1. Charred ash & blackened impact pit fading irregularly to transparent at outer edge
  const pitGrad = ctx.createRadialGradient(cx, cy, 14, cx, cy, size * 0.47);
  pitGrad.addColorStop(0, 'rgba(10, 7, 7, 0.98)');
  pitGrad.addColorStop(0.28, 'rgba(22, 16, 15, 0.95)');
  pitGrad.addColorStop(0.5, 'rgba(42, 31, 26, 0.88)'); // Raised ash-brown scorched rim
  pitGrad.addColorStop(0.72, 'rgba(24, 17, 14, 0.56)');
  pitGrad.addColorStop(0.9, 'rgba(14, 9, 8, 0.18)');
  pitGrad.addColorStop(1, 'rgba(10, 6, 6, 0)');
  ctx.fillStyle = pitGrad;
  ctx.fillRect(0, 0, size, size);

  // Raised jagged crater ridge on bump map (bright = raised ridge, dark = sunken center pit)
  const bGrad = bCtx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.48);
  bGrad.addColorStop(0, '#1e1e1e');
  bGrad.addColorStop(0.32, '#3c3c3c');
  bGrad.addColorStop(0.48, '#e2e2e2');
  bGrad.addColorStop(0.66, '#a4a4a4');
  bGrad.addColorStop(1, '#808080');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, size, size);

  // 2. Organic rough scorched soil / ash pebble grain inside the crater
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  const bImg = bCtx.getImageData(0, 0, size, size);
  const bd = bImg.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - cx) / (size * 0.5);
      const dy = (y - cy) / (size * 0.5);
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // Irregular rocky outline edge so crater is NEVER a perfect circle
      const edgeNoise =
        0.84 +
        Math.sin(ang * 5 + 0.7) * 0.06 +
        Math.cos(ang * 9 - 0.4) * 0.045 +
        Math.sin(ang * 15) * 0.025;
      const idx = (y * size + x) * 4;
      if (r > edgeNoise) {
        const fade = Math.max(0, 1 - (r - edgeNoise) / 0.14);
        d[idx + 3] = Math.round(d[idx + 3] * fade);
      }
      if (d[idx + 3] > 6) {
        const grit = (Math.random() - 0.5) * 28 + Math.sin(x * 0.25) * Math.cos(y * 0.25) * 10;
        d[idx] = Math.max(0, Math.min(255, d[idx] + grit));
        d[idx + 1] = Math.max(0, Math.min(255, d[idx + 1] + grit * 0.85));
        d[idx + 2] = Math.max(0, Math.min(255, d[idx + 2] + grit * 0.75));
        const bv = Math.max(0, Math.min(255, bd[idx] + grit * 1.9));
        bd[idx] = bv;
        bd[idx + 1] = bv;
        bd[idx + 2] = bv;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // 3. Realistic dark fractured rock/earth cracks + subtle dull smoldering charcoal embers deep inside
  ctx.save();
  bCtx.save();
  eCtx.save();
  ctx.translate(cx, cy);
  bCtx.translate(cx, cy);
  eCtx.translate(cx, cy);

  const cracks = 10;
  for (let i = 0; i < cracks; i++) {
    const a0 = (i / cracks) * Math.PI * 2 + ((i * 19) % 10) * 0.04;
    const pts = [{ x: Math.cos(a0) * 18, y: Math.sin(a0) * 18 }];
    for (let s = 1; s <= 6; s++) {
      const dist = 18 + s * 33;
      const jitter = (((i * 29 + s * 17) % 13) - 6) * 0.045;
      pts.push({
        x: Math.cos(a0 + jitter) * dist,
        y: Math.sin(a0 + jitter) * dist,
      });
    }

    // Dark fractured crevice on albedo & deep groove on bump
    const strokeCrack = (target, style, width) => {
      target.strokeStyle = style;
      target.lineWidth = width;
      target.lineCap = 'round';
      target.lineJoin = 'round';
      target.beginPath();
      pts.forEach((p, k) => (k === 0 ? target.moveTo(p.x, p.y) : target.lineTo(p.x, p.y)));
      target.stroke();
    };

    strokeCrack(ctx, 'rgba(4, 2, 2, 0.92)', 5.5);
    strokeCrack(bCtx, '#0c0c0c', 6.5);

    // Subtle deep smoldering charcoal-orange glow ONLY near the inner pit (NOT bright neon!)
    const emGrad = eCtx.createRadialGradient(0, 0, 12, 0, 0, 150);
    emGrad.addColorStop(0, 'rgba(215, 58, 12, 0.9)');
    emGrad.addColorStop(0.55, 'rgba(130, 22, 6, 0.55)');
    emGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    strokeCrack(eCtx, emGrad, 3.0);
  }
  ctx.restore();
  bCtx.restore();
  eCtx.restore();

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap, emissiveMap };
}

/** Build a true 3D displaced raised-rim impact crater geometry resting flush on y = 0 */
function create3DCraterGeometry(size) {
  const geom = new THREE.PlaneGeometry(size, size, 32, 32);
  geom.rotateX(-Math.PI / 2);
  const pos = geom.attributes.position;
  const half = size * 0.5;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z) / half; // 0 at center, 1 at edge
    const ang = Math.atan2(z, x);

    // Irregular organic jagged height profile:
    // sunken center pit -> raised jagged fractured rim around r=0.45 -> smooth taper to y=0 at r>=0.92
    let h = 0;
    if (r < 0.94) {
      const rimPeak = Math.exp(-Math.pow((r - 0.44) / 0.18, 2));
      const jagged =
        0.78 +
        0.22 * Math.sin(ang * 7 + 0.5) +
        0.16 * Math.cos(ang * 11 - 0.8) +
        0.12 * Math.sin(ang * 17 + r * 6);
      const outerFade = r > 0.72 ? Math.max(0, 1 - (r - 0.72) / 0.22) : 1;
      const centerPit = r < 0.28 ? 0.012 : 0;
      h = Math.max(0.008, rimPeak * 0.24 * jagged * outerFade + centerPit);
    }
    pos.setY(i, h);
  }

  geom.computeVertexNormals();
  return geom;
}

/** Soft dark charcoal smoke puff texture for Evil Nat 1 smoldering smoke */
function createDarkSmokeTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(18, 12, 12, 0.78)');
  g.addColorStop(0.48, 'rgba(26, 18, 18, 0.46)');
  g.addColorStop(0.82, 'rgba(16, 12, 12, 0.12)');
  g.addColorStop(1, 'rgba(10, 8, 8, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Smooth feathered volumetric heavenly light-shaft texture (stays luminous all the way off-screen!) */
function createVerticalBeamTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Keep the beam luminous well past the top of the screen, fading gently only right at the floor contact
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0, 'rgba(255, 252, 232, 0.48)');
  vGrad.addColorStop(0.55, 'rgba(255, 246, 210, 0.72)');
  vGrad.addColorStop(0.88, 'rgba(255, 240, 188, 0.92)');
  vGrad.addColorStop(0.97, 'rgba(255, 236, 170, 0.45)');
  vGrad.addColorStop(1, 'rgba(255, 236, 170, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft god-ray longitudinal striations
  ctx.globalCompositeOperation = 'multiply';
  for (let x = 0; x < w; x++) {
    const wave = 0.72 + 0.28 * Math.sin((x / w) * Math.PI * 8);
    ctx.fillStyle = `rgba(${Math.round(wave * 255)},${Math.round(wave * 255)},${Math.round(wave * 255)},1)`;
    ctx.fillRect(x, 0, 1, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export class DiceScene {
  constructor(container, { trayTheme = 'emerald', matEngraving = 'compass' } = {}) {
    this.container = container;
    this.activeMeshes = [];
    this.playback = null;
    this.idleDice = [];
    this.activeEffects = [];
    this.persistentHalos = [];
    this.persistentFX = [];
    this._highlightedDice = [];
    this.cameraShake = null;
    this.isPortraitCamera = false;
    this.trayThemeId = TRAY_THEMES[trayTheme] ? trayTheme : 'emerald';
    this.matEngravingId = MAT_ENGRAVINGS.some((e) => e.id === matEngraving)
      ? matEngraving
      : 'compass';
    this._trayTexCache = new Map();
    this._secretMode = false;
    this._secretGlowAmount = 0;

    this._baseCamPos = new THREE.Vector3();
    this._baseLookAt = new THREE.Vector3(0, -0.25, 0.4);
    this._particleTexture = createGlowParticleTexture();
    this._critHaloTex = createHaloRingTexture('rgba(255, 224, 118, 0.9)', 'rgba(245, 182, 54, 0.28)');
    this._fumbleHaloTex = createHaloRingTexture('rgba(255, 68, 82, 0.85)', 'rgba(185, 22, 36, 0.24)');
    this._critRuneTex = createGoldenRuneCircleTexture();
    this._craterTextures = createRealisticCraterTextures();
    this._darkSmokeTex = createDarkSmokeTexture();
    this._beamTex = createVerticalBeamTexture();
    this._cameraPunch = null;
    this._roomDimEffect = null;
    this._roomDimHold = null;
    this.isDisposed = false;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0f0b08');
    this.scene.fog = new THREE.FogExp2('#0f0b08', 0.011);

    // Camera
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 100);
    this._updateCameraForAspect(width / height);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    container.appendChild(this.renderer.domElement);

    // Warm Tavern Studio Environment Reflections (PMREM)
    this.scene.environment = createStudioEnvironment(this.renderer);

    this._setupLights();
    this._buildTableAndPlaymat();
    this._buildAmbientDust();
    this._spawnWelcomeDice();

    // Reusable math temporaries
    this._pA = new THREE.Vector3();
    this._pB = new THREE.Vector3();
    this._qA = new THREE.Quaternion();
    this._qB = new THREE.Quaternion();

    // Resize observer
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(container);
    }

    this._lastTime = performance.now();
    this._animate = this._animate.bind(this);
    requestAnimationFrame(this._animate);
  }

  /**
   * Frame the physical playmat (exact size = ARENA_HALF_W*2 x ARENA_HALF_D*2) as large as
   * possible inside the clear area between the top bar, bottom dock, and screen sides,
   * leaving a crisp slim frame of the dark oak table around the mat edges.
   */
  _updateCameraForAspect(aspect) {
    const safeAspect = Math.max(0.35, aspect);
    const isPortrait = safeAspect < 0.85;
    this.isPortraitCamera = isPortrait;

    const targetFov = isPortrait ? 43 : safeAspect > 1.9 ? 40 : 38;
    if (this.camera.fov !== targetFov) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    const vFovRad = (this.camera.fov * Math.PI) / 180;
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * safeAspect);

    if (isPortrait) {
      // Portrait phone: mat's long axis runs vertically, short axis fills ~93% of width
      const matW = (ARENA_HALF_D + 0.25) * 2;
      const matH = (ARENA_HALF_W + 0.25) * 2;

      const distForWidth = (matW * 0.54) / Math.tan(hFovRad / 2);
      const distForHeight = (matH * 0.715) / Math.tan(vFovRad / 2);
      const dist = Math.max(distForWidth, distForHeight, 17.5);

      const lookOffsetX = 1.25;
      this._baseLookAt.set(lookOffsetX, -0.15, 0);
      this._baseCamPos.set(lookOffsetX + dist * 0.13, dist * 0.99, 0);
    } else {
      // Desktop / tablet landscape: mat fills nearly the whole open area between top bar and dock
      const matW = (ARENA_HALF_W + 0.25) * 2;
      const matH = (ARENA_HALF_D + 0.25) * 2;

      const distForX = (matW * 0.53) / Math.tan(hFovRad / 2);
      const distForZ = (matH * 0.675) / Math.tan(vFovRad / 2);
      const dist = Math.max(distForZ, distForX, 14.0);

      const lookOffsetZ = safeAspect < 1.3 ? 0.68 : 0.64;
      this._baseLookAt.set(0, -0.15, lookOffsetZ);
      this._baseCamPos.set(0, dist * 0.978, lookOffsetZ + dist * 0.21);
    }

    this.camera.up.set(0, 1, 0);
    this.camera.position.copy(this._baseCamPos);
    this.camera.lookAt(this._baseLookAt);
  }

  resize() {
    if (this.isDisposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this._updateCameraForAspect(width / height);
    this.renderer.setSize(width, height);
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight(0xfff2d8, 0x181312, 0.72);
    this._hemiLight = hemi;
    this.scene.add(hemi);

    // Golden overhead key lamp casting crisp soft shadows across the full expanded playmat
    const mainLight = new THREE.DirectionalLight(0xffeed0, 1.95);
    mainLight.position.set(5.2, 20.5, 6.4);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 4;
    mainLight.shadow.camera.far = 38;
    const sBound = 11.2;
    mainLight.shadow.camera.left = -sBound;
    mainLight.shadow.camera.right = sBound;
    mainLight.shadow.camera.top = sBound;
    mainLight.shadow.camera.bottom = -sBound;
    mainLight.shadow.bias = -0.0004;
    mainLight.shadow.normalBias = 0.02;
    this._mainLight = mainLight;
    this.scene.add(mainLight);

    // Cool moonlight rim light so obsidian, forged metal & beveled edges gleam
    const rimLight = new THREE.DirectionalLight(0x9ec5ff, 0.65);
    rimLight.position.set(-12, 10, -9);
    this.scene.add(rimLight);

    // Warm tavern lamp bounce centered over the mat
    const centerGlow = new THREE.PointLight(0xffcf82, 0.8, 26);
    centerGlow.position.set(0, 8.0, 0.5);
    this.scene.add(centerGlow);

    // Subtle Secret DM violet ambient light
    this._secretLight = new THREE.PointLight(0xa855f7, 0, 26);
    this._secretLight.position.set(0, 7.0, 0);
    this.scene.add(this._secretLight);
  }

  _getMatBundle(themeId, engravingId = this.matEngravingId) {
    const key = `${themeId}::${engravingId}`;
    if (this._trayTexCache.has(key)) return this._trayTexCache.get(key);
    // Keep GPU cache tidy when user browses many mat + engraving combos
    if (this._trayTexCache.size >= 10) {
      const oldestKey = this._trayTexCache.keys().next().value;
      const old = this._trayTexCache.get(oldestKey);
      if (old) {
        old.map.dispose();
        old.bumpMap.dispose();
      }
      this._trayTexCache.delete(oldestKey);
    }
    const bundle = createPlaymatTextures(themeId, engravingId);
    this._trayTexCache.set(key, bundle);
    return bundle;
  }

  _applyMatAppearance() {
    const theme = TRAY_THEMES[this.trayThemeId] || TRAY_THEMES.emerald;
    const { map, bumpMap } = this._getMatBundle(theme.id, this.matEngravingId);

    if (this._matTopMaterial) {
      this._matTopMaterial.map = map;
      this._matTopMaterial.bumpMap = bumpMap;
      this._matTopMaterial.roughness = theme.roughness;
      this._matTopMaterial.needsUpdate = true;
    }
    if (this._matRimMaterial) {
      this._matRimMaterial.color.set(theme.rimColor);
      this._matRimMaterial.needsUpdate = true;
    }
  }

  setTrayTheme(themeId) {
    const theme = TRAY_THEMES[themeId] || TRAY_THEMES.emerald;
    this.trayThemeId = theme.id;
    this._applyMatAppearance();
  }

  setMatEngraving(engravingId) {
    if (!MAT_ENGRAVINGS.some((e) => e.id === engravingId)) return;
    this.matEngravingId = engravingId;
    this._applyMatAppearance();
  }

  setSecretMode(enabled) {
    this._secretMode = !!enabled;
  }

  previewTheme(themeId) {
    if (this.idleDice.length > 0) {
      const old = this.idleDice[0];
      const fresh = createDieMesh('d20', themeId);
      fresh.position.copy(old.position);
      fresh.rotation.copy(old.rotation);
      fresh.userData = { ...old.userData, type: 'd20', theme: themeId };
      this.scene.remove(old);
      this.scene.add(fresh);
      this.idleDice[0] = fresh;
    }
  }

  refreshDiceMaterials() {
    clearDieMaterialCache();
    if (this.idleDice.length > 0) {
      this.idleDice = this.idleDice.map((old) => {
        const type = old.userData.type || 'd20';
        const theme = old.userData.theme || 'obsidian';
        const fresh = createDieMesh(type, theme);
        fresh.position.copy(old.position);
        fresh.rotation.copy(old.rotation);
        fresh.userData = { ...old.userData };
        this.scene.remove(old);
        this.scene.add(fresh);
        return fresh;
      });
    }
  }

  _buildTableAndPlaymat() {
    // Mat outer edge extends just 0.28 past the physics walls so the saddle-stitch line sits right
    // at the bounce boundary and dice pressed against the border stay 100% resting on the mat
    const matW = (ARENA_HALF_W + 0.28) * 2;
    const matD = (ARENA_HALF_D + 0.28) * 2;
    const cornerRadius = 0.26;
    const matThickness = 0.068;

    // 1. Dark Smoked-Oak Plank Tabletop underneath the mat (y = -matThickness)
    const oakTable = new THREE.Mesh(
      new THREE.PlaneGeometry(58, 58),
      new THREE.MeshStandardMaterial({
        map: createOakTableTexture(),
        roughness: 0.76,
        metalness: 0.04,
      })
    );
    oakTable.rotation.x = -Math.PI / 2;
    oakTable.position.y = -matThickness;
    oakTable.receiveShadow = true;
    this.scene.add(oakTable);

    // 2. Soft feathered drop shadow hugging right underneath the playmat's rounded edge
    const matShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(matW + 1.05, matD + 0.95),
      new THREE.MeshBasicMaterial({
        map: createMatShadowTexture(),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    matShadow.rotation.x = -Math.PI / 2;
    matShadow.position.set(0.06, -matThickness + 0.005, 0.08);
    this.scene.add(matShadow);

    // 3. Slim physical 3D playmat slab resting on the oak table
    const theme = TRAY_THEMES[this.trayThemeId] || TRAY_THEMES.emerald;
    const { map, bumpMap } = this._getMatBundle(theme.id, this.matEngravingId);

    const matShape = createRoundedRectShape(matW, matD, cornerRadius);

    // Slim extruded backing rim positioned strictly BELOW y = -0.005 so top texture renders cleanly at y = 0
    const rimGeom = new THREE.ExtrudeGeometry(matShape, {
      depth: matThickness - 0.02,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.022,
      bevelSegments: 2,
      curveSegments: 16,
    });
    rimGeom.rotateX(-Math.PI / 2);
    // Extrude spans y in [-0.008, (matThickness - 0.02) + 0.008]; translate so top rests strictly at y = -0.006
    rimGeom.translate(0, -matThickness + 0.006, 0);

    this._matRimMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.rimColor),
      roughness: 0.65,
      metalness: 0.08,
    });
    const matBaseMesh = new THREE.Mesh(rimGeom, this._matRimMaterial);
    matBaseMesh.receiveShadow = true;
    this.scene.add(matBaseMesh);

    // Top stitched velvet/leather surface sitting flush at y = 0 where dice land
    const topGeom = new THREE.ShapeGeometry(matShape, 16);
    topGeom.rotateX(-Math.PI / 2);
    const posAttr = topGeom.attributes.position;
    const uvArr = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      const px = posAttr.getX(i);
      const pz = posAttr.getZ(i);
      uvArr[i * 2] = (px + matW / 2) / matW;
      uvArr[i * 2 + 1] = 1 - (pz + matD / 2) / matD;
    }
    topGeom.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

    this._matTopMaterial = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.018,
      roughness: theme.roughness,
      metalness: 0.02,
    });
    const matTopMesh = new THREE.Mesh(topGeom, this._matTopMaterial);
    matTopMesh.position.y = 0;
    matTopMesh.receiveShadow = true;
    this.scene.add(matTopMesh);

    // 4. Secret DM Mode arcane violet glow tracing the exact rounded perimeter of the playmat
    this._secretRimMat = new THREE.MeshBasicMaterial({
      map: createSecretBorderTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const secretBorder = new THREE.Mesh(new THREE.PlaneGeometry(matW + 0.14, matD + 0.14), this._secretRimMat);
    secretBorder.rotation.x = -Math.PI / 2;
    secretBorder.position.y = 0.012;
    this.scene.add(secretBorder);
  }

  _buildAmbientDust() {
    const count = 42;
    const positions = new Float32Array(count * 3);
    this._dustSeeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = 1.4 + Math.random() * 6.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 13;
      this._dustSeeds[i * 3] = Math.random() * Math.PI * 2;
      this._dustSeeds[i * 3 + 1] = 0.2 + Math.random() * 0.35;
      this._dustSeeds[i * 3 + 2] = (Math.random() - 0.5) * 0.18;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe0a3,
      size: 0.13,
      map: this._particleTexture,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._dustPoints = new THREE.Points(geom, mat);
    this.scene.add(this._dustPoints);
  }

  _spawnWelcomeDice() {
    const showcase = [
      { type: 'd20', theme: 'obsidian', x: 0, y: 1.32, z: 0, rot: [0.4, 0.3, 0.1] },
      { type: 'd12', theme: 'ruby', x: -3.4, y: 1.25, z: -0.7, rot: [0.2, 0.8, 0.4] },
      { type: 'd8', theme: 'burnished_gold', x: 3.4, y: 1.25, z: -0.6, rot: [0.5, -0.4, 0.2] },
      { type: 'd6', theme: 'emerald', x: -2.0, y: 1.18, z: 1.85, rot: [0.3, 0.5, -0.2] },
      { type: 'd4', theme: 'ivory', x: 2.1, y: 1.18, z: 1.75, rot: [-0.2, 0.6, 0.3] },
    ];
    for (const item of showcase) {
      const mesh = createDieMesh(item.type, item.theme);
      mesh.position.set(item.x, item.y, item.z);
      mesh.rotation.set(item.rot[0], item.rot[1], item.rot[2]);
      mesh.userData.baseY = item.y;
      mesh.userData.phase = Math.random() * Math.PI * 2;
      mesh.userData.type = item.type;
      mesh.userData.theme = item.theme;
      this.scene.add(mesh);
      this.idleDice.push(mesh);
    }
  }

  _clearPersistentHalos() {
    for (const h of this.persistentHalos) {
      this.scene.remove(h.mesh);
      h.mesh.geometry.dispose();
      h.mesh.material.dispose();
    }
    this.persistentHalos = [];

    for (const pf of this.persistentFX) {
      if (pf.dispose) pf.dispose();
    }
    this.persistentFX = [];

    for (const hd of this._highlightedDice) {
      for (const mat of hd.clonedMats) mat.dispose();
    }
    this._highlightedDice = [];

    this._roomDimEffect = null;
    this._roomDimHold = null;
    if (this._mainLight) this._mainLight.intensity = 1.95;
    if (this._hemiLight) this._hemiLight.intensity = 0.72;
  }

  clearDice() {
    for (const m of this.idleDice) this.scene.remove(m);
    this.idleDice = [];
    for (const m of this.activeMeshes) this.scene.remove(m);
    this.activeMeshes = [];
    this._clearPersistentHalos();
    this.playback = null;
  }

  _highlightSpecialDie(mesh, isCrit) {
    if (!mesh || !Array.isArray(mesh.material)) return;
    const clonedMats = mesh.material.map((m) => m.clone());
    const [faceMat, bevelMat] = clonedMats;

    if (isCrit) {
      // Blessed Nat 20: luminous divine molten-gold glow
      if (faceMat) {
        faceMat.color.lerp(new THREE.Color('#ffe8a6'), 0.48);
        faceMat.emissive = new THREE.Color('#d49218');
        faceMat.emissiveMap = null;
        faceMat.emissiveIntensity = 0.45;
        faceMat.needsUpdate = true;
      }
      if (bevelMat) {
        bevelMat.color.set('#ffe47a');
        bevelMat.emissive = new THREE.Color('#ffbe28');
        bevelMat.emissiveIntensity = 1.35;
        bevelMat.metalness = 0.85;
        bevelMat.roughness = 0.14;
        bevelMat.needsUpdate = true;
      }
    } else {
      // Evil / Destructive Nat 1: blackened charred obsidian core with unstable hellfire-red molten edges!
      if (faceMat) {
        faceMat.color.lerp(new THREE.Color('#4a1216'), 0.52);
        faceMat.emissive = new THREE.Color('#b80c14');
        faceMat.emissiveMap = null;
        faceMat.emissiveIntensity = 0.58;
        faceMat.needsUpdate = true;
      }
      if (bevelMat) {
        bevelMat.color.set('#ff2a14');
        bevelMat.emissive = new THREE.Color('#ff1808');
        bevelMat.emissiveIntensity = 1.65;
        bevelMat.needsUpdate = true;
      }
    }

    mesh.material = clonedMats;
    this._highlightedDice.push({
      mesh,
      basePos: mesh.position.clone(),
      clonedMats,
      isCrit,
      phase: Math.random() * Math.PI * 2,
      age: 0,
    });
  }

  triggerSpecialEffect(kind, dieIndices = []) {
    const isCrit = kind === 'crit';
    const targets = [];
    for (const idx of dieIndices) {
      const m = this.activeMeshes[idx];
      if (m) {
        this._highlightSpecialDie(m, isCrit);
        targets.push({ pos: m.position.clone(), scale: m.scale.x || 1 });
      }
    }
    if (targets.length === 0) {
      targets.push({ pos: new THREE.Vector3(0, 0.9, 0), scale: 1 });
    }

    for (const { pos: origin, scale } of targets) {
      if (isCrit) {
        // ================= NAT 20: BLESSED FROM THE HEAVENS =================

        // 1. Soft golden blessing wave sweeping outward on impact
        const waveDelays = [0, 0.18];
        const rings = waveDelays.map((delay, idx) => {
          const rGeom = new THREE.RingGeometry(0.72, 0.84, 64);
          const rMat = new THREE.MeshBasicMaterial({
            color: idx === 0 ? 0xfff0b8 : 0xeec04a,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const rMesh = new THREE.Mesh(rGeom, rMat);
          rMesh.rotation.x = -Math.PI / 2;
          rMesh.position.set(origin.x, 0.036 + idx * 0.004, origin.z);
          this.scene.add(rMesh);
          return {
            mesh: rMesh,
            geom: rGeom,
            mat: rMat,
            delay,
            maxScale: 9.2 + idx * 2.2,
          };
        });

        // 2. Subtle, understated heavenly blessing glow beneath the die (toned down so the beam & die lead!)
        const runeSize = 4.2 * Math.max(0.88, scale);
        const haloGeom = new THREE.PlaneGeometry(runeSize, runeSize);
        const haloMat = new THREE.MeshBasicMaterial({
          map: this._critRuneTex,
          transparent: true,
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const halo = new THREE.Mesh(haloGeom, haloMat);
        halo.rotation.x = -Math.PI / 2;
        halo.position.set(origin.x, 0.024, origin.z);
        halo.scale.set(0.2, 0.2, 1);
        this.scene.add(halo);
        this.persistentHalos.push({
          mesh: halo,
          isCrit: true,
          phase: Math.random() * Math.PI * 2,
          age: 0,
        });

        // 3. PERSISTENT Heavenly God-Ray Spotlight descending from HIGH OFF-SCREEN above!
        //    Height = 42 units angled gently from the upper heavens so the beam origin is NEVER visible on screen!
        const beamH = 42.0;
        const beamGroup = new THREE.Group();
        beamGroup.position.set(origin.x, 0, origin.z);
        // Gentle divine slant from upper-back sky down onto the die (works cleanly in both desktop & portrait!)
        if (this.isPortraitCamera) {
          beamGroup.rotation.z = 0.16;
          beamGroup.rotation.x = -0.06;
        } else {
          beamGroup.rotation.x = -0.14;
          beamGroup.rotation.z = -0.08;
        }
        this.scene.add(beamGroup);

        const outerBeamGeom = new THREE.CylinderGeometry(3.4 * scale, 1.95 * scale, beamH, 40, 1, true);
        const outerBeamMat = new THREE.MeshBasicMaterial({
          color: 0xffe488,
          map: this._beamTex,
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const outerBeam = new THREE.Mesh(outerBeamGeom, outerBeamMat);
        outerBeam.position.y = beamH * 0.5;
        beamGroup.add(outerBeam);

        const innerBeamGeom = new THREE.CylinderGeometry(1.45 * scale, 0.92 * scale, beamH, 32, 1, true);
        const innerBeamMat = new THREE.MeshBasicMaterial({
          color: 0xfffbe6,
          map: this._beamTex,
          transparent: true,
          opacity: 0.32,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const innerBeam = new THREE.Mesh(innerBeamGeom, innerBeamMat);
        innerBeam.position.y = beamH * 0.5;
        beamGroup.add(innerBeam);

        // Focused warm heavenly spotlight bathing the blessed 20 die
        const spotLight = new THREE.PointLight(0xffe68a, 15.0, 15);
        spotLight.position.set(origin.x, origin.y + 3.8, origin.z);
        this.scene.add(spotLight);

        // Peaceful ascending golden dust motes floating slowly upward inside the heavenly light shaft
        const moteCount = 46;
        const motePos = new Float32Array(moteCount * 3);
        const moteData = new Float32Array(moteCount * 3);
        for (let i = 0; i < moteCount; i++) {
          const ang = Math.random() * Math.PI * 2;
          const rad = 0.2 + Math.random() * 1.4 * scale;
          motePos[i * 3] = origin.x + Math.cos(ang) * rad;
          motePos[i * 3 + 1] = 0.2 + Math.random() * 6.8;
          motePos[i * 3 + 2] = origin.z + Math.sin(ang) * rad;
          moteData[i * 3] = ang;
          moteData[i * 3 + 1] = rad;
          moteData[i * 3 + 2] = 0.65 + Math.random() * 1.05;
        }
        const moteGeom = new THREE.BufferGeometry();
        moteGeom.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
        const moteMat = new THREE.PointsMaterial({
          color: 0xfff3b2,
          size: 0.3,
          map: this._particleTexture,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const motes = new THREE.Points(moteGeom, moteMat);
        this.scene.add(motes);

        const phase = Math.random() * Math.PI * 2;
        let age = 0;
        this.persistentFX.push({
          update: (dt, nowSec) => {
            age += dt;
            const burst = Math.max(0, 1 - age / 1.5);
            const breath = 0.88 + Math.sin(nowSec * 1.8 + phase) * 0.12;
            outerBeamMat.opacity = (0.24 + burst * 0.2) * breath;
            innerBeamMat.opacity = (0.18 + burst * 0.26) * breath;
            outerBeam.rotation.y += dt * 0.22;
            innerBeam.rotation.y -= dt * 0.35;

            spotLight.intensity = (9.2 + burst * 10.5) * breath;

            const pa = moteGeom.attributes.position;
            const arr = pa.array;
            for (let i = 0; i < moteCount; i++) {
              moteData[i * 3] += dt * 0.42;
              const a = moteData[i * 3];
              const r = moteData[i * 3 + 1];
              arr[i * 3] = origin.x + Math.cos(a) * r;
              arr[i * 3 + 1] += moteData[i * 3 + 2] * dt;
              arr[i * 3 + 2] = origin.z + Math.sin(a) * r;
              if (arr[i * 3 + 1] > 7.8) {
                arr[i * 3 + 1] = 0.2;
              }
            }
            pa.needsUpdate = true;
          },
          dispose: () => {
            this.scene.remove(beamGroup, spotLight, motes);
            outerBeamGeom.dispose();
            outerBeamMat.dispose();
            innerBeamGeom.dispose();
            innerBeamMat.dispose();
            moteGeom.dispose();
            moteMat.dispose();
          },
        });

        // 4. Gentle radiant golden sparkle rise on landing
        const count = 96;
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.0 + Math.random() * 3.6;
          const vy = 2.8 + Math.random() * 5.8;
          positions[i * 3] = origin.x + Math.cos(angle) * (0.15 + Math.random() * 0.55);
          positions[i * 3 + 1] = Math.max(0.25, origin.y + Math.random() * 0.45);
          positions[i * 3 + 2] = origin.z + Math.sin(angle) * (0.15 + Math.random() * 0.55);
          velocities[i * 3] = Math.cos(angle) * speed;
          velocities[i * 3 + 1] = vy;
          velocities[i * 3 + 2] = Math.sin(angle) * speed;
        }
        const pGeom = new THREE.BufferGeometry();
        pGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const pMat = new THREE.PointsMaterial({
          color: 0xffeba0,
          size: 0.44,
          map: this._particleTexture,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const points = new THREE.Points(pGeom, pMat);
        this.scene.add(points);

        this.activeEffects.push({
          isCrit: true,
          origin: origin.clone(),
          elapsed: 0,
          duration: 2.6,
          rings,
          points,
          pGeom,
          pMat,
          velocities,
          flash: null,
          flashPeak: 0,
        });
      } else {
        // ================= NAT 1: REALISTIC 3D DESTRUCTIVE CRATER & EVIL SMOLDER =================
        // ZERO neon lines! Real 3D displaced scorched crater, physical rubble chunks, dark smoke & deep coal embers!

        // 1. Subtle dusty shockwave ring (warm dark-ash blast puff, NOT bright neon!)
        const rings = [0].map((delay) => {
          const rGeom = new THREE.RingGeometry(0.6, 0.85, 48);
          const rMat = new THREE.MeshBasicMaterial({
            color: 0x3a1812,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          });
          const rMesh = new THREE.Mesh(rGeom, rMat);
          rMesh.rotation.x = -Math.PI / 2;
          rMesh.position.set(origin.x, 0.04, origin.z);
          this.scene.add(rMesh);
          return {
            mesh: rMesh,
            geom: rGeom,
            mat: rMat,
            delay,
            maxScale: 6.2,
          };
        });

        // 2. TRUE 3D Displaced Scorched Impact Crater Mesh (catches real 3D lights & shadows!)
        const craterSize = 4.6 * Math.max(0.88, scale);
        const craterGeom = create3DCraterGeometry(craterSize);
        const craterMat = new THREE.MeshStandardMaterial({
          map: this._craterTextures.map,
          bumpMap: this._craterTextures.bumpMap,
          bumpScale: 0.14,
          emissive: new THREE.Color('#ff3a0a'),
          emissiveMap: this._craterTextures.emissiveMap,
          emissiveIntensity: 0.68,
          roughness: 0.94,
          metalness: 0.04,
          transparent: true,
          depthWrite: false,
        });
        const crater = new THREE.Mesh(craterGeom, craterMat);
        crater.position.set(origin.x, 0.004, origin.z);
        crater.rotation.y = Math.random() * Math.PI * 2;
        crater.scale.set(0.25, 0.25, 0.25);
        crater.receiveShadow = true;
        this.scene.add(crater);

        // 3. Physical 3D Shattered Charred Rubble Chunks blasted around the crater rim!
        const rubbleGroup = new THREE.Group();
        rubbleGroup.position.set(origin.x, 0, origin.z);
        this.scene.add(rubbleGroup);

        const rubbleGeom = new THREE.DodecahedronGeometry(0.16 * scale, 0);
        const rubbleMat = new THREE.MeshStandardMaterial({
          color: '#221815',
          roughness: 0.92,
          metalness: 0.06,
          emissive: new THREE.Color('#4a0e04'),
          emissiveIntensity: 0.25,
        });
        const rubblePieces = [];
        for (let i = 0; i < 16; i++) {
          const piece = new THREE.Mesh(rubbleGeom, rubbleMat);
          const ang = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
          const targetDist = (0.95 + Math.random() * 1.15) * scale;
          const sx = 0.65 + Math.random() * 1.1;
          const sy = 0.35 + Math.random() * 0.55;
          const sz = 0.65 + Math.random() * 1.0;
          piece.scale.set(sx, sy, sz);
          piece.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
          piece.castShadow = true;
          piece.receiveShadow = true;
          piece.position.set(Math.cos(ang) * 0.35, 0.18, Math.sin(ang) * 0.35);
          rubbleGroup.add(piece);
          rubblePieces.push({
            mesh: piece,
            ang,
            targetDist,
            hopH: 0.45 + Math.random() * 0.75,
            spinX: (Math.random() - 0.5) * 8,
            spinZ: (Math.random() - 0.5) * 8,
            restY: 0.07 * sy * scale,
          });
        }

        // 4. Persistent Thick Dark Charcoal Smoke Plume curling off the smoldering crater
        const smokeCount = 40;
        const smokePos = new Float32Array(smokeCount * 3);
        const smokeVel = new Float32Array(smokeCount * 3);
        for (let i = 0; i < smokeCount; i++) {
          smokePos[i * 3] = origin.x + (Math.random() - 0.5) * 1.45 * scale;
          smokePos[i * 3 + 1] = 0.18 + Math.random() * 2.8;
          smokePos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 1.45 * scale;
          smokeVel[i * 3] = (Math.random() - 0.5) * 0.35;
          smokeVel[i * 3 + 1] = 0.65 + Math.random() * 0.85;
          smokeVel[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
        }
        const smokeGeom = new THREE.BufferGeometry();
        smokeGeom.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
        const smokeMat = new THREE.PointsMaterial({
          map: this._darkSmokeTex,
          size: 1.75 * scale,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        });
        const smokePts = new THREE.Points(smokeGeom, smokeMat);
        this.scene.add(smokePts);

        // Faint realistic dull-orange coal sparks floating up through the dark smoke
        const cinderCount = 28;
        const cinderPos = new Float32Array(cinderCount * 3);
        const cinderVel = new Float32Array(cinderCount * 3);
        for (let i = 0; i < cinderCount; i++) {
          cinderPos[i * 3] = origin.x + (Math.random() - 0.5) * 1.3 * scale;
          cinderPos[i * 3 + 1] = 0.15 + Math.random() * 2.6;
          cinderPos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 1.3 * scale;
          cinderVel[i * 3] = (Math.random() - 0.5) * 0.48;
          cinderVel[i * 3 + 1] = 0.85 + Math.random() * 1.1;
          cinderVel[i * 3 + 2] = (Math.random() - 0.5) * 0.48;
        }
        const cinderGeom = new THREE.BufferGeometry();
        cinderGeom.setAttribute('position', new THREE.BufferAttribute(cinderPos, 3));
        const cinderMat = new THREE.PointsMaterial({
          color: 0xe84814,
          size: 0.24,
          map: this._particleTexture,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const cinderPts = new THREE.Points(cinderGeom, cinderMat);
        this.scene.add(cinderPts);

        // Deep smoldering volcanic under-glow from inside the crater
        const evilLight = new THREE.PointLight(0xd6240c, 11.0, 11);
        evilLight.position.set(origin.x, origin.y + 1.35, origin.z);
        this.scene.add(evilLight);

        let evilAge = 0;
        this.persistentFX.push({
          update: (dt, nowSec) => {
            evilAge += dt;
            // Crater blasts open rapidly in 0.18s
            const popT = Math.min(1, evilAge / 0.18);
            const cScale = 0.25 + (1 - Math.pow(1 - popT, 3)) * 0.75;
            crater.scale.set(cScale, cScale, cScale);

            // Physical rubble chunks hop outward and settle around the crater rim in 0.36s
            const rT = Math.min(1, evilAge / 0.36);
            if (rT < 1 || evilAge < 0.42) {
              const easeOut = 1 - Math.pow(1 - rT, 2.2);
              const arc = Math.sin(rT * Math.PI);
              for (const rp of rubblePieces) {
                const dist = 0.35 + (rp.targetDist - 0.35) * easeOut;
                rp.mesh.position.set(
                  Math.cos(rp.ang) * dist,
                  rp.restY + arc * rp.hopH,
                  Math.sin(rp.ang) * dist
                );
                if (rT < 1) {
                  rp.mesh.rotation.x += rp.spinX * dt;
                  rp.mesh.rotation.z += rp.spinZ * dt;
                }
              }
            }

            // Realistic breathing coal-ember glow deep inside the crater cracks
            const burst = Math.max(0, 1 - evilAge / 1.4);
            const smolder = 0.76 + Math.sin(nowSec * 5.2) * 0.14 + Math.cos(nowSec * 9.5) * 0.1;
            craterMat.emissiveIntensity = (0.58 + burst * 0.55) * smolder;
            evilLight.intensity = (4.8 + burst * 8.5) * smolder;

            // Curling dark charcoal smoke rising off the crater
            const sAttr = smokeGeom.attributes.position;
            const sArr = sAttr.array;
            for (let i = 0; i < smokeCount; i++) {
              sArr[i * 3] += smokeVel[i * 3] * dt + Math.sin(nowSec * 1.8 + i) * 0.15 * dt;
              sArr[i * 3 + 1] += smokeVel[i * 3 + 1] * dt;
              sArr[i * 3 + 2] += smokeVel[i * 3 + 2] * dt + Math.cos(nowSec * 1.5 + i) * 0.15 * dt;
              if (sArr[i * 3 + 1] > 3.5) {
                sArr[i * 3] = origin.x + (Math.random() - 0.5) * 1.05 * scale;
                sArr[i * 3 + 1] = 0.16;
                sArr[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 1.05 * scale;
              }
            }
            sAttr.needsUpdate = true;

            // Slow realistic glowing coal sparks
            const cAttr = cinderGeom.attributes.position;
            const cArr = cAttr.array;
            for (let i = 0; i < cinderCount; i++) {
              cArr[i * 3] += cinderVel[i * 3] * dt;
              cArr[i * 3 + 1] += cinderVel[i * 3 + 1] * dt;
              cArr[i * 3 + 2] += cinderVel[i * 3 + 2] * dt;
              if (cArr[i * 3 + 1] > 3.4) {
                cArr[i * 3] = origin.x + (Math.random() - 0.5) * 0.95 * scale;
                cArr[i * 3 + 1] = 0.12;
                cArr[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.95 * scale;
              }
            }
            cAttr.needsUpdate = true;
          },
          dispose: () => {
            this.scene.remove(crater, rubbleGroup, smokePts, cinderPts, evilLight);
            craterGeom.dispose();
            craterMat.dispose();
            rubbleGeom.dispose();
            rubbleMat.dispose();
            smokeGeom.dispose();
            smokeMat.dispose();
            cinderGeom.dispose();
            cinderMat.dispose();
          },
        });

        // 5. Initial dark ash & ember debris spray on impact
        const count = 88;
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.0 + Math.random() * 5.2;
          const vy = 1.6 + Math.random() * 3.8;
          positions[i * 3] = origin.x + Math.cos(angle) * (0.15 + Math.random() * 0.45);
          positions[i * 3 + 1] = Math.max(0.22, origin.y + Math.random() * 0.35);
          positions[i * 3 + 2] = origin.z + Math.sin(angle) * (0.15 + Math.random() * 0.45);
          velocities[i * 3] = Math.cos(angle) * speed;
          velocities[i * 3 + 1] = vy;
          velocities[i * 3 + 2] = Math.sin(angle) * speed;
        }
        const pGeom = new THREE.BufferGeometry();
        pGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const pMat = new THREE.PointsMaterial({
          color: 0xdf4212,
          size: 0.34,
          map: this._particleTexture,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const points = new THREE.Points(pGeom, pMat);
        this.scene.add(points);

        this.activeEffects.push({
          isCrit: false,
          origin: origin.clone(),
          elapsed: 0,
          duration: 1.9,
          rings,
          points,
          pGeom,
          pMat,
          velocities,
          flash: null,
          flashPeak: 0,
        });
      }
    }

    // Room lighting mood:
    // - Nat 20 dims surrounding room dramatically then holds a gentle spotlight contrast while the blessed die glows!
    // - Nat 1 plunges room into dark doom then settles into an ominous dim shadow while the evil die smolders!
    this._roomDimEffect = {
      elapsed: 0,
      duration: 1.8,
      peakMain: isCrit ? 0.62 : 0.36,
      holdMain: isCrit ? 1.18 : 1.08,
      peakHemi: isCrit ? 0.28 : 0.2,
      holdHemi: isCrit ? 0.46 : 0.42,
    };

    if (isCrit) {
      this._cameraPunch = {
        elapsed: 0,
        duration: 0.58,
        strength: 1.1,
      };
    } else {
      this.cameraShake = {
        elapsed: 0,
        duration: 0.72,
        intensity: 0.56,
      };
    }
  }

  _updateEffects(dt, nowSec) {
    const targetSecret = this._secretMode ? 1 : 0;
    this._secretGlowAmount += (targetSecret - this._secretGlowAmount) * Math.min(1, dt * 6);
    if (this._secretRimMat) {
      const pulse = 0.78 + Math.sin(nowSec * 2.4) * 0.22;
      this._secretRimMat.opacity = this._secretGlowAmount * 0.75 * pulse;
    }
    if (this._secretLight) {
      this._secretLight.intensity = this._secretGlowAmount * 1.15;
    }

    // Dramatic spotlight contrast room-dimming (eases from dramatic peak into a lasting subtle spotlight hold!)
    if (this._roomDimEffect && this._mainLight) {
      const dm = this._roomDimEffect;
      dm.elapsed += dt;
      const t = Math.min(1, dm.elapsed / dm.duration);
      if (t < 0.12) {
        const k = t / 0.12;
        this._mainLight.intensity = 1.95 + (dm.peakMain - 1.95) * k;
        if (this._hemiLight) this._hemiLight.intensity = 0.72 + (dm.peakHemi - 0.72) * k;
      } else {
        const k = Math.pow((t - 0.12) / 0.88, 0.9);
        this._mainLight.intensity = dm.peakMain + (dm.holdMain - dm.peakMain) * k;
        if (this._hemiLight) this._hemiLight.intensity = dm.peakHemi + (dm.holdHemi - dm.peakHemi) * k;
      }
      if (t >= 1) {
        this._roomDimEffect = null;
      }
    }

    // Update persistent Nat 20 Heavenly Spotlight / Nat 1 Evil Smoke & Lightning effects
    for (const pf of this.persistentFX) {
      if (pf.update) pf.update(dt, nowSec);
    }

    // Animate glowing blessed golden die (Nat 20) & unstable trembling evil cursed die (Nat 1)
    for (const hd of this._highlightedDice) {
      hd.age = (hd.age || 0) + dt;
      const [faceMat, bevelMat] = hd.clonedMats;
      if (hd.isCrit) {
        const pulse = 0.84 + Math.sin(nowSec * 2.8 + hd.phase) * 0.16;
        if (faceMat) faceMat.emissiveIntensity = 0.44 * pulse;
        if (bevelMat) bevelMat.emissiveIntensity = 1.32 * pulse;
      } else {
        // Sinister unstable hellfire flicker + brief violent micro-tremor on the evil 1 die
        const flicker = 0.72 + Math.sin(nowSec * 13 + hd.phase) * 0.16 + Math.cos(nowSec * 21) * 0.12;
        if (faceMat) faceMat.emissiveIntensity = 0.56 * flicker;
        if (bevelMat) bevelMat.emissiveIntensity = 1.65 * flicker;

        if (hd.age < 0.55) {
          const trem = (1 - hd.age / 0.55) * 0.065;
          hd.mesh.position.set(
            hd.basePos.x + (Math.random() - 0.5) * trem,
            hd.basePos.y,
            hd.basePos.z + (Math.random() - 0.5) * trem
          );
        } else {
          hd.mesh.position.copy(hd.basePos);
        }
      }
    }

    // Persistent golden rotating rune circle (Nat 20) & smoldering magma cracks (Nat 1)
    for (const h of this.persistentHalos) {
      h.age = (h.age || 0) + dt;
      const popT = Math.min(1, h.age / 0.24);
      const openScale = popT < 1 ? 0.15 + (1 - Math.pow(1 - popT, 3)) * 0.9 : 1.0;

      if (h.isCrit) {
        const pulse = 0.85 + Math.sin(nowSec * 2.0 + h.phase) * 0.15;
        h.mesh.rotation.z += dt * 0.22;
        h.mesh.material.opacity = 0.36 * pulse;
        const sc = openScale * (0.98 + Math.sin(nowSec * 1.8 + h.phase) * 0.025);
        h.mesh.scale.set(sc, sc, 1);
      } else {
        const flicker = 0.72 + Math.sin(nowSec * 11 + h.phase) * 0.18 + Math.cos(nowSec * 19) * 0.1;
        h.mesh.material.opacity = 0.92 * flicker;
        h.mesh.scale.set(openScale, openScale, 1);
      }
    }

    if (this._dustPoints) {
      const posAttr = this._dustPoints.geometry.attributes.position;
      const arr = posAttr.array;
      const seeds = this._dustSeeds;
      for (let i = 0; i < seeds.length; i += 3) {
        const phase = seeds[i];
        const speed = seeds[i + 1];
        const driftX = seeds[i + 2];
        arr[i] += Math.sin(nowSec * 0.35 + phase) * 0.08 * dt + driftX * dt;
        arr[i + 1] += speed * 0.14 * dt;
        arr[i + 2] += Math.cos(nowSec * 0.28 + phase) * 0.06 * dt;
        if (arr[i + 1] > 8.2) {
          arr[i + 1] = 1.2;
          arr[i] = (Math.random() - 0.5) * 18;
          arr[i + 2] = (Math.random() - 0.5) * 13;
        }
      }
      posAttr.needsUpdate = true;
    }

    for (let i = this.activeEffects.length - 1; i >= 0; i--) {
      const fx = this.activeEffects[i];
      fx.elapsed += dt;
      const t = Math.min(1, fx.elapsed / fx.duration);

      for (const r of fx.rings) {
        const localEl = fx.elapsed - r.delay;
        if (localEl <= 0) {
          r.mat.opacity = 0;
        } else {
          const rt = Math.min(1, localEl / (fx.isCrit ? 1.15 : 0.9));
          const ease = 1 - Math.pow(1 - rt, 2.2);
          const sc = 0.8 + ease * r.maxScale;
          r.mesh.scale.set(sc, sc, 1);
          r.mat.opacity = Math.pow(1 - rt, 1.8) * (fx.isCrit ? 0.52 : 0.62);
        }
      }

      const posAttr = fx.pGeom.attributes.position;
      const arr = posAttr.array;
      const vel = fx.velocities;
      const grav = fx.isCrit ? -2.2 : -10.5;
      const drag = fx.isCrit ? 0.972 : 0.952;
      const ox = fx.origin.x;
      const oz = fx.origin.z;

      for (let p = 0; p < vel.length; p += 3) {
        if (fx.isCrit) {
          const rx = arr[p] - ox;
          const rz = arr[p + 2] - oz;
          vel[p] += -rz * 1.6 * dt;
          vel[p + 2] += rx * 1.6 * dt;
        }
        vel[p] *= drag;
        vel[p + 1] += grav * dt;
        vel[p + 2] *= drag;
        arr[p] += vel[p] * dt;
        arr[p + 1] = Math.max(0.06, arr[p + 1] + vel[p + 1] * dt);
        arr[p + 2] += vel[p + 2] * dt;
      }
      posAttr.needsUpdate = true;
      fx.pMat.opacity = Math.max(0, 1 - Math.pow(t, 1.45));

      if (t >= 1) {
        for (const r of fx.rings) {
          this.scene.remove(r.mesh);
          r.geom.dispose();
          r.mat.dispose();
        }
        this.scene.remove(fx.points);
        fx.pGeom.dispose();
        fx.pMat.dispose();
        if (fx.flash) {
          this.scene.remove(fx.flash);
        }
        this.activeEffects.splice(i, 1);
      }
    }

    if (this.cameraShake) {
      const sh = this.cameraShake;
      sh.elapsed += dt;
      const t = sh.elapsed / sh.duration;
      if (t >= 1) {
        this.camera.position.copy(this._baseCamPos);
        this.camera.lookAt(this._baseLookAt);
        this.cameraShake = null;
      } else {
        const amp = sh.intensity * (1 - t) * (1 - t);
        this.camera.position.set(
          this._baseCamPos.x + (Math.random() - 0.5) * 2 * amp,
          this._baseCamPos.y + (Math.random() - 0.5) * amp,
          this._baseCamPos.z + (Math.random() - 0.5) * 2 * amp
        );
        this.camera.lookAt(this._baseLookAt);
      }
    } else if (this._cameraPunch) {
      const cp = this._cameraPunch;
      cp.elapsed += dt;
      const t = cp.elapsed / cp.duration;
      if (t >= 1) {
        this.camera.position.copy(this._baseCamPos);
        this.camera.lookAt(this._baseLookAt);
        this._cameraPunch = null;
      } else {
        const punch = Math.sin(t * Math.PI) * Math.pow(1 - t, 0.8) * cp.strength;
        const dir = new THREE.Vector3().subVectors(this._baseLookAt, this._baseCamPos).normalize();
        this.camera.position.copy(this._baseCamPos).addScaledVector(dir, punch);
        this.camera.lookAt(this._baseLookAt);
      }
    }
  }

  playRoll(rollPayload, { onImpact = null, onComplete = null, instant = false } = {}) {
    this.clearDice();

    const theme = rollPayload.theme || 'obsidian';
    const dieScale = rollPayload.dieScale || 1;
    const diceList = rollPayload.dice || [];
    const frames = rollPayload.frames || [];
    if (diceList.length === 0 || frames.length === 0) {
      if (onComplete) onComplete();
      return;
    }

    for (const d of diceList) {
      const mesh = createDieMesh(d.type, theme);
      mesh.scale.setScalar(dieScale);
      this.scene.add(mesh);
      this.activeMeshes.push(mesh);
    }

    if (instant || frames.length === 1) {
      this._applyFrame(frames[frames.length - 1]);
      if (onComplete) onComplete();
      return;
    }

    this._applyFrame(frames[0]);
    this.playback = {
      frames,
      fps: rollPayload.fps || 30,
      impacts: rollPayload.impacts || [],
      nextImpactIdx: 0,
      elapsed: 0,
      duration: (frames.length - 1) / (rollPayload.fps || 30),
      onImpact,
      onComplete,
      completed: false,
    };
  }

  _applyFrame(frame) {
    const count = this.activeMeshes.length;
    for (let i = 0; i < count; i++) {
      const base = i * 7;
      const m = this.activeMeshes[i];
      m.position.set(frame[base] / 1000, frame[base + 1] / 1000, frame[base + 2] / 1000);
      m.quaternion.set(
        frame[base + 3] / 10000,
        frame[base + 4] / 10000,
        frame[base + 5] / 10000,
        frame[base + 6] / 10000
      );
      m.quaternion.normalize();
    }
  }

  _applyInterpolatedFrame(frameA, frameB, alpha) {
    const count = this.activeMeshes.length;
    for (let i = 0; i < count; i++) {
      const base = i * 7;
      const m = this.activeMeshes[i];

      this._pA.set(frameA[base] / 1000, frameA[base + 1] / 1000, frameA[base + 2] / 1000);
      this._pB.set(frameB[base] / 1000, frameB[base + 1] / 1000, frameB[base + 2] / 1000);
      m.position.lerpVectors(this._pA, this._pB, alpha);

      this._qA
        .set(
          frameA[base + 3] / 10000,
          frameA[base + 4] / 10000,
          frameA[base + 5] / 10000,
          frameA[base + 6] / 10000
        )
        .normalize();
      this._qB
        .set(
          frameB[base + 3] / 10000,
          frameB[base + 4] / 10000,
          frameB[base + 5] / 10000,
          frameB[base + 6] / 10000
        )
        .normalize();
      m.quaternion.slerpQuaternions(this._qA, this._qB, alpha);
    }
  }

  _animate(now) {
    if (this.isDisposed) return;
    requestAnimationFrame(this._animate);

    const dt = Math.min(0.05, (now - this._lastTime) / 1000);
    this._lastTime = now;
    const nowSec = now * 0.001;

    if (this.idleDice.length > 0) {
      for (const m of this.idleDice) {
        m.rotation.y += dt * 0.52;
        m.rotation.x += dt * 0.2;
        m.position.y = m.userData.baseY + Math.sin(nowSec * 1.55 + m.userData.phase) * 0.13;
      }
    }

    if (this.playback && !this.playback.completed) {
      const pb = this.playback;
      pb.elapsed += dt;
      const floatFrame = pb.elapsed * pb.fps;
      const idxA = Math.min(pb.frames.length - 1, Math.floor(floatFrame));
      const idxB = Math.min(pb.frames.length - 1, idxA + 1);
      const alpha = Math.max(0, Math.min(1, floatFrame - idxA));

      while (
        pb.nextImpactIdx < pb.impacts.length &&
        pb.impacts[pb.nextImpactIdx].f <= floatFrame
      ) {
        const imp = pb.impacts[pb.nextImpactIdx++];
        if (pb.onImpact) pb.onImpact(imp);
      }

      if (idxA >= pb.frames.length - 1) {
        this._applyFrame(pb.frames[pb.frames.length - 1]);
        pb.completed = true;
        if (pb.onComplete) pb.onComplete();
      } else {
        this._applyInterpolatedFrame(pb.frames[idxA], pb.frames[idxB], alpha);
      }
    }

    this._updateEffects(dt, nowSec);
    this.renderer.render(this.scene, this.camera);
  }
}
