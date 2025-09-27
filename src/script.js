import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import GUI from "lil-gui";

// Canvas
const canvas = document.querySelector("canvas.webgl");

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000011);

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 15);
scene.add(camera);

// Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Grid resolution
const gridX = 100;
const gridY = 55;
const particleCount = gridX * gridY;
const positions = new Float32Array(particleCount * 3);

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const material = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.01,
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
});

const jellyfish = new THREE.Points(geometry, material);
scene.add(jellyfish);
jellyfish.position.y = -2;
jellyfish.rotation.z = -0.7;

// GUI controls
const params = {
  radiusScale: 1.5,
  pulseSpeed: 0.06,
  size: 0.01,
  opacity: 0.85,
  color: "#ffffff",
};

const gui = new GUI();
gui.add(params, "radiusScale", 0.5, 3, 0.1).name("Radius Scale");
gui.add(params, "pulseSpeed", 0.01, 0.2, 0.01).name("Pulse Speed");
gui.add(params, "size", 0.001, 0.05, 0.001).onChange(() => {
  material.size = params.size;
});
gui.add(params, "opacity", 0.1, 1, 0.01).onChange(() => {
  material.opacity = params.opacity;
});
gui.addColor(params, "color").onChange(() => {
  material.color.set(params.color);
});

// Handle window resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

let t = 0;
function animate() {
  t += params.pulseSpeed;

  const arr = geometry.attributes.position.array;
  let idx = 0;

  for (let y = 0; y < gridY; y++) {
    for (let x = 0; x < gridX; x++) {
      const k = 9 * Math.cos(x / 8);
      const e = y / 8 - 12.5;

      const d =
        Math.pow(Math.hypot(k, e), 2) / 99 + Math.sin(t) / 6 + 0.5;
      const q =
        (99 -
          (e * Math.sin(1)) / d +
          k * (3 + Math.cos(d * d - t) * 2)) * params.radiusScale;
      const c = d / 2 + e / 69;

      const px = (q * Math.sin(c) + 100) * 0.03 - 3;
      const py = ((q + 19 * d) * Math.cos(c) + 200) * 0.03 - 5;
      const pz = Math.sin(x / 30 + y / 20 + t) * 0.5;

      arr[idx++] = px;
      arr[idx++] = py;
      arr[idx++] = pz;
    }
  }

  geometry.attributes.position.needsUpdate = true;

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
