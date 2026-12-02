let scene, camera, renderer, coreMesh, ringMesh, particles;
let isAnimating = true;
let mouseX = 0;
let mouseY = 0;
let targetColor = new THREE.Color(0x7c5cff);

export function initScene() {
  const canvas = document.getElementById('bg-canvas');
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 6;

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // نورپردازی
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0x7c5cff, 2.5, 20);
  pointLight.position.set(3, 3, 4);
  scene.add(pointLight);

  const cyanLight = new THREE.PointLight(0x00e5ff, 2, 20);
  cyanLight.position.set(-4, -2, 3);
  scene.add(cyanLight);

  // سازه کریستالی مرکزی
  const geo = new THREE.IcosahedronGeometry(1.45, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x7c5cff,
    wireframe: true,
    emissive: 0x2a1b6e,
    roughness: 0.2,
    metalness: 0.8
  });
  coreMesh = new THREE.Mesh(geo, mat);
  scene.add(coreMesh);

  // حلقه مداری دور سازه
  const ringGeo = new THREE.TorusGeometry(2.2, 0.025, 16, 100);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.55 });
  ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 3;
  scene.add(ringMesh);

  // ذرات کهکشانی
  const particleCount = 450;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 18;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.7 });
  particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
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

  coreMesh.rotation.y += 0.006;
  coreMesh.rotation.x += 0.003;
  ringMesh.rotation.z -= 0.004;
  particles.rotation.y += 0.0008;

  // تغییر نرم رنگ سازه
  coreMesh.material.color.lerp(targetColor, 0.05);

  // واکنش سه‌بعدی به حرکت موس
  camera.position.x += (mouseX * 0.8 - camera.position.x) * 0.05;
  camera.position.y += (-mouseY * 0.8 - camera.position.y) * 0.05;
  camera.lookAt(scene.position);

  renderer.render(scene, camera);
}
