import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';

function createMiniStage(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const width = canvas.clientWidth || 340;
  const height = canvas.clientHeight || 260;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
  camera.position.set(0, 0.2, 5.2);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x1a1a1a, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
  keyLight.position.set(4, 5, 5);
  scene.add(keyLight);

  const rimOrange = new THREE.PointLight(0xff4d00, 24, 18);
  rimOrange.position.set(-3.5, 2, 3.2);
  scene.add(rimOrange);

  const rimWarm = new THREE.PointLight(0xffb366, 16, 18);
  rimWarm.position.set(3.5, -2, 3);
  scene.add(rimWarm);

  const resize = () => {
    const w = canvas.clientWidth || 340;
    const h = canvas.clientHeight || 260;
    if (w > 0 && h > 0) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
  };
  window.addEventListener('resize', resize);

  return { canvas, renderer, scene, camera };
}

function makeScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0d0d0d';
  ctx.fillRect(0, 0, 512, 1024);

  ctx.fillStyle = '#ff4d00';
  ctx.fillRect(0, 355, 512, 235);

  // Dynamic Island
  ctx.fillStyle = '#040404';
  ctx.beginPath();
  ctx.roundRect(176, 36, 160, 42, 21);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('3º LUGAR', 256, 465);

  ctx.fillStyle = '#0d0d0d';
  ctx.font = '700 32px sans-serif';
  ctx.fillText('1 iPhone Novo', 256, 535);

  ctx.fillStyle = '#f7f4ef';
  ctx.font = '700 28px sans-serif';
  ctx.fillText('@drpablomelo', 256, 860);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initPrizeScenes() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stages = [];

  // ==========================================
  // 1º LUGAR: R$ 10.000 — MEDALHÃO LARANJA & OURO
  // ==========================================
  const s1 = createMiniStage('prize-canvas-1');
  if (s1) {
    const group = new THREE.Group();
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: 0xff4d00,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 1.0,
      emissive: 0x3b1000,
      emissiveIntensity: 0.4,
    });

    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.24, 48), metalMat);
    medallion.rotation.x = Math.PI / 2;
    group.add(medallion);

    const innerCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.6, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.95,
        roughness: 0.1,
      })
    );
    group.add(innerCore);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.74, 0.045, 16, 72),
      new THREE.MeshStandardMaterial({
        color: 0xff9a44,
        metalness: 0.92,
        roughness: 0.15,
      })
    );
    group.add(halo);

    s1.scene.add(group);
    stages.push({
      ...s1,
      update: (t) => {
        group.rotation.y = t * 0.72;
        group.position.y = Math.sin(t * 1.8) * 0.1;
        halo.rotation.x = t * 0.9;
        innerCore.rotation.z = -t * 1.1;
      },
    });
  }

  // ==========================================
  // 2º LUGAR: R$ 5.000 — PRISMA PRATA & LARANJA
  // ==========================================
  const s2 = createMiniStage('prize-canvas-2');
  if (s2) {
    const group = new THREE.Group();
    const silverMat = new THREE.MeshPhysicalMaterial({
      color: 0xebe8e2,
      metalness: 0.94,
      roughness: 0.14,
      clearcoat: 1.0,
      flatShading: true,
    });

    const prism = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 0), silverMat);
    group.add(prism);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.04, 16, 72),
      new THREE.MeshStandardMaterial({
        color: 0xff4d00,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    ring.rotation.x = Math.PI / 3;
    group.add(ring);

    s2.scene.add(group);
    stages.push({
      ...s2,
      update: (t) => {
        prism.rotation.x = t * 0.45;
        prism.rotation.y = t * 0.85;
        ring.rotation.z = -t * 0.75;
        group.position.y = Math.sin(t * 1.8 + 1) * 0.1;
      },
    });
  }

  // ==========================================
  // 3º LUGAR: 1 iPHONE 360° INTERATIVO + PLAY/PAUSE
  // ==========================================
  const s3 = createMiniStage('prize-canvas-3');
  if (s3) {
    s3.camera.position.set(0, 0.1, 4.9);
    const phone = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 3.02, 0.18),
      new THREE.MeshPhysicalMaterial({
        color: 0x3b3d42,
        metalness: 0.94,
        roughness: 0.22,
        clearcoat: 0.8,
      })
    );
    phone.add(body);

    const frameEdge = new THREE.Mesh(
      new THREE.BoxGeometry(1.54, 3.06, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0xd8cfc4,
        metalness: 0.95,
        roughness: 0.18,
      })
    );
    phone.add(frameEdge);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 2.9),
      new THREE.MeshStandardMaterial({
        map: makeScreenTexture(),
        roughness: 0.12,
        metalness: 0.1,
      })
    );
    screen.position.z = 0.095;
    phone.add(screen);

    const backGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 2.92),
      new THREE.MeshPhysicalMaterial({
        color: 0x242529,
        metalness: 0.5,
        roughness: 0.32,
        clearcoat: 0.9,
      })
    );
    backGlass.rotation.y = Math.PI;
    backGlass.position.z = -0.095;
    phone.add(backGlass);

    const camBump = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.72, 0.08),
      new THREE.MeshPhysicalMaterial({
        color: 0x18191c,
        metalness: 0.75,
        roughness: 0.18,
        clearcoat: 1.0,
      })
    );
    camBump.position.set(0.32, 0.96, -0.12);
    phone.add(camBump);

    const lensRingMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc4, metalness: 0.98, roughness: 0.12 });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x090a0d, metalness: 0.3, roughness: 0.05, clearcoat: 1.0 });

    [
      [0.46, 1.13],
      [0.46, 0.79],
      [0.16, 0.96],
    ].forEach(([lx, ly]) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 28), lensRingMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(lx, ly, -0.16);
      phone.add(ring);

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.1, 24), lensGlassMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(lx, ly, -0.165);
      phone.add(glass);
    });

    const flash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff3d1 })
    );
    flash.rotation.x = Math.PI / 2;
    flash.position.set(0.16, 1.18, -0.155);
    phone.add(flash);

    s3.scene.add(phone);

    let isDragging = false;
    let autoSpin = true;
    let lastX = 0;
    let userRotY = 0;

    const spinBtn = document.getElementById('toggle-360-spin');
    if (spinBtn) {
      spinBtn.addEventListener('click', () => {
        autoSpin = !autoSpin;
        spinBtn.setAttribute('aria-pressed', String(autoSpin));
        spinBtn.textContent = autoSpin ? 'Pausar rotação' : 'Girar 360°';
      });
    }

    s3.canvas.style.cursor = 'grab';
    s3.canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      lastX = e.clientX;
      s3.canvas.style.cursor = 'grabbing';
      s3.canvas.setPointerCapture(e.pointerId);
    });
    s3.canvas.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      userRotY += dx * 0.015;
    });
    const endDrag = () => {
      isDragging = false;
      s3.canvas.style.cursor = 'grab';
    };
    s3.canvas.addEventListener('pointerup', endDrag);
    s3.canvas.addEventListener('pointercancel', endDrag);

    stages.push({
      ...s3,
      update: (t) => {
        if (!isDragging && autoSpin) userRotY += 0.013;
        phone.rotation.y = userRotY;
        phone.rotation.x = 0.08 + Math.sin(t * 1.4) * 0.05;
        phone.position.y = Math.sin(t * 1.6) * 0.08;
      },
    });
  }

  const clock = new THREE.Clock();
  function loop() {
    const t = clock.getElapsedTime();
    stages.forEach((st) => {
      if (!reduced) st.update(t);
      st.renderer.render(st.scene, st.camera);
    });
    requestAnimationFrame(loop);
  }
  loop();
}
