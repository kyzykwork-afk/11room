import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const PRESETS = {
  overview: {
    position: new THREE.Vector3(2.55, 2.25, 3.65),
    target: new THREE.Vector3(-0.35, 1.15, -1.1)
  },
  board: {
    position: new THREE.Vector3(0.2, 1.6, -0.35),
    target: new THREE.Vector3(0.2, 1.55, -3.9)
  },
  desk: {
    position: new THREE.Vector3(0.02, 1.18, 1.07),
    target: new THREE.Vector3(-0.1, 1.48, -3.8)
  },
  teacher: {
    position: new THREE.Vector3(-2.15, 1.32, -3.35),
    target: new THREE.Vector3(0.4, 0.85, 1.2)
  }
};

/**
 * Ініціалізує OrbitControls з обмеженнями меж кімнати та швидкими ракурсами в HUD.
 *
 * @param {THREE.PerspectiveCamera} camera
 * @param {HTMLElement} domElement
 */
export function initControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.7;
  controls.maxDistance = 8.2;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = 0.15;

  function setPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;

    camera.position.copy(preset.position);
    controls.target.copy(preset.target);
    controls.update();

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    });
  }

  // Прив'язка кнопок швидких ракурсів
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setPreset(btn.dataset.preset);
    });
  });

  // Кнопка приховування/показу HUD
  const hudEl = document.getElementById('hud');
  const toggleBtn = document.getElementById('hud-toggle');
  if (hudEl && toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const hidden = hudEl.classList.toggle('is-collapsed');
      toggleBtn.textContent = hidden ? 'Панель' : 'Сховати';
      toggleBtn.setAttribute('aria-expanded', String(!hidden));
    });
  }

  // Початковий ракурс — «Огляд»
  setPreset('overview');

  return {
    controls,
    setPreset,
    update(_delta) {
      controls.update();

      // Утримуємо камеру та ціль у межах кабінету
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -2.9, 2.9);
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.45, 2.75);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -3.95, 3.95);

      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -2.9, 2.9);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.2, 2.5);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -4.0, 4.0);
    }
  };
}
