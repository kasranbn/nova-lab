let scene, camera, renderer, coreMesh, innerMesh, ringMesh, outerRing, particles;
let isAnimating = true;
let mouseX = 0;
let mouseY = 0;
let pulseBoost = 0;
let targetColor = new THREE.Color(0x7c5cff);

export function initScene() {
  const canvas = document.getElementById('bg-canvas');
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 6.2;

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // نورپردازی
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0x7c5cff, 3, 22);
  pointLight.position.set(3.5, 3, 4);
  scene.add(pointLight);

  const cyanLight = new THREE.PointLight(0x00e5ff, 2.4, 22);
  cyanLight.position.set(-4, -2.5, 3.5);
  scene.add(cyanLight);

  // هسته کریستالی مشبک بیرونی
  const geo = new THREE.IcosahedronGeometry(1.45, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x7c5cff,
    wireframe: true,
    emissive: 0x2a1b6e,
    roughness: 0.2,
    metalness: 0.85
  });
  coreMesh = new THREE.Mesh(geo, mat);
  scene.add(coreMesh);

  // هسته درخشان داخلی
  const innerGeo = new THREE.OctahedronGeometry(0.72, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x00e5ff,
    emissive: 0x0b3a53,
    roughness: 0.25,
    metalness: 0.6,
    transparent: true,
    opacity: 0.78
  });
  innerMesh = new THREE.Mesh(innerGeo, innerMat);
  scene.add(innerMesh);

  // حلقه مداری اصلی
  const ringGeo = new THREE.TorusGeometry(2.2, 0.025, 16, 120);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.55 });
  ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 3;
  scene.add(ringMesh);

  // حلقه مداری ثانویه
  const outerRingGeo = new THREE.TorusGeometry(2.75, 0.014, 16, 120);
  const outerRingMat = new THREE.MeshBasicMaterial({ color: 0x7c5cff, transparent: true, opacity: 0.35 });
  outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.rotation.set(Math.PI / 5, Math.PI / 4, 0);
  scene.add(outerRing);

  // ذرات کهکشانی
  const particleCount = 650;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 20;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.036, transparent: true, opacity: 0.75 });
  particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener('pointerdown', () => {
    pulseBoost = 1;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
}

export function setSceneMood({ colorHex, label }) {
  targetColor = new THREE.Color(colorHex);
  pulseBoost = 0.75;
  const modeLabel = document.getElementById('scene-mode-label');
  if (modeLabel && label) modeLabel.textContent = `حالت: ${label}`;
}

export function toggleMotion() {
  isAnimating = !isAnimating;
  return isAnimating;
}

function animate() {
  requestAnimationFrame(animate);
  if (!isAnimating) return;

  pulseBoost *= 0.94;
  const speedMultiplier = 1 + pulseBoost * 2.2;

  coreMesh.rotation.y += 0.006 * speedMultiplier;
  coreMesh.rotation.x += 0.003 * speedMultiplier;

  innerMesh.rotation.y -= 0.01 * speedMultiplier;
  innerMesh.rotation.z += 0.006 * speedMultiplier;

  const scaleVal = 1 + pulseBoost * 0.14;
  coreMesh.scale.set(scaleVal, scaleVal, scaleVal);

  ringMesh.rotation.z -= 0.0045 * speedMultiplier;
  outerRing.rotation.x += 0.003 * speedMultiplier;
  outerRing.rotation.y -= 0.0035 * speedMultiplier;

  particles.rotation.y += 0.0009 * speedMultiplier;

  coreMesh.material.color.lerp(targetColor, 0.05);
  outerRing.material.color.lerp(targetColor, 0.05);

  camera.position.x += (mouseX * 0.9 - camera.position.x) * 0.05;
  camera.position.y += (-mouseY * 0.9 - camera.position.y) * 0.05;
  camera.lookAt(scene.position);

  renderer.render(scene, camera);
}
