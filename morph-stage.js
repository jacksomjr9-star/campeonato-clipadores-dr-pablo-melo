import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';

function makePhoneScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, 512, 1024);

  ctx.fillStyle = '#ff4d00';
  ctx.fillRect(0, 340, 512, 240);

  ctx.fillStyle = '#040404';
  ctx.beginPath();
  ctx.roundRect(176, 36, 160, 42, 21);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 58px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('3º LUGAR', 256, 455);

  ctx.fillStyle = '#0a0a0a';
  ctx.font = '700 32px sans-serif';
  ctx.fillText('1 iPhone Novo', 256, 525);

  ctx.fillStyle = '#fafafa';
  ctx.font = '600 28px sans-serif';
  ctx.fillText('@drpablomelo', 256, 860);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initMorphStage() {
  const canvas = document.getElementById('morph-canvas');
  if (!canvas) return { setProgress: () => {} };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { setProgress: () => {} };
  }

  const getSize = () => ({
    w: canvas.clientWidth || 480,
    h: canvas.clientHeight || 480,
  });

  const { w, h } = getSize();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 60);
  camera.position.set(0, 0.15, 6.0);

  // Studio PBR Lighting
  scene.add(new THREE.HemisphereLight(0xffffff, 0x161618, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(5, 6, 6);
  scene.add(key);

  const rimOrange = new THREE.PointLight(0xff4d00, 28, 22);
  rimOrange.position.set(-4, 2, 4);
  scene.add(rimOrange);

  const rimWhite = new THREE.PointLight(0xffffff, 18, 20);
  rimWhite.position.set(4, -3, 3.5);
  scene.add(rimWhite);

  // ==========================================
  // 1. REAL VERTEX-MORPHING SCULPTURE (STEPS 0, 1, 3)
  // Morphs smoothly from Sculpted Gold-Orange Sphere -> Spiked Faceted Trophy -> Orbital Crest
  // ==========================================
  const morphGroup = new THREE.Group();
  const baseGeo = new THREE.IcosahedronGeometry(1.55, 4);
  const posAttr = baseGeo.attributes.position;
  const count = posAttr.count;

  const targetSpiked = new Float32Array(count * 3);
  const targetCrest = new Float32Array(count * 3);
  const v = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(posAttr, i);
    const n = v.clone().normalize();

    // Target 1: Geometric Championship Crystal (faceted wave displacement)
    const wave1 = 1 + 0.24 * Math.sin(n.x * 6) * Math.cos(n.y * 6);
    targetSpiked[i * 3] = v.x * wave1;
    targetSpiked[i * 3 + 1] = v.y * wave1;
    targetSpiked[i * 3 + 2] = v.z * wave1;

    // Target 2: Flattened Metallic Emblem Disc (Top 10 Contract Crest)
    targetCrest[i * 3] = v.x * 1.18;
    targetCrest[i * 3 + 1] = v.y * 1.18;
    targetCrest[i * 3 + 2] = v.z * 0.28;
  }

  baseGeo.morphAttributes.position = [
    new THREE.BufferAttribute(targetSpiked, 3),
    new THREE.BufferAttribute(targetCrest, 3),
  ];

  const morphMat = new THREE.MeshPhysicalMaterial({
    color: 0xff4d00,
    metalness: 0.9,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const morphMesh = new THREE.Mesh(baseGeo, morphMat);
  morphGroup.add(morphMesh);

  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.035, 16, 96),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.95,
      roughness: 0.14,
    })
  );
  morphGroup.add(haloRing);
  scene.add(morphGroup);

  // ==========================================
  // 2. INTERACTIVE 360° iPHONE (STEP 2)
  // ==========================================
  const phoneGroup = new THREE.Group();
  phoneGroup.scale.setScalar(0.001);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 3.12, 0.18),
    new THREE.MeshPhysicalMaterial({ color: 0x3b3d42, metalness: 0.94, roughness: 0.2, clearcoat: 0.8 })
  );
  phoneGroup.add(body);

  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 3.16, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd8cfc4, metalness: 0.96, roughness: 0.16 })
  );
  phoneGroup.add(edge);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 3.0),
    new THREE.MeshStandardMaterial({ map: makePhoneScreenTexture(), roughness: 0.12, metalness: 0.1 })
  );
  screen.position.z = 0.095;
  phoneGroup.add(screen);

  const backGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 3.02),
    new THREE.MeshPhysicalMaterial({ color: 0x202126, metalness: 0.55, roughness: 0.3, clearcoat: 0.9 })
  );
  backGlass.rotation.y = Math.PI;
  backGlass.position.z = -0.095;
  phoneGroup.add(backGlass);

  const camBump = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.74, 0.08),
    new THREE.MeshPhysicalMaterial({ color: 0x15161a, metalness: 0.78, roughness: 0.18, clearcoat: 1.0 })
  );
  camBump.position.set(0.33, 1.0, -0.12);
  phoneGroup.add(camBump);

  const ringMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc4, metalness: 0.98, roughness: 0.12 });
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x090a0d, metalness: 0.3, roughness: 0.05, clearcoat: 1.0 });

  [
    [0.47, 1.18],
    [0.47, 0.82],
    [0.17, 1.0],
  ].forEach(([lx, ly]) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 28), ringMat);
    r.rotation.x = Math.PI / 2;
    r.position.set(lx, ly, -0.16);
    phoneGroup.add(r);

    const g = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 24), lensMat);
    g.rotation.x = Math.PI / 2;
    g.position.set(lx, ly, -0.165);
    phoneGroup.add(g);
  });

  scene.add(phoneGroup);

  // Interactive drag 360°
  let isDragging = false;
  let lastX = 0;
  let dragRotY = 0;

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastX = e.clientX;
    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    dragRotY += dx * 0.014;
  });
  const endDrag = () => {
    isDragging = false;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('resize', () => {
    const s = getSize();
    if (s.w > 0 && s.h > 0) {
      camera.aspect = s.w / s.h;
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h, false);
    }
  });

  let targetProgress = 0;
  let currentProgress = 0;
  const colGoldOrange = new THREE.Color(0xff4d00);
  const colSilver = new THREE.Color(0xe5e5ea);
  const colCrest = new THREE.Color(0xff6b2b);

  function setProgress(p) {
    targetProgress = Math.min(1, Math.max(0, p));
  }

  const clock = new THREE.Clock();

  function animate() {
    const t = clock.getElapsedTime();
    currentProgress += (targetProgress - currentProgress) * 0.08;

    // Step mapping across 0..1:
    // 0.00 - 0.33: Step 0 (R$ 10k) -> Orange-gold smooth sphere
    // 0.33 - 0.66: Step 1 (R$ 5k)  -> Morph to Silver Faceted Crystal
    // 0.66 - 0.88: Step 2 (iPhone) -> Cross-morph to 360° Titanium iPhone
    // 0.88 - 1.00: Step 3 (Top 10) -> Morph to Flattened Metallic Emblem Crest
    const s = currentProgress * 3; // 0..3

    // Morph weights
    const spikeWeight = s < 1 ? s : s < 2 ? Math.max(0, 2 - s) : 0;
    const crestWeight = s > 2 ? Math.min(1, s - 2) : 0;
    morphMesh.morphTargetInfluences[0] = spikeWeight;
    morphMesh.morphTargetInfluences[1] = crestWeight;

    // Color morph
    if (s < 1) {
      morphMat.color.lerpColors(colGoldOrange, colSilver, s);
    } else if (s < 2) {
      morphMat.color.lerpColors(colSilver, colGoldOrange, s - 1);
    } else {
      morphMat.color.lerpColors(colGoldOrange, colCrest, s - 2);
    }

    // Phone visibility peaks cleanly around step 2 (s ~ 2.0)
    const phoneFocus = Math.max(0, 1 - Math.abs(s - 2) * 1.45);
    const morphScale = Math.max(0.001, 1 - phoneFocus);
    const phoneScale = Math.max(0.001, phoneFocus);

    morphGroup.scale.setScalar(morphScale);
    phoneGroup.scale.setScalar(phoneScale);

    if (!reduced) {
      if (!isDragging) dragRotY += 0.01;
      morphGroup.rotation.y = dragRotY + currentProgress * Math.PI * 3;
      morphGroup.rotation.x = Math.sin(t * 0.7) * 0.25 + currentProgress * 1.2;
      haloRing.rotation.x = t * 0.6 + currentProgress * 4;
      haloRing.rotation.y = t * 0.35;

      phoneGroup.rotation.y = dragRotY + t * 0.3;
      phoneGroup.rotation.x = 0.08 + Math.sin(t * 1.3) * 0.06;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();

  return { setProgress };
}
