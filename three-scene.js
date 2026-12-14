import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';

export function initThreeArena() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return { triggerBurst: () => {} };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { triggerBurst: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060a, 0.028);

  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.position.set(0, 1.2, 14);

  // ==========================================
  // LIGHTING (PBR Studio + Cyber Rim Lights)
  // ==========================================
  const hemiLight = new THREE.HemisphereLight(0x88ccff, 0x110a1a, 0.7);
  scene.add(hemiLight);

  const goldLight = new THREE.PointLight(0xffd043, 45, 40, 1.5);
  goldLight.position.set(6, 5, 6);
  scene.add(goldLight);

  const cyanLight = new THREE.PointLight(0x00f0ff, 42, 40, 1.5);
  cyanLight.position.set(-7, -3, 5);
  scene.add(cyanLight);

  const magentaLight = new THREE.PointLight(0xff2e93, 36, 38, 1.5);
  magentaLight.position.set(0, 6, -6);
  scene.add(magentaLight);

  const cursorLight = new THREE.PointLight(0x00f0ff, 26, 22, 1.6);
  cursorLight.position.set(0, 0, 8);
  scene.add(cursorLight);

  // ==========================================
  // HERO 3D CORE REACTOR & GYRO RINGS
  // ==========================================
  const coreGroup = new THREE.Group();
  coreGroup.position.set(3.4, 0.3, -1.5);
  scene.add(coreGroup);

  const coreGeo = new THREE.IcosahedronGeometry(1.95, 1);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x141824,
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    emissive: 0x261700,
    emissiveIntensity: 0.45,
    flatShading: true,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreGroup.add(coreMesh);

  const innerWireGeo = new THREE.IcosahedronGeometry(2.08, 1);
  const innerWireMat = new THREE.MeshBasicMaterial({
    color: 0xffd043,
    wireframe: true,
    transparent: true,
    opacity: 0.32,
  });
  const innerWire = new THREE.Mesh(innerWireGeo, innerWireMat);
  coreGroup.add(innerWire);

  // Gyroscopic Metallic Halo Rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(3.05, 0.055, 16, 100),
    new THREE.MeshStandardMaterial({
      color: 0xffd043,
      metalness: 0.95,
      roughness: 0.15,
      emissive: 0xffa600,
      emissiveIntensity: 0.65,
    })
  );
  coreGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.75, 0.038, 16, 100),
    new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      metalness: 0.9,
      roughness: 0.2,
      emissive: 0x00d9ff,
      emissiveIntensity: 0.8,
    })
  );
  ring2.rotation.x = Math.PI / 3;
  coreGroup.add(ring2);

  const ring3 = new THREE.Mesh(
    new THREE.TorusGeometry(4.45, 0.028, 12, 100),
    new THREE.MeshStandardMaterial({
      color: 0xff2e93,
      metalness: 0.85,
      roughness: 0.25,
      emissive: 0xff2e93,
      emissiveIntensity: 0.75,
    })
  );
  ring3.rotation.y = Math.PI / 2.5;
  coreGroup.add(ring3);

  // Shockwave Ring (expands on bursts)
  const shockGeo = new THREE.RingGeometry(1.8, 2.05, 64);
  const shockMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  const shockwave = new THREE.Mesh(shockGeo, shockMat);
  coreGroup.add(shockwave);

  // ==========================================
  // INSTANCED FLOATING METALLIC SHARDS (72)
  // ==========================================
  const shardCount = 72;
  const shardGeo = new THREE.OctahedronGeometry(0.28, 0);
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0xd9e4ff,
    metalness: 0.92,
    roughness: 0.18,
    flatShading: true,
  });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  const shardData = [];
  const dummy = new THREE.Object3D();
  const shardPalette = [
    new THREE.Color(0xffd043),
    new THREE.Color(0x00f0ff),
    new THREE.Color(0xff2e93),
    new THREE.Color(0x2d3752),
  ];

  for (let i = 0; i < shardCount; i++) {
    const radius = 5.5 + Math.random() * 14;
    const angle = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 20;
    const scale = 0.45 + Math.random() * 1.4;
    const speed = (0.15 + Math.random() * 0.45) * (Math.random() > 0.5 ? 1 : -1);
    shardData.push({ radius, angle, y, scale, speed, phase: Math.random() * Math.PI * 2 });
    shards.setColorAt(i, shardPalette[i % shardPalette.length]);
  }
  shards.instanceColor.needsUpdate = true;
  scene.add(shards);

  // ==========================================
  // INFINITE CYBER FLOOR GRID
  // ==========================================
  const gridHelper = new THREE.GridHelper(90, 48, 0x00f0ff, 0x1b2440);
  gridHelper.position.y = -7.5;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.28;
  scene.add(gridHelper);

  // ==========================================
  // VOLUMETRIC PARTICLE STARFIELD (2200)
  // ==========================================
  const particleCount = 2200;
  const pPos = new Float32Array(particleCount * 3);
  const pCol = new Float32Array(particleCount * 3);
  const pPalette = [
    new THREE.Color(0xffd043),
    new THREE.Color(0x00f0ff),
    new THREE.Color(0xff2e93),
    new THREE.Color(0xffffff),
  ];

  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 65;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 45;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
    const c = pPalette[i % pPalette.length];
    pCol[i * 3] = c.r;
    pCol[i * 3 + 1] = c.g;
    pCol[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.11,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const starfield = new THREE.Points(pGeo, pMat);
  scene.add(starfield);

  // ==========================================
  // INTERACTION STATE
  // ==========================================
  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;
  let burstEnergy = 0;

  window.addEventListener(
    'pointermove',
    (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function triggerBurst(hexColor = 0x00f0ff) {
    burstEnergy = 1.0;
    shockMat.color.setHex(hexColor);
    shockwave.scale.set(1, 1, 1);
    shockMat.opacity = 0.9;
  }

  const clock = new THREE.Clock();

  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      // Decay burst
      if (burstEnergy > 0.001) {
        burstEnergy *= Math.pow(0.08, dt);
        shockwave.scale.addScalar(dt * 12);
        shockMat.opacity = Math.max(0, burstEnergy * 0.85);
      } else {
        shockMat.opacity = 0;
      }

      const speedBoost = 1 + burstEnergy * 5;

      // Core & Rings choreography
      coreMesh.rotation.x = t * 0.28 * speedBoost + scrollProgress * 3.5;
      coreMesh.rotation.y = t * 0.42 * speedBoost + scrollProgress * 4.2;
      innerWire.rotation.copy(coreMesh.rotation);
      const pulseScale = 1 + Math.sin(t * 2.5) * 0.03 + burstEnergy * 0.18;
      coreMesh.scale.setScalar(pulseScale);
      innerWire.scale.setScalar(pulseScale * 1.04);

      ring1.rotation.x = t * 0.45 + scrollProgress * 2.2;
      ring1.rotation.y = t * 0.35;
      ring2.rotation.y = -t * 0.55 - scrollProgress * 2.8;
      ring2.rotation.z = t * 0.2;
      ring3.rotation.x = -t * 0.3;
      ring3.rotation.z = t * 0.65 + scrollProgress * 3.0;

      // Move core smoothly across viewport depending on scroll
      const isDesktop = window.innerWidth >= 960;
      const targetCoreX = isDesktop ? Math.cos(scrollProgress * Math.PI * 1.6) * 4.2 : 0;
      const targetCoreY = Math.sin(scrollProgress * Math.PI * 2) * 1.6;
      const targetCoreZ = -1.5 - scrollProgress * 4.5;
      coreGroup.position.x += (targetCoreX - coreGroup.position.x) * 0.04;
      coreGroup.position.y += (targetCoreY - coreGroup.position.y) * 0.04;
      coreGroup.position.z += (targetCoreZ - coreGroup.position.z) * 0.04;

      // Orbiting lights
      goldLight.position.x = Math.cos(t * 0.5) * 8;
      goldLight.position.z = Math.sin(t * 0.5) * 8;
      cyanLight.position.x = Math.cos(t * 0.4 + Math.PI) * 9;
      cyanLight.position.y = Math.sin(t * 0.6) * 5;

      cursorLight.position.x += (mouseX * 9 - cursorLight.position.x) * 0.08;
      cursorLight.position.y += (-mouseY * 6 - cursorLight.position.y) * 0.08;

      // Instanced shards vortex
      for (let i = 0; i < shardCount; i++) {
        const d = shardData[i];
        const a = d.angle + t * d.speed * 0.35 + scrollProgress * 2.2;
        dummy.position.set(
          Math.cos(a) * d.radius,
          d.y + Math.sin(t * 0.8 + d.phase) * 0.9,
          Math.sin(a) * d.radius - 4
        );
        dummy.rotation.set(t * 0.5 + d.phase, t * 0.7 + i, d.phase);
        dummy.scale.setScalar(d.scale * (1 + burstEnergy * 0.35));
        dummy.updateMatrix();
        shards.setMatrixAt(i, dummy.matrix);
      }
      shards.instanceMatrix.needsUpdate = true;

      // Infinite floor scroll
      gridHelper.position.z = ((t * 2.4 + scrollProgress * 18) % 1.875);

      // Starfield tunnel drift
      starfield.rotation.y = t * 0.025 + mouseX * 0.08;
      starfield.rotation.x = -mouseY * 0.05 + scrollProgress * 0.3;
      starfield.position.z = (scrollProgress * 24) % 24;

      // Camera mouse parallax + scroll dive
      camera.position.x += (mouseX * 1.4 - camera.position.x) * 0.045;
      camera.position.y += (1.2 - mouseY * 0.9 - scrollProgress * 1.5 - camera.position.y) * 0.045;
      camera.position.z += (14 - scrollProgress * 6.5 - camera.position.z) * 0.05;
      camera.lookAt(0, -scrollProgress * 1.2, -3);
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();

  return { triggerBurst };
}
