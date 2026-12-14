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

  const width = canvas.clientWidth || 320;
  const height = canvas.clientHeight || 220;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
  camera.position.set(0, 0.25, 5.4);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x111525, 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4, 5, 5);
  scene.add(keyLight);

  const rimGold = new THREE.PointLight(0xffd043, 18, 18);
  rimGold.position.set(-3.5, 2, 3);
  scene.add(rimGold);

  const rimCyan = new THREE.PointLight(0x00f0ff, 18, 18);
  rimCyan.position.set(3.5, -2, 3);
  scene.add(rimCyan);

  const resize = () => {
    const w = canvas.clientWidth || 320;
    const h = canvas.clientHeight || 220;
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

  const grad = ctx.createLinearGradient(0, 0, 512, 1024);
  grad.addColorStop(0, '#070b18');
  grad.addColorStop(0.5, '#0f1b38');
  grad.addColorStop(1, '#1a0c24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Glowing neon rings on OLED screen
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 480, 150, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ffd043';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 480, 118, 0, Math.PI * 2);
  ctx.stroke();

  // Dynamic Island
  ctx.fillStyle = '#020306';
  ctx.beginPath();
  ctx.roundRect(176, 36, 160, 42, 21);
  ctx.fill();

  ctx.fillStyle = '#ffd043';
  ctx.font = '900 42px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('3º LUGAR', 256, 472);

  ctx.fillStyle = '#00f0ff';
  ctx.font = '700 26px Orbitron, sans-serif';
  ctx.fillText('@DRPABLOMELO', 256, 520);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('ARENA SEASON 01', 256, 860);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initPrizeScenes() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stages = [];

  // ==========================================
  // PRIZE 01: R$ 10.000 — GOLDEN MEDALLION & RINGS
  // ==========================================
  const s1 = createMiniStage('prize-canvas-1');
  if (s1) {
    const group = new THREE.Group();
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xffc837,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 1.0,
      emissive: 0x4a2e00,
      emissiveIntensity: 0.45,
    });

    const coin = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.24, 48), goldMat);
    coin.rotation.x = Math.PI / 2;
    group.add(coin);

    const innerDiamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0x00f0ff,
        metalness: 0.2,
        roughness: 0.08,
        emissive: 0x00c8ff,
        emissiveIntensity: 0.7,
      })
    );
    group.add(innerDiamond);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.045, 16, 72),
      new THREE.MeshStandardMaterial({
        color: 0xffd043,
        metalness: 0.95,
        roughness: 0.12,
        emissive: 0xff9900,
        emissiveIntensity: 0.65,
      })
    );
    group.add(halo);

    // Orbiting gold sparks
    const spGeo = new THREE.BufferGeometry();
    const spPos = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 1.1;
      spPos[i * 3] = Math.cos(a) * r;
      spPos[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
      spPos[i * 3 + 2] = Math.sin(a) * r;
    }
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const sparks = new THREE.Points(
      spGeo,
      new THREE.PointsMaterial({ color: 0xffd043, size: 0.075, transparent: true, opacity: 0.9 })
    );
    group.add(sparks);

    s1.scene.add(group);
    stages.push({
      ...s1,
      update: (t) => {
        group.rotation.y = t * 0.85;
        group.position.y = Math.sin(t * 2) * 0.14;
        halo.rotation.x = t * 1.1;
        innerDiamond.rotation.z = -t * 1.4;
      },
    });
  }

  // ==========================================
  // PRIZE 02: R$ 5.000 — PLATINUM CYBER PRISM
  // ==========================================
  const s2 = createMiniStage('prize-canvas-2');
  if (s2) {
    const group = new THREE.Group();
    const platMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe6f7,
      metalness: 0.96,
      roughness: 0.12,
      clearcoat: 1.0,
      flatShading: true,
    });

    const prism = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 0), platMat);
    group.add(prism);

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.04, 16, 72),
      new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        metalness: 0.9,
        roughness: 0.18,
        emissive: 0x00d0ff,
        emissiveIntensity: 0.85,
      })
    );
    ringA.rotation.x = Math.PI / 3;
    group.add(ringA);

    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.88, 0.025, 12, 72),
      new THREE.MeshStandardMaterial({
        color: 0xff2e93,
        emissive: 0xff2e93,
        emissiveIntensity: 0.7,
      })
    );
    ringB.rotation.y = Math.PI / 2.2;
    group.add(ringB);

    s2.scene.add(group);
    stages.push({
      ...s2,
      update: (t) => {
        prism.rotation.x = t * 0.5;
        prism.rotation.y = t * 0.95;
        ringA.rotation.z = -t * 0.9;
        ringB.rotation.x = t * 0.7;
        group.position.y = Math.sin(t * 2 + 1) * 0.14;
      },
    });
  }

  // ==========================================
  // PRIZE 03: 1 iPHONE EM 360° INTERATIVO (THREE.JS)
  // ==========================================
  const s3 = createMiniStage('prize-canvas-3');
  if (s3) {
    s3.camera.position.set(0, 0.1, 5.1);
    const phone = new THREE.Group();

    // Titanium body
    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0x454a54,
      metalness: 0.94,
      roughness: 0.22,
      clearcoat: 0.8,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.52, 3.05, 0.18), titaniumMat);
    phone.add(body);

    // Metallic bezel frame edges
    const frameEdge = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 3.09, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0xd4c29e,
        metalness: 0.95,
        roughness: 0.18,
      })
    );
    phone.add(frameEdge);

    // Front OLED display with custom CanvasTexture
    const screenMat = new THREE.MeshStandardMaterial({
      map: makeScreenTexture(),
      roughness: 0.12,
      metalness: 0.15,
      emissive: 0x10203a,
      emissiveIntensity: 0.35,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.94), screenMat);
    screen.position.z = 0.095;
    phone.add(screen);

    // Matte Titanium Back Glass
    const backGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 2.96),
      new THREE.MeshPhysicalMaterial({
        color: 0x222630,
        metalness: 0.55,
        roughness: 0.35,
        clearcoat: 0.9,
      })
    );
    backGlass.rotation.y = Math.PI;
    backGlass.position.z = -0.095;
    phone.add(backGlass);

    // Pro Camera Plateau (back top-left)
    const camBump = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.72, 0.08),
      new THREE.MeshPhysicalMaterial({
        color: 0x191d26,
        metalness: 0.75,
        roughness: 0.18,
        clearcoat: 1.0,
      })
    );
    camBump.position.set(0.32, 0.98, -0.12);
    phone.add(camBump);

    // Triple Pro Lenses
    const lensRingMat = new THREE.MeshStandardMaterial({
      color: 0xd9c7a3,
      metalness: 0.98,
      roughness: 0.12,
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x050914,
      metalness: 0.3,
      roughness: 0.05,
      clearcoat: 1.0,
      emissive: 0x003355,
      emissiveIntensity: 0.5,
    });

    const lensOffsets = [
      [0.46, 1.15],
      [0.46, 0.81],
      [0.16, 0.98],
    ];
    lensOffsets.forEach(([lx, ly]) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 28), lensRingMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(lx, ly, -0.16);
      phone.add(ring);

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.1, 24), lensGlassMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(lx, ly, -0.165);
      phone.add(glass);
    });

    // Flash + LiDAR on camera plateau
    const flash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
    );
    flash.rotation.x = Math.PI / 2;
    flash.position.set(0.16, 1.2, -0.155);
    phone.add(flash);

    const lidar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16),
      new THREE.MeshBasicMaterial({ color: 0x0a0d14 })
    );
    lidar.rotation.x = Math.PI / 2;
    lidar.position.set(0.16, 0.76, -0.155);
    phone.add(lidar);

    // Side metallic buttons
    const btnMat = new THREE.MeshStandardMaterial({ color: 0xd4c29e, metalness: 0.95, roughness: 0.15 });
    const powerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.06), btnMat);
    powerBtn.position.set(0.79, 0.35, 0);
    phone.add(powerBtn);

    const volUp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.06), btnMat);
    volUp.position.set(-0.79, 0.55, 0);
    phone.add(volUp);

    const volDown = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.06), btnMat);
    volDown.position.set(-0.79, 0.18, 0);
    phone.add(volDown);

    // Subtle glowing orbit ring around the 360 iPhone
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.95, 0.022, 12, 80),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.4 })
    );
    orbitRing.rotation.x = Math.PI / 2.2;
    s3.scene.add(orbitRing);
    s3.scene.add(phone);

    // Interactive 360 drag rotation!
    let isDragging = false;
    let lastX = 0;
    let userRotY = 0;
    let userTiltX = 0.08;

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
        if (!isDragging) {
          userRotY += 0.014;
        }
        phone.rotation.y = userRotY;
        phone.rotation.x = userTiltX + Math.sin(t * 1.4) * 0.07;
        phone.position.y = Math.sin(t * 1.8) * 0.1;
        orbitRing.rotation.z = t * 0.6;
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
