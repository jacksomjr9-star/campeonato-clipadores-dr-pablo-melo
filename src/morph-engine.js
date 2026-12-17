import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

function sampleTextPoints(text, count, scaleX = 5.4, scaleY = 2.6, depth = 0.55) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = text.length > 4 ? 118 : 168;
  ctx.font = `800 ${fontSize}px "Arial Black", Impact, sans-serif`;
  ctx.fillText(text, c.width / 2, c.height / 2);

  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const hits = [];
  for (let y = 0; y < c.height; y += 2) {
    for (let x = 0; x < c.width; x += 2) {
      if (data[(y * c.width + x) * 4] > 140) {
        hits.push([x / c.width - 0.5, 0.5 - y / c.height]);
      }
    }
  }

  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    if (hits.length > 0 && i < count * 0.94) {
      const p = hits[Math.floor(Math.random() * hits.length)];
      out[i * 3] = p[0] * scaleX + (Math.random() - 0.5) * 0.015;
      out[i * 3 + 1] = p[1] * scaleY + (Math.random() - 0.5) * 0.015;
      out[i * 3 + 2] = (Math.random() - 0.5) * depth;
    } else {
      const a = Math.random() * Math.PI * 2;
      const r = 1.9 + Math.random() * 1.1;
      out[i * 3] = Math.cos(a) * r;
      out[i * 3 + 1] = (Math.random() - 0.5) * 1.8;
      out[i * 3 + 2] = Math.sin(a) * r * 0.4;
    }
  }
  return out;
}

function sampleRingPoints(count, radius = 2.95) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = radius + (Math.random() - 0.5) * 0.85;
    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = Math.sin(a) * r * 0.42 + (Math.random() - 0.5) * 0.9;
    out[i * 3 + 2] = Math.sin(a) * r;
  }
  return out;
}

function buildPhoneScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Deep obsidian OLED
  const bg = ctx.createLinearGradient(0, 0, 512, 1024);
  bg.addColorStop(0, '#070709');
  bg.addColorStop(0.5, '#121216');
  bg.addColorStop(1, '#050506');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle architectural signal-orange ribbon
  ctx.fillStyle = '#ff4400';
  ctx.fillRect(36, 340, 440, 260);

  // Status bar time
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('09:41', 56, 62);

  // Dynamic Island
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.roundRect(178, 36, 156, 40, 20);
  ctx.fill();

  // Headline inside OLED
  ctx.fillStyle = '#050505';
  ctx.textAlign = 'center';
  ctx.font = '800 32px sans-serif';
  ctx.fillText('3º COLOCADO GERAL', 256, 412);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px sans-serif';
  ctx.fillText('iPhone', 256, 502);

  ctx.fillStyle = '#050505';
  ctx.font = '700 24px sans-serif';
  ctx.fillText('NOVO LACRADO', 256, 560);

  ctx.fillStyle = '#e4e4e7';
  ctx.font = '700 26px sans-serif';
  ctx.fillText('@drpablomelo', 256, 868);

  // Home indicator bar
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.roundRect(166, 982, 180, 10, 5);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildMachinedIPhone() {
  const phone = new THREE.Group();

  // Natural brushed titanium outer chassis with REAL machined rounded corners
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0xb8b2a6,
    metalness: 0.96,
    roughness: 0.2,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.8,
  });

  const chassis = new THREE.Mesh(
    new RoundedBoxGeometry(1.66, 3.38, 0.19, 8, 0.24),
    titaniumMat
  );
  phone.add(chassis);

  // Front black glass bezel
  const frontBezel = new THREE.Mesh(
    new RoundedBoxGeometry(1.56, 3.28, 0.04, 6, 0.2),
    new THREE.MeshPhysicalMaterial({
      color: 0x050506,
      metalness: 0.15,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
    })
  );
  frontBezel.position.z = 0.088;
  phone.add(frontBezel);

  // Active OLED screen plane (rounded mask via slightly inset geometry)
  const screenShape = new THREE.Shape();
  const sw = 1.44;
  const sh = 3.14;
  const sr = 0.16;
  const sx = -sw / 2;
  const sy = -sh / 2;
  screenShape.moveTo(sx + sr, sy);
  screenShape.lineTo(sx + sw - sr, sy);
  screenShape.quadraticCurveTo(sx + sw, sy, sx + sw, sy + sr);
  screenShape.lineTo(sx + sw, sy + sh - sr);
  screenShape.quadraticCurveTo(sx + sw, sy + sh, sx + sw - sr, sy + sh);
  screenShape.lineTo(sx + sr, sy + sh);
  screenShape.quadraticCurveTo(sx, sy + sh, sx, sy + sh - sr);
  screenShape.lineTo(sx, sy + sr);
  screenShape.quadraticCurveTo(sx, sy, sx + sr, sy);

  const screenGeo = new THREE.ShapeGeometry(screenShape, 16);
  // Normalize UVs 0..1
  const uv = screenGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) - sx) / sw, (uv.getY(i) - sy) / sh);
  }
  const screenMesh = new THREE.Mesh(
    screenGeo,
    new THREE.MeshStandardMaterial({
      map: buildPhoneScreenTexture(),
      roughness: 0.08,
      metalness: 0.1,
      emissive: 0x1a0b04,
      emissiveIntensity: 0.25,
    })
  );
  screenMesh.position.z = 0.112;
  phone.add(screenMesh);

  // Textured matte titanium back glass
  const backGlass = new THREE.Mesh(
    new RoundedBoxGeometry(1.56, 3.28, 0.03, 6, 0.2),
    new THREE.MeshPhysicalMaterial({
      color: 0x26262a,
      metalness: 0.45,
      roughness: 0.42,
      clearcoat: 0.65,
      clearcoatRoughness: 0.3,
    })
  );
  backGlass.position.z = -0.09;
  phone.add(backGlass);

  // Subtle metallic back emblem ring
  const backEmblem = new THREE.Mesh(
    new THREE.RingGeometry(0.12, 0.19, 36),
    new THREE.MeshStandardMaterial({
      color: 0x6e6a64,
      metalness: 0.95,
      roughness: 0.15,
      side: THREE.DoubleSide,
    })
  );
  backEmblem.position.set(0, 0.08, -0.108);
  phone.add(backEmblem);

  // Raised Pro Camera Plateau
  const camPlateau = new THREE.Mesh(
    new RoundedBoxGeometry(0.76, 0.78, 0.08, 6, 0.16),
    new THREE.MeshPhysicalMaterial({
      color: 0x19191d,
      metalness: 0.72,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    })
  );
  camPlateau.position.set(0.32, 1.12, -0.12);
  phone.add(camPlateau);

  // Multi-layered Sapphire Triple Pro Lenses
  const bezelRingMat = new THREE.MeshStandardMaterial({
    color: 0xc9c2b5,
    metalness: 0.98,
    roughness: 0.1,
    envMapIntensity: 2.0,
  });
  const barrelMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    metalness: 0.5,
    roughness: 0.25,
  });
  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0x06101f,
    metalness: 0.2,
    roughness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.01,
    emissive: 0x0a2240,
    emissiveIntensity: 0.4,
  });

  const lenses = [
    [0.48, 1.31],
    [0.48, 0.93],
    [0.15, 1.12],
  ];
  lenses.forEach(([lx, ly]) => {
    const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.1, 36), bezelRingMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.set(lx, ly, -0.175);
    phone.add(outerRing);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.108, 32), barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(lx, ly, -0.178);
    phone.add(barrel);

    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.114, 28), sapphireMat);
    glass.rotation.x = Math.PI / 2;
    glass.position.set(lx, ly, -0.181);
    phone.add(glass);

    // Inner aperture glint
    const glint = new THREE.Mesh(
      new THREE.CircleGeometry(0.022, 16),
      new THREE.MeshBasicMaterial({ color: 0x99d6ff })
    );
    glint.rotation.y = Math.PI;
    glint.position.set(lx + 0.028, ly + 0.028, -0.24);
    phone.add(glint);
  });

  // TrueTone LED Flash
  const flash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd27d, emissiveIntensity: 0.4, roughness: 0.2 })
  );
  flash.rotation.x = Math.PI / 2;
  flash.position.set(0.15, 1.35, -0.162);
  phone.add(flash);

  // LiDAR Scanner
  const lidar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.056, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.1, metalness: 0.6 })
  );
  lidar.rotation.x = Math.PI / 2;
  lidar.position.set(0.15, 0.89, -0.162);
  phone.add(lidar);

  // Tactile Side Buttons
  const btnGeoSmall = new RoundedBoxGeometry(0.04, 0.2, 0.055, 3, 0.015);
  const btnGeoMed = new RoundedBoxGeometry(0.04, 0.34, 0.055, 3, 0.015);
  const btnGeoLong = new RoundedBoxGeometry(0.04, 0.52, 0.055, 3, 0.015);

  const actionBtn = new THREE.Mesh(btnGeoSmall, titaniumMat);
  actionBtn.position.set(-0.84, 0.92, 0);
  phone.add(actionBtn);

  const volUp = new THREE.Mesh(btnGeoMed, titaniumMat);
  volUp.position.set(-0.84, 0.52, 0);
  phone.add(volUp);

  const volDown = new THREE.Mesh(btnGeoMed, titaniumMat);
  volDown.position.set(-0.84, 0.1, 0);
  phone.add(volDown);

  const powerBtn = new THREE.Mesh(btnGeoLong, titaniumMat);
  powerBtn.position.set(0.84, 0.44, 0);
  phone.add(powerBtn);

  // USB-C port at bottom
  const usbc = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.03, 0.08, 3, 0.015),
    new THREE.MeshBasicMaterial({ color: 0x050506 })
  );
  usbc.position.set(0, -1.69, 0);
  phone.add(usbc);

  return phone;
}

