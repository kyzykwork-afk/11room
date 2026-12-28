import * as THREE from 'three';
import { buildRoom } from './room.js';
import { initControls } from './controls.js';
import { initBoard } from './board.js';
import { initAvatars } from './avatars.js';
import { initNetwork } from './network.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbe7e4);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.7, 4.5);
camera.lookAt(0, 0.8, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Ініціалізація модулів проєкту
const roomState = buildRoom(scene);
const controlsState = initControls(camera, renderer.domElement);
const boardState = initBoard(scene);
const avatarsState = initAvatars(scene);
const networkState = initNetwork();

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  if (roomState?.testMesh) {
    roomState.testMesh.rotation.y += delta * 0.7;
  }

  controlsState?.update?.(delta);
  boardState?.update?.(delta);
  avatarsState?.update?.(delta);
  networkState?.update?.(delta);

  renderer.render(scene, camera);
}

animate();
