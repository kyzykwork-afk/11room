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
    position: new THREE.Vector3(0.39, 1.18, 1.07),
    target: new THREE.Vector3(-0.35, 1.45, -3.5)
  },
  teacher: {
    position: new THREE.Vector3(-2.23, 1.24, -2.69),
    target: new THREE.Vector3(0.4, 0.95, 1.2)
  }
};

const DEFAULT_BADGE = '11room · Кабінет біології та екології №11';

/**
 * Ініціалізує вільне керування камерою (Orbit + Pan + WASD/стрілки) та посадку на стільці кліком.
 *
 * @param {THREE.PerspectiveCamera} camera
 * @param {HTMLElement} domElement
 * @param {{ seats?: Array, chairMeshes?: Array }} options
 */
export function initControls(camera, domElement, { seats = [], chairMeshes = [] } = {}) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.screenSpacePanning = false;
  controls.panSpeed = 0.85;
  controls.minDistance = 0.5;
  controls.maxDistance = 10.5;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minPolarAngle = 0.12;

  const badgeEl = document.querySelector('.hud-badge');
  const seatMap = new Map(seats.map((s) => [s.id, s]));

  let activeSeat = null;
  let transition = null;

  const keys = new Set();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = null;

  function updateBadge(text) {
    if (badgeEl) badgeEl.textContent = text;
  }

  function startTransition(toPos, toTarget, seated = false) {
    controls.minDistance = seated ? 0.05 : 0.5;
    controls.maxDistance = seated ? 0.35 : 10.5;
    controls.enablePan = !seated;

    transition = {
      toPos: toPos.clone(),
      toTarget: toTarget.clone()
    };
  }

  function setPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;

    activeSeat = null;
    updateBadge(DEFAULT_BADGE);
    startTransition(preset.position, preset.target, false);

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    });
  }

  function sitAtSeat(seat) {
    if (!seat) return;
    activeSeat = seat;

    const eyeY = seat.position.y + 0.74;
    const eyePos = new THREE.Vector3(seat.position.x, eyeY, seat.position.z);
    const lookDir = new THREE.Vector3(
      seat.lookAt.x - eyePos.x,
      seat.lookAt.y - eyePos.y,
      seat.lookAt.z - eyePos.z
    ).normalize();

    // Ціль на 0.25 м попереду камери — дає змогу вільно озиратися з місця
    const shortTarget = eyePos.clone().addScaledVector(lookDir, 0.25);

    startTransition(eyePos, shortTarget, true);
    updateBadge(`11room · ${seat.label}`);

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.remove('is-active');
    });
  }

  // Швидкі ракурси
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

  // Клік / тап по стільцю для посадки
  function updatePointer(e) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    transition = null;
  });

  domElement.addEventListener('pointermove', (e) => {
    if (!chairMeshes.length) return;
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(chairMeshes, false);
    domElement.style.cursor = hits.length ? 'pointer' : 'grab';
  });

  domElement.addEventListener('pointerup', (e) => {
    if (!pointerDownPos || !chairMeshes.length) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;

    if (Math.hypot(dx, dy) > 6) return; // Це був драг/обертання, не клік

    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(chairMeshes, false);
    if (hits.length) {
      const seatId = hits[0].object.userData.seatId;
      const seat = seatMap.get(seatId);
      if (seat) sitAtSeat(seat);
    }
  });

  // Клавіатура: WASD / Стрілки для вільного пересування по кабінету
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    keys.add(e.code);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const moveVec = new THREE.Vector3();

  // Початковий ракурс — «Огляд»
  camera.position.copy(PRESETS.overview.position);
  controls.target.copy(PRESETS.overview.target);
  controls.update();

  return {
    controls,
    setPreset,
    sitAtSeat,
    update(delta) {
      // Плавний переліт до ракурсу або місця
      if (transition) {
        const t = 1 - Math.exp(-8 * delta);
        camera.position.lerp(transition.toPos, t);
        controls.target.lerp(transition.toTarget, t);
        if (camera.position.distanceTo(transition.toPos) < 0.015) {
          camera.position.copy(transition.toPos);
          controls.target.copy(transition.toTarget);
          transition = null;
        }
      }

      // Вільне пересування з клавіатури (WASD / Стрілки)
      moveVec.set(0, 0, 0);
      const hasMoveKey =
        keys.has('KeyW') || keys.has('ArrowUp') ||
        keys.has('KeyS') || keys.has('ArrowDown') ||
        keys.has('KeyA') || keys.has('ArrowLeft') ||
        keys.has('KeyD') || keys.has('ArrowRight');

      if (hasMoveKey) {
        if (activeSeat) {
          activeSeat = null;
          controls.minDistance = 0.5;
          controls.maxDistance = 10.5;
          controls.enablePan = true;
          updateBadge(DEFAULT_BADGE);
        }
        transition = null;

        camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        right.crossVectors(forward, camera.up).normalize();

        if (keys.has('KeyW') || keys.has('ArrowUp')) moveVec.add(forward);
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveVec.sub(forward);
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveVec.add(right);
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveVec.sub(right);

        if (moveVec.lengthSq() > 0) {
          moveVec.normalize().multiplyScalar(2.8 * delta);
          camera.position.add(moveVec);
          controls.target.add(moveVec);
        }
      }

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