export function initMorphEngine() {
  const canvas = document.getElementById('morph-canvas');
  if (!canvas) return { setProgress: () => {} };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { setProgress: () => {} };
  }

  const getSize = () => ({
    w: Math.max(300, canvas.clientWidth || window.innerWidth),
    h: Math.max(300, canvas.clientHeight || window.innerHeight),
  });

  const { w, h } = getSize();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  renderer.setClearColor(0x050506, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();

  // Real studio PBR reflections via RoomEnvironment + PMREMGenerator
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
  camera.position.set(0, 0, 7.6);

  // Key + Signal Orange Studio Rim Lights
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(6, 7, 6);
  scene.add(keyLight);

  const orangeRim = new THREE.PointLight(0xff4400, 38, 25);
  orangeRim.position.set(-4.5, 2.5, 4);
  scene.add(orangeRim);

  const coolRim = new THREE.PointLight(0xdce8ff, 22, 22);
  coolRim.position.set(5, -3.5, 4);
  scene.add(coolRim);

  // Post-processing subtle studio bloom
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.18, 0.45, 0.78);
  composer.addPass(bloomPass);

  // ==========================================
  // 1. 5,600-PARTICLE 3D MORPH CLOUD (CUSTOM GLSL SHADER)
  // Morphs: "10K" -> "5K" -> Orbital Ring -> "TOP 10"
  // ==========================================
  const P_COUNT = 5600;
  const pos0 = sampleTextPoints('10K', P_COUNT, 4.1, 2.2, 0.18);
  const pos1 = sampleTextPoints('5K', P_COUNT, 3.6, 2.2, 0.18);
  const pos2 = sampleRingPoints(P_COUNT, 2.05);
  const pos3 = sampleTextPoints('TOP 10', P_COUNT, 4.35, 1.95, 0.18);
  const seeds = new Float32Array(P_COUNT);
  for (let i = 0; i < P_COUNT; i++) seeds[i] = Math.random();

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos0, 3));
  pGeo.setAttribute('aPos0', new THREE.BufferAttribute(pos0, 3));
  pGeo.setAttribute('aPos1', new THREE.BufferAttribute(pos1, 3));
  pGeo.setAttribute('aPos2', new THREE.BufferAttribute(pos2, 3));
  pGeo.setAttribute('aPos3', new THREE.BufferAttribute(pos3, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const pUniforms = {
    uStage: { value: 0 }, // 0..3
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };

  const pMat = new THREE.ShaderMaterial({
    uniforms: pUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aPos0;
      attribute vec3 aPos1;
      attribute vec3 aPos2;
      attribute vec3 aPos3;
      attribute float aSeed;
      uniform float uStage;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vMix;
      varying float vSeed;

      void main() {
        vec3 target = aPos0;
        float t = 0.0;
        if (uStage <= 1.0) {
          t = smoothstep(0.0, 1.0, uStage);
          target = mix(aPos0, aPos1, t);
        } else if (uStage <= 2.0) {
          t = smoothstep(0.0, 1.0, uStage - 1.0);
          target = mix(aPos1, aPos2, t);
        } else {
          t = smoothstep(0.0, 1.0, uStage - 2.0);
          target = mix(aPos2, aPos3, t);
        }

        // Dramatic swirl dispersion during morph transition
        float burst = sin(t * 3.14159265);
        float angle = aSeed * 6.28318 + uTime * 1.4;
        target.x += cos(angle) * burst * (0.65 + aSeed * 1.1);
        target.y += sin(angle * 1.3) * burst * (0.55 + aSeed * 0.9);
        target.z += sin(angle * 0.7) * burst * 1.8;

        // Subtle living breath
        target.y += sin(uTime * 1.6 + aSeed * 12.0) * 0.04;

        vMix = t;
        vSeed = aSeed;

        vec4 mvPosition = modelViewMatrix * vec4(target, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = (2.4 + aSeed * 3.4) * uPixelRatio * (5.8 / -mvPosition.z);
      }
    `,
    fragmentShader: `
      varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.08, d);
        vec3 orange = vec3(1.0, 0.28, 0.0);
        vec3 white = vec3(1.0, 0.96, 0.92);
        vec3 col = mix(orange, white, step(0.68, vSeed));
        gl_FragColor = vec4(col, alpha * 0.9);
      }
    `,
  });

  const particleCloud = new THREE.Points(pGeo, pMat);
  scene.add(particleCloud);

  // ==========================================
  // 2. SCULPTURAL LIQUID CHROME RING BEHIND PARTICLES
  // ==========================================
  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.025, 20, 128),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 1.6,
    })
  );
  scene.add(ringMesh);

  // ==========================================
  // 3. ULTRA-DETAILED 360° iPHONE (STEP 2)
  // ==========================================
  const phoneGroup = buildMachinedIPhone();
  phoneGroup.scale.setScalar(0.0001);
  scene.add(phoneGroup);

  // Interactive 360° pointer drag with inertia
  let isDragging = false;
  let lastX = 0;
  let rotY = 0;
  let velY = 0;
  let mouseX = 0;
  let mouseY = 0;

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastX = e.clientX;
    velY = 0;
    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    velY = dx * 0.012;
    rotY += velY;
  });
  const endDrag = () => {
    isDragging = false;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('resize', () => {
    const s = getSize();
    camera.aspect = s.w / s.h;
    camera.updateProjectionMatrix();
    renderer.setSize(s.w, s.h, false);
    composer.setSize(s.w, s.h);
    bloomPass.resolution.set(s.w, s.h);
  });

  let targetStage = 0;
  let currentStage = 0;

  function setProgress(p) {
    targetStage = Math.min(3, Math.max(0, p * 3));
  }

  const clock = new THREE.Clock();

  function animate() {
    const t = clock.getElapsedTime();
    currentStage += (targetStage - currentStage) * 0.075;
    pUniforms.uStage.value = currentStage;
    pUniforms.uTime.value = t;

    // Position 3D anchor slightly right on wide desktop so it frames cleanly beside pinned left typography
    const isDesktop = window.innerWidth >= 960;
    const anchorX = isDesktop ? 2.25 : 0;
    const anchorY = isDesktop ? 0 : -1.05;
    particleCloud.position.x = anchorX;
    particleCloud.position.y = anchorY;
    ringMesh.position.x = anchorX;
    ringMesh.position.y = anchorY;
    phoneGroup.position.x = anchorX;
    phoneGroup.position.y = anchorY;

    // Phone scales dramatically in around stage 2 (3º Lugar)
    const phoneVis = Math.max(0, 1 - Math.abs(currentStage - 2.0) * 1.45);
    const easedPhone = phoneVis * phoneVis * (3 - 2 * phoneVis);
    phoneGroup.scale.setScalar(Math.max(0.0001, easedPhone * (isDesktop ? 1.05 : 0.72)));

    // Ring shrinks/tilts dynamically per stage (stays strictly on right half on desktop)
    ringMesh.rotation.x = Math.PI * 0.35 + currentStage * 0.85 + Math.sin(t * 0.5) * 0.08;
    ringMesh.rotation.y = t * 0.25 + currentStage * 1.4;
    ringMesh.scale.setScalar(isDesktop ? 0.92 : 0.58);

    if (!reduced) {
      if (!isDragging) {
        velY *= 0.94;
        rotY += velY + (easedPhone > 0.25 ? 0.011 : 0.003);
      }
      phoneGroup.rotation.y = rotY;
      phoneGroup.rotation.x = 0.08 + Math.sin(t * 1.2) * 0.05;

      // Subtle crisp head-on presentation for particle text
      particleCloud.rotation.y = mouseX * 0.08 + Math.sin(t * 0.5) * 0.035;
      particleCloud.rotation.x = -mouseY * 0.05;
      particleCloud.scale.setScalar(isDesktop ? 0.96 : 0.56);

      // Orbiting signal orange rim light
      orangeRim.position.x = anchorX + Math.cos(t * 0.8) * 4.2;
      orangeRim.position.y = Math.sin(t * 0.6) * 3.0;
    }

    composer.render();
    requestAnimationFrame(animate);
  }

  animate();

  return { setProgress };
}
