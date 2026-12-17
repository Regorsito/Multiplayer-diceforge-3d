import * as THREE from '../vendor/three.module.min.js';
import { createDieMesh } from './dice-geometry.js';
import { ARENA_HALF_W, ARENA_HALF_D } from './physics.js';

function createFeltTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep luxurious casino/tabletop emerald-teal felt
  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size * 0.72);
  grad.addColorStop(0, '#16453a');
  grad.addColorStop(0.65, '#0f332b');
  grad.addColorStop(1, '#09211c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle tactile felt weave noise
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle ornate gold inlaid tabletop border ring
  ctx.strokeStyle = 'rgba(218, 179, 98, 0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, size - 48, size - 48);
  ctx.strokeStyle = 'rgba(218, 179, 98, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(34, 34, size - 68, size - 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWoodTexture() {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#3c2415';
  ctx.fillRect(0, 0, w, h);

  // Warm walnut grain bands
  for (let y = 0; y < h; y++) {
    const wave = Math.sin(y * 0.18) * 10 + Math.sin(y * 0.43) * 6;
    const tone = Math.round(wave);
    ctx.fillStyle = `rgb(${60 + tone}, ${36 + Math.round(tone * 0.65)}, ${21 + Math.round(tone * 0.4)})`;
    ctx.fillRect(0, y, w, 1);
  }
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(20, 10, 4, 0.22)' : 'rgba(130, 82, 46, 0.14)';
    const y = Math.random() * h;
    ctx.fillRect(0, y, w, 1 + Math.random() * 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createGlowParticleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
  g.addColorStop(0.7, 'rgba(255, 255, 255, 0.25)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class DiceScene {
  constructor(container) {
    this.container = container;
    this.activeMeshes = [];
    this.playback = null;
    this.idleDice = [];
    this.activeEffects = [];
    this.cameraShake = null;
    this.isPortraitCamera = false;
    this._baseCamPos = new THREE.Vector3();
    this._baseLookAt = new THREE.Vector3(0, -0.35, 0.3);
    this._particleTexture = createGlowParticleTexture();
    this.isDisposed = false;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#090d12');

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
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    this._setupLights();
    this._buildDiceTray();
    this._spawnWelcomeDice();

    // Reusable math temporaries for zero-GC playback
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

  _updateCameraForAspect(aspect) {
    const safeAspect = Math.max(0.35, aspect);
    const isPortrait = safeAspect < 0.85;
    this.isPortraitCamera = isPortrait;

    // Slightly wider FOV on portrait phones keeps the vertical tray generous and dice big & readable
    const targetFov = isPortrait ? 46 : safeAspect > 1.9 ? 42 : 40;
    if (this.camera.fov !== targetFov) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    const vFovRad = (this.camera.fov * Math.PI) / 180;
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * safeAspect);

    if (isPortrait) {
      // Rotate camera 90 deg around Y so the long tray axis (X: 12.4) runs vertically
      // and the short tray axis (Z: 8.4) fills the phone's full width cleanly
      const horizSpan = (ARENA_HALF_D + 1.05) * 2;
      const vertSpan = (ARENA_HALF_W + 1.15) * 2;

      const distForWidth = (horizSpan * 0.54) / Math.tan(hFovRad / 2);
      // Account for top bar + bottom dock (~34% combined vertical UI height)
      const distForHeight = (vertSpan * 0.72) / Math.tan(vFovRad / 2);
      const dist = Math.max(distForWidth, distForHeight, 18.5);

      // Shift lookAt slightly toward +X (screen-down) to balance space between top banner and bottom dock
      const lookOffsetX = 0.95;
      this._baseLookAt.set(lookOffsetX, -0.3, 0);
      this._baseCamPos.set(lookOffsetX + dist * 0.24, dist * 0.97, 0);
    } else {
      const traySpanX = (ARENA_HALF_W + 1.15) * 2;
      const traySpanZ = (ARENA_HALF_D + 1.15) * 2;

      const distForZ = (traySpanZ * 0.62) / Math.tan(vFovRad / 2);
      const distForX = (traySpanX * 0.58) / Math.tan(hFovRad / 2);
      const dist = Math.max(distForZ, distForX, 14.5);

      // Slight downward lookAt offset so tray sits cleanly between top bar and bottom dock
      const lookOffsetZ = safeAspect < 1.25 ? 0.55 : 0.45;
      this._baseLookAt.set(0, -0.35, lookOffsetZ);
      this._baseCamPos.set(0, dist * 0.96, lookOffsetZ + dist * 0.4);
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
    const hemi = new THREE.HemisphereLight(0xfff6e5, 0x132422, 0.85);
    this.scene.add(hemi);

    // Primary overhead warm tabletop lamp with crisp soft shadows
    const mainLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    mainLight.position.set(4.5, 19, 6.5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 4;
    mainLight.shadow.camera.far = 36;
    const sBound = 9.5;
    mainLight.shadow.camera.left = -sBound;
    mainLight.shadow.camera.right = sBound;
    mainLight.shadow.camera.top = sBound;
    mainLight.shadow.camera.bottom = -sBound;
    mainLight.shadow.bias = -0.0005;
    this.scene.add(mainLight);

    // Cool rim light from opposite corner so dark obsidian/sapphire facets gleam
    const rimLight = new THREE.DirectionalLight(0x9bc5ff, 0.65);
    rimLight.position.set(-10, 9, -8);
    this.scene.add(rimLight);

    // Subtle warm bounce glow near tray center
    const centerGlow = new THREE.PointLight(0xffdca0, 0.45, 22);
    centerGlow.position.set(0, 7, 0);
    this.scene.add(centerGlow);
  }

  _buildDiceTray() {
    const innerW = ARENA_HALF_W * 2;
    const innerD = ARENA_HALF_D * 2;
    const railThick = 0.72;
    const railHeight = 1.45;

    // Surrounding dark tabletop surface
    const outerTable = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({
        color: '#0b1016',
        roughness: 0.92,
        metalness: 0.05,
      })
    );
    outerTable.rotation.x = -Math.PI / 2;
    outerTable.position.y = -0.04;
    outerTable.receiveShadow = true;
    this.scene.add(outerTable);

    // Felt arena floor (y = 0)
    const feltMat = new THREE.MeshStandardMaterial({
      map: createFeltTexture(),
      roughness: 0.92,
      metalness: 0.02,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerD), feltMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Walnut wood frame rails
    const woodMat = new THREE.MeshStandardMaterial({
      map: createWoodTexture(),
      roughness: 0.45,
      metalness: 0.08,
    });

    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(innerW + railThick * 2, railHeight, railThick),
      woodMat
    );
    topRail.position.set(0, railHeight / 2 - 0.05, -(ARENA_HALF_D + railThick / 2));
    topRail.castShadow = true;
    topRail.receiveShadow = true;
    this.scene.add(topRail);

    const botRail = topRail.clone();
    botRail.position.z = ARENA_HALF_D + railThick / 2;
    this.scene.add(botRail);

    const leftRail = new THREE.Mesh(
      new THREE.BoxGeometry(railThick, railHeight, innerD),
      woodMat
    );
    leftRail.position.set(-(ARENA_HALF_W + railThick / 2), railHeight / 2 - 0.05, 0);
    leftRail.castShadow = true;
    leftRail.receiveShadow = true;
    this.scene.add(leftRail);

    const rightRail = leftRail.clone();
    rightRail.position.x = ARENA_HALF_W + railThick / 2;
    this.scene.add(rightRail);

    // Polished brass corner caps
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#cfa34e',
      roughness: 0.28,
      metalness: 0.82,
    });
    const capSize = railThick + 0.08;
    const cornerPositions = [
      [-(ARENA_HALF_W + railThick / 2), -(ARENA_HALF_D + railThick / 2)],
      [ARENA_HALF_W + railThick / 2, -(ARENA_HALF_D + railThick / 2)],
      [-(ARENA_HALF_W + railThick / 2), ARENA_HALF_D + railThick / 2],
      [ARENA_HALF_W + railThick / 2, ARENA_HALF_D + railThick / 2],
    ];
    for (const [cx, cz] of cornerPositions) {
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(capSize, railHeight + 0.06, capSize),
        brassMat
      );
      cap.position.set(cx, railHeight / 2 - 0.04, cz);
      cap.castShadow = true;
      cap.receiveShadow = true;
      this.scene.add(cap);
    }
  }

  _spawnWelcomeDice() {
    // Showcase a gently floating/resting polyhedral set until the first roll
    const showcase = [
      { type: 'd20', theme: 'obsidian', x: 0, y: 1.3, z: 0, rot: [0.4, 0.3, 0.1] },
      { type: 'd12', theme: 'ruby', x: -2.9, y: 1.25, z: -0.6, rot: [0.2, 0.8, 0.4] },
      { type: 'd8', theme: 'sapphire', x: 2.9, y: 1.25, z: -0.5, rot: [0.5, -0.4, 0.2] },
      { type: 'd6', theme: 'emerald', x: -1.7, y: 1.15, z: 1.6, rot: [0.3, 0.5, -0.2] },
      { type: 'd4', theme: 'amethyst', x: 1.8, y: 1.15, z: 1.5, rot: [-0.2, 0.6, 0.3] },
    ];
    for (const item of showcase) {
      const mesh = createDieMesh(item.type, item.theme);
      mesh.position.set(item.x, item.y, item.z);
      mesh.rotation.set(item.rot[0], item.rot[1], item.rot[2]);
      mesh.userData.baseY = item.y;
      mesh.userData.phase = Math.random() * Math.PI * 2;
      this.scene.add(mesh);
      this.idleDice.push(mesh);
    }
  }

  clearDice() {
    for (const m of this.idleDice) this.scene.remove(m);
    this.idleDice = [];
    for (const m of this.activeMeshes) this.scene.remove(m);
    this.activeMeshes = [];
    this.playback = null;
  }

  /**
   * Spawn dramatic 3D particle bursts, expanding felt shockwave rings, dynamic light flash,
   * and (on fumble) subtle camera shake at the exact settled 3D positions of Nat 20 / Nat 1 d20s.
   */
  triggerSpecialEffect(kind, dieIndices = []) {
    const isCrit = kind === 'crit';
    const targets = [];
    for (const idx of dieIndices) {
      const m = this.activeMeshes[idx];
      if (m) targets.push(m.position.clone());
    }
    if (targets.length === 0) {
      targets.push(new THREE.Vector3(0, 0.9, 0));
    }

    for (const origin of targets) {
      // 1. Expanding luminous shockwave ring across the felt
      const ringGeom = new THREE.RingGeometry(0.45, 0.72, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isCrit ? 0xffdf6b : 0xff3347,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(origin.x, 0.05, origin.z);
      this.scene.add(ring);

      // 2. 3D glowing ember/sparkle burst erupting from the die
      const count = isCrit ? 64 : 48;
      const positions = new Float32Array(count * 3);
      const velocities = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = isCrit ? 2.2 + Math.random() * 4.4 : 1.6 + Math.random() * 3.4;
        const vy = isCrit ? 3.8 + Math.random() * 5.2 : 1.4 + Math.random() * 2.8;
        positions[i * 3] = origin.x + (Math.random() - 0.5) * 0.4;
        positions[i * 3 + 1] = Math.max(0.4, origin.y + 0.25);
        positions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.4;
        velocities[i * 3] = Math.cos(angle) * speed;
        velocities[i * 3 + 1] = vy;
        velocities[i * 3 + 2] = Math.sin(angle) * speed;
      }

      const pGeom = new THREE.BufferGeometry();
      pGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pMat = new THREE.PointsMaterial({
        color: isCrit ? 0xffe484 : 0xff3b4d,
        size: isCrit ? 0.52 : 0.46,
        map: this._particleTexture,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const points = new THREE.Points(pGeom, pMat);
      this.scene.add(points);

      // 3. Dynamic colored light flash illuminating the die & surrounding felt
      const flash = new THREE.PointLight(isCrit ? 0xffd966 : 0xff263b, isCrit ? 7.5 : 6.5, 11);
      flash.position.set(origin.x, origin.y + 2.2, origin.z);
      this.scene.add(flash);

      this.activeEffects.push({
        isCrit,
        elapsed: 0,
        duration: isCrit ? 1.55 : 1.25,
        ring,
        ringGeom,
        ringMat,
        points,
        pGeom,
        pMat,
        velocities,
        flash,
        flashPeak: isCrit ? 7.5 : 6.5,
      });
    }

    // Dramatic camera shake on Nat 1
    if (!isCrit) {
      this.cameraShake = {
        elapsed: 0,
        duration: 0.42,
        intensity: 0.32,
      };
    }
  }

  _updateEffects(dt) {
    // Update active 3D particle bursts, rings, and lights
    for (let i = this.activeEffects.length - 1; i >= 0; i--) {
      const fx = this.activeEffects[i];
      fx.elapsed += dt;
      const t = Math.min(1, fx.elapsed / fx.duration);

      // Shockwave ring expands swiftly and fades out
      const ringT = Math.min(1, fx.elapsed / 0.85);
      const ringScale = 1 + ringT * (fx.isCrit ? 5.8 : 4.6);
      fx.ring.scale.set(ringScale, ringScale, 1);
      fx.ringMat.opacity = (1 - ringT) * (1 - ringT) * 0.9;

      // Particles arc with gravity and sparkle/fade out
      const posAttr = fx.pGeom.attributes.position;
      const arr = posAttr.array;
      const vel = fx.velocities;
      const grav = fx.isCrit ? -7.2 : -9.8;
      const drag = fx.isCrit ? 0.97 : 0.95;
      for (let p = 0; p < vel.length; p += 3) {
        vel[p] *= drag;
        vel[p + 1] += grav * dt;
        vel[p + 2] *= drag;
        arr[p] += vel[p] * dt;
        arr[p + 1] = Math.max(0.06, arr[p + 1] + vel[p + 1] * dt);
        arr[p + 2] += vel[p + 2] * dt;
      }
      posAttr.needsUpdate = true;
      fx.pMat.opacity = Math.max(0, 1 - Math.pow(t, 1.4));

      // Light flash blooms and decays smoothly
      const flashT = Math.min(1, fx.elapsed / 0.9);
      fx.flash.intensity = fx.flashPeak * Math.pow(1 - flashT, 2);

      if (t >= 1) {
        this.scene.remove(fx.ring);
        this.scene.remove(fx.points);
        this.scene.remove(fx.flash);
        fx.ringGeom.dispose();
        fx.ringMat.dispose();
        fx.pGeom.dispose();
        fx.pMat.dispose();
        this.activeEffects.splice(i, 1);
      }
    }

    // Update damped camera shake (Nat 1)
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
    }
  }

  /**
   * Play back a simulated roll (local or received from another device over the internet).
   * If instant=true, jumps straight to the final resting frame (used when syncing history on join).
   */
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

    // Gentle levitating rotation for welcome showcase dice
    if (this.idleDice.length > 0) {
      const t = now * 0.001;
      for (const m of this.idleDice) {
        m.rotation.y += dt * 0.55;
        m.rotation.x += dt * 0.22;
        m.position.y = m.userData.baseY + Math.sin(t * 1.6 + m.userData.phase) * 0.14;
      }
    }

    // Keyframe playback
    if (this.playback && !this.playback.completed) {
      const pb = this.playback;
      pb.elapsed += dt;
      const floatFrame = pb.elapsed * pb.fps;
      const idxA = Math.min(pb.frames.length - 1, Math.floor(floatFrame));
      const idxB = Math.min(pb.frames.length - 1, idxA + 1);
      const alpha = Math.max(0, Math.min(1, floatFrame - idxA));

      // Trigger impact audio cues synced to exact collision frames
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

    this._updateEffects(dt);
    this.renderer.render(this.scene, this.camera);
  }
}
