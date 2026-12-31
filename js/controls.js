import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const DEFAULT_FOV = 62;
const MIN_FOV = 20;
const MAX_FOV = 85;

const PRESETS = {
  overview: {
    position: new THREE.Vector3(2.55, 2.25, 3.65),
    target: new THREE.Vector3(-0.35, 1.15, -1.1)
  },
  board: {
    position: new THREE.Vector3(-0.65, 1.62, -1.78),
    target: new THREE.Vector3(-0.65, 1.62, -3.603)
  },
  desk: {
    position: new THREE.Vector3(0.39, 1.18, 1.07),
    target: new THREE.Vector3(-0.35, 1.45, -3.5)
  },
  teacher: {
    position: new THREE.Vector3(-2.28, 1.32, -2.85),
    target: new THREE.Vector3(-0.12, 0.94, 1.0)
  }
};

const DEFAULT_BADGE = '11room · Кабінет №11';

/**
 * Ініціалізує вільне керування камерою (Orbit + Pan + WASD),
 * посадку на стільці кліком, перемикання 1-ї/3-ї особи та оптичне масштабування (FOV).
 */
export function initControls(
  camera,
  domElement,
  {
    seats = [],
    chairMeshes = [],
    standMeshes = [],
    switchMeshes = [],
    journalMeshes = [],
    decorMeshes = [],
    floorMesh = null,
    walkMarkerMesh = null,
    colliders = [],
    canFreeRoam = () => true,
    getAvatarHitMeshes = () => [],
    getSeatHoverLabel = null,
    getAvatarHoverLabel = null,
    toggleLightZone = null,
    onOpenJournal = null,
    onSeatSelect = null,
    onStandUp = null,
    onWalkMove = null,
    onCameraLook = null,
    onPresetSelect = null,
    onPresetChange = null,
    onAvatarClick = null,
    onViewModeChange = null,
    chalkboardMesh = null,
    projectionScreenMesh = null,
    hasActiveProjection = () => false,
    hitTestChalkboard = null,
    onChalkboardLinkClick = null,
    onBlockedMove = null
  } = {}
) {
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
  const toastEl = document.getElementById('hud-toast');
  const hoverTipEl = document.getElementById('hud-hover-tip');
  const zoomResetBtn = document.getElementById('zoom-reset');
  const zoomInBtn = document.getElementById('zoom-in');
  const zoomOutBtn = document.getElementById('zoom-out');

  const standModal = document.getElementById('stand-modal');
  const standModalTitle = document.getElementById('stand-modal-title');
  const standModalImg = document.getElementById('stand-modal-img');
  const standModalClose = document.getElementById('stand-modal-close');

  const seatMap = new Map(seats.map((s) => [s.id, s]));
  const boardTargets = [projectionScreenMesh, chalkboardMesh].filter(Boolean);
  const staticHoverTargets = [...chairMeshes, ...standMeshes, ...switchMeshes, ...journalMeshes, ...decorMeshes, ...boardTargets];

  let activeSeat = null;
  let activePreset = 'overview';
  let viewMode = 'first'; // 'first' | 'third'
  let transition = null;
  let targetFov = DEFAULT_FOV;
  let pinchStartDist = null;
  let pinchStartFov = DEFAULT_FOV;
  let toastTimer = null;

  const walkState = {
    active: false,
    x: -1.12,
    z: -2.15,
    yaw: 0,
    targetX: null,
    targetZ: null
  };

  function isBlocked(x, z, r = 0.24) {
    if (x < -2.84 || x > 2.84 || z < -3.92 || z > 3.92) return true;
    for (const c of colliders) {
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  const keys = new Set();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function updateBadge(text) {
    if (badgeEl) badgeEl.textContent = text;
  }

  function updateZoomLabel() {
    if (!zoomResetBtn) return;
    const zoomFactor = DEFAULT_FOV / targetFov;
    zoomResetBtn.textContent = Math.abs(zoomFactor - 1) < 0.06
      ? '1×'
      : `${zoomFactor.toFixed(1)}×`;
  }

  function setTargetFov(nextFov) {
    targetFov = THREE.MathUtils.clamp(nextFov, MIN_FOV, MAX_FOV);
    updateZoomLabel();
  }

  function startTransition(toPos, toTarget, seated = false, firstPerson = false, screenLocked = false) {
    controls.minDistance = seated ? (firstPerson ? 0.01 : 0.45) : 0.5;
    controls.maxDistance = seated ? (firstPerson ? 0.02 : 3.6) : 12.0;
    controls.enableRotate = !screenLocked;
    controls.enablePan = !seated && !screenLocked;
    controls.enableZoom = !seated && !screenLocked;

    transition = {
      toPos: toPos.clone(),
      toTarget: toTarget.clone()
    };
  }

  function setPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;

    stopWalking();
    activePreset = name;
    setTargetFov(DEFAULT_FOV);

    if (onPresetSelect?.(name) === true) {
      document.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.preset === name);
      });
      onPresetChange?.(activePreset);
      return;
    }

    if (name === 'teacher' || name === 'desk') {
      const lookDir = preset.target.clone().sub(preset.position).normalize();
      const shortTarget = preset.position.clone().addScaledVector(lookDir, 0.015);

      activeSeat = {
        id: name === 'teacher' ? 'seat-teacher' : 'seat-r3-c4',
        label: name === 'teacher' ? 'Робоче місце вчителя' : 'Ряд 3, місце 4',
        position: { x: preset.position.x, y: preset.position.y - 0.74, z: preset.position.z },
        lookAt: { x: preset.target.x, y: preset.target.y, z: preset.target.z }
      };
      updateBadge(`11room · ${activeSeat.label}`);
      if (viewMode === 'third') {
        applySeatCamera(activeSeat);
      } else {
        startTransition(preset.position, shortTarget, true, true, false);
      }
    } else {
      activeSeat = null;
      updateBadge(DEFAULT_BADGE);
      startTransition(preset.position, preset.target, false, false, name === 'board');
    }

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    });
    onPresetChange?.(activePreset);
  }

  function applySeatCamera(seat) {
    if (!seat) return;
    const eyeY = seat.position.y + 0.74;
    const eyePos = new THREE.Vector3(seat.position.x, eyeY, seat.position.z);
    const lookDir = new THREE.Vector3(
      seat.lookAt.x - eyePos.x,
      seat.lookAt.y - eyePos.y,
      seat.lookAt.z - eyePos.z
    ).normalize();

    if (viewMode === 'third') {
      const rightVec = new THREE.Vector3().crossVectors(lookDir, new THREE.Vector3(0, 1, 0)).normalize();
      const camPos = eyePos.clone()
        .addScaledVector(lookDir, -1.25)
        .addScaledVector(rightVec, -0.34)
        .add(new THREE.Vector3(0, 0.46, 0));
      camPos.x = THREE.MathUtils.clamp(camPos.x, -2.9, 2.9);
      camPos.y = THREE.MathUtils.clamp(camPos.y, 0.6, 2.75);
      camPos.z = THREE.MathUtils.clamp(camPos.z, -3.9, 3.9);
      const focusTarget = eyePos.clone().addScaledVector(rightVec, -0.12);
      startTransition(camPos, focusTarget, true, false);
    } else {
      const shortTarget = eyePos.clone().addScaledVector(lookDir, 0.015);
      startTransition(eyePos, shortTarget, true, true);
    }
  }

  function applyWalkCamera() {
    const eyePos = new THREE.Vector3(walkState.x, 1.56, walkState.z);
    const lookDir = new THREE.Vector3(Math.sin(walkState.yaw), -0.08, Math.cos(walkState.yaw)).normalize();

    if (viewMode === 'third') {
      const rightVec = new THREE.Vector3().crossVectors(lookDir, new THREE.Vector3(0, 1, 0)).normalize();
      const camPos = eyePos.clone()
        .addScaledVector(lookDir, -1.35)
        .addScaledVector(rightVec, -0.34)
        .add(new THREE.Vector3(0, 0.42, 0));
      camPos.x = THREE.MathUtils.clamp(camPos.x, -2.9, 2.9);
      camPos.y = THREE.MathUtils.clamp(camPos.y, 0.6, 2.75);
      camPos.z = THREE.MathUtils.clamp(camPos.z, -3.9, 3.9);
      const focusTarget = eyePos.clone().addScaledVector(rightVec, -0.12);
      startTransition(camPos, focusTarget, true, false);
    } else {
      const shortTarget = eyePos.clone().addScaledVector(lookDir, 0.015);
      startTransition(eyePos, shortTarget, true, true);
    }
  }

  const walkJoystick = document.getElementById('walk-joystick');
  const walkJoystickKnob = document.getElementById('walk-joystick-knob');
  const joyVec = { x: 0, y: 0 };
  let joyPointerId = null;

  function resetJoystick() {
    joyPointerId = null;
    joyVec.x = 0;
    joyVec.y = 0;
    if (walkJoystickKnob) {
      walkJoystickKnob.style.transform = 'translate(0, 0)';
    }
  }

  if (walkJoystick) {
    const maxR = 28;
    const updateJoy = (clientX, clientY) => {
      const rect = walkJoystick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joyVec.x = dx / maxR;
      joyVec.y = dy / maxR;
      if (walkJoystickKnob) {
        walkJoystickKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      }
    };

    walkJoystick.addEventListener('pointerdown', (e) => {
      joyPointerId = e.pointerId;
      walkJoystick.setPointerCapture?.(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    walkJoystick.addEventListener('pointermove', (e) => {
      if (joyPointerId !== e.pointerId) return;
      updateJoy(e.clientX, e.clientY);
    });
    walkJoystick.addEventListener('pointerup', (e) => {
      if (joyPointerId === e.pointerId) resetJoystick();
    });
    walkJoystick.addEventListener('pointercancel', resetJoystick);
  }

  function startWalking(spot = { x: -1.12, z: -2.15, lookAt: { x: 0.4, y: 1.4, z: 0.6 } }) {
    activeSeat = null;
    activePreset = null;
    walkState.active = true;
    walkState.x = spot.x;
    walkState.z = spot.z;
    walkState.targetX = null;
    walkState.targetZ = null;
    if (spot.lookAt) {
      walkState.yaw = Math.atan2(spot.lookAt.x - spot.x, spot.lookAt.z - spot.z);
    }
    if (walkJoystick) walkJoystick.hidden = false;
    setTargetFov(DEFAULT_FOV);
    applyWalkCamera();
    onWalkMove?.(walkState.x, walkState.z, walkState.yaw, false);
    onViewModeChange?.(viewMode, null);
    updateBadge('11room · Ходьба по кабінету');
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.remove('is-active');
    });
    onPresetChange?.(activePreset);
  }

  function stopWalking() {
    walkState.active = false;
    walkState.targetX = null;
    walkState.targetZ = null;
    resetJoystick();
    if (walkJoystick) walkJoystick.hidden = true;
    if (walkMarkerMesh) walkMarkerMesh.visible = false;
  }

  function sitAtSeat(seat) {
    if (!seat) return;
    stopWalking();
    activePreset = null;
    activeSeat = seat;
    setTargetFov(DEFAULT_FOV);
    applySeatCamera(seat);
    onViewModeChange?.(viewMode, activeSeat);
    updateBadge(`11room · ${seat.label}`);

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.remove('is-active');
    });
    onPresetChange?.(activePreset);
  }

  function setViewMode(mode) {
    viewMode = mode === 'third' ? 'third' : 'first';
    if (activeSeat) {
      applySeatCamera(activeSeat);
    } else if (walkState.active) {
      applyWalkCamera();
    }
    onViewModeChange?.(viewMode, activeSeat);
    return viewMode;
  }

  function focusBoardPointFromSeat(worldPoint) {
    if (!activeSeat) return;
    const eyePos = camera.position.clone();
    const dir = worldPoint.clone().sub(eyePos).normalize();
    const nextTarget = eyePos.clone().addScaledVector(dir, 0.25);

    transition = {
      toPos: eyePos,
      toTarget: nextTarget
    };

    // Перемикаємо наближення на екран/дошку (~2.2×) або назад до 1×
    setTargetFov(targetFov > 42 ? 28 : DEFAULT_FOV);
  }

  const screenWorldCenter = new THREE.Vector3(-0.65, 1.62, -3.605);
  function focusProjectionScreen() {
    if (projectionScreenMesh) {
      projectionScreenMesh.getWorldPosition(screenWorldCenter);
    }
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const toScreen = screenWorldCenter.clone().sub(camera.position).normalize();
    if (camDir.dot(toScreen) > 0.72) return false;

    if (activeSeat) {
      if (viewMode === 'third') {
        applySeatCamera(activeSeat);
      } else {
        const eyePos = camera.position.clone();
        const nextTarget = eyePos.clone().addScaledVector(toScreen, 0.015);
        startTransition(eyePos, nextTarget, true, true);
      }
      return true;
    }

    if (!walkState.active) {
      setPreset('board');
      return true;
    }
    return false;
  }

  // Швидкі ракурси
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setPreset(btn.dataset.preset);
    });
  });

  // Кнопки масштабування в HUD
  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', () => setTargetFov(targetFov - 12));
  }
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', () => setTargetFov(targetFov + 12));
  }
  if (zoomResetBtn) {
    zoomResetBtn.addEventListener('click', () => setTargetFov(DEFAULT_FOV));
  }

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

  // Колесо миші: оптичний зум, коли користувач сидить на місці
  domElement.addEventListener('wheel', (e) => {
    if (!activeSeat) return;
    e.preventDefault();
    setTargetFov(targetFov + e.deltaY * 0.035);
  }, { passive: false });

  // Сенсорний pinch-to-zoom (2 пальці) для смартфонів, коли користувач сидить на місці
  domElement.addEventListener('touchstart', (e) => {
    if (!activeSeat || e.touches.length !== 2) {
      pinchStartDist = null;
      return;
    }
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    pinchStartDist = Math.hypot(dx, dy);
    pinchStartFov = targetFov;
  }, { passive: true });

  domElement.addEventListener('touchmove', (e) => {
    if (!activeSeat || e.touches.length !== 2 || !pinchStartDist) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.hypot(dx, dy);
    if (dist > 10) {
      setTargetFov(pinchStartFov * (pinchStartDist / dist));
    }
  }, { passive: true });

  domElement.addEventListener('touchend', () => {
    pinchStartDist = null;
  });

  // Клік / тап по стільцю або по екрану/дошці (коли сидимо)
  function updatePointer(e) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function openStandModal(meta) {
    if (!standModal || !standModalImg || !standModalTitle) return;
    standModalTitle.textContent = meta.standTitle || 'Стенд';
    standModalImg.alt = meta.standTitle || 'Стенд';

    const loadedImg = meta.standMaterial?.map?.image;
    if (loadedImg && (loadedImg.complete === undefined || (loadedImg.complete && loadedImg.naturalWidth > 0))) {
      try {
        const c = document.createElement('canvas');
        c.width = loadedImg.naturalWidth || loadedImg.width;
        c.height = loadedImg.naturalHeight || loadedImg.height;
        c.getContext('2d').drawImage(loadedImg, 0, 0);
        standModalImg.src = c.toDataURL('image/webp', 0.92);
      } catch {
        if (meta.standImageUrl) standModalImg.src = meta.standImageUrl;
      }
    } else if (meta.standFallbackCanvas) {
      standModalImg.src = meta.standFallbackCanvas.toDataURL('image/png');
    } else if (meta.standImageUrl) {
      standModalImg.src = meta.standImageUrl;
    }
    standModal.hidden = false;
  }

  function closeStandModal() {
    if (!standModal) return;
    standModal.hidden = true;
  }

  if (standModalClose) {
    standModalClose.addEventListener('click', closeStandModal);
  }
  if (standModal) {
    standModal.addEventListener('click', (e) => {
      if (e.target === standModal) closeStandModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && standModal && !standModal.hidden) {
      closeStandModal();
    }
  });

  domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    transition = null;
  });

  let hoveredMesh = null;
  let hoveredOrigMat = null;
  let hoveredCloneMat = null;

  function clearHoverHighlight() {
    if (hoveredMesh && hoveredOrigMat) {
      hoveredMesh.material = hoveredOrigMat;
    }
    if (hoveredCloneMat) {
      hoveredCloneMat.dispose();
    }
    hoveredMesh = null;
    hoveredOrigMat = null;
    hoveredCloneMat = null;
    if (hoverTipEl) hoverTipEl.hidden = true;
  }

  function applyHoverHighlight(mesh) {
    if (hoveredMesh === mesh) return;
    clearHoverHighlight();
    if (!mesh?.material || !('emissive' in mesh.material)) return;
    hoveredMesh = mesh;
    hoveredOrigMat = mesh.material;
    hoveredCloneMat = mesh.material.clone();
    hoveredCloneMat.emissive.setHex(0x2a6a4e);
    hoveredCloneMat.emissiveIntensity = Math.max(mesh.material.emissiveIntensity || 0, 0.35);
    mesh.material = hoveredCloneMat;
  }

  domElement.addEventListener('pointerleave', clearHoverHighlight);

  domElement.addEventListener('pointermove', (e) => {
    const hoverTargets = [...staticHoverTargets, ...getAvatarHitMeshes()];
    if (!hoverTargets.length) return;
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hoverTargets, false);
    if (hits.length) {
      const obj = hits[0].object;
      let tipText = '';
      let shouldHighlight = false;

      if (obj.userData.avatarUid) {
        tipText = getAvatarHoverLabel?.(obj.userData.avatarUid) || '';
      } else if (obj.userData.isJournal) {
        tipText = '📒 Відкрити класний журнал';
        shouldHighlight = true;
      } else if (obj.userData.lightZone) {
        tipText = obj.userData.lightZone === 'front' ? '💡 Вимикач світла (передня зона)' : '💡 Вимикач світла (задня зона)';
        shouldHighlight = true;
      } else if (obj.userData.standId) {
        tipText = `🖼️ Стенд: ${obj.userData.standTitle || 'Переглянути'}`;
      } else if (obj.userData.decorLabel) {
        tipText = obj.userData.decorLabel;
      } else if (obj.userData.seatId) {
        const seat = seatMap.get(obj.userData.seatId);
        tipText = getSeatHoverLabel?.(seat) || (seat ? `🪑 Сісти: ${seat.label}` : '');
        shouldHighlight = true;
      } else if (obj === projectionScreenMesh && hasActiveProjection()) {
        if (activePreset !== 'board') {
          tipText = '📽️ Для керування екраном натисніть кнопку «Екран»';
        } else {
          tipText = '👁️ Показ веде вчитель';
        }
      } else if (obj === chalkboardMesh && hitTestChalkboard) {
        const hitRegion = hitTestChalkboard(hits[0].uv);
        if (hitRegion) {
          if (hitRegion.kind === 'classroom') {
            tipText = '📘 Відкрити домашнє завдання в Classroom ↗';
          } else if (hitRegion.kind === 'all_resources') {
            tipText = '📂 Показати всі матеріали на дошці';
          } else if (hitRegion.resource?.type === 'test') {
            tipText = `📝 Відкрити тест: ${hitRegion.label}`;
          } else {
            tipText = `📎 Відкрити матеріал: ${hitRegion.label}`;
          }
        } else if (activeSeat) {
          tipText = '🔍 Наблизити / віддалити дошку';
        }
      } else if (activeSeat && boardTargets.includes(obj)) {
        tipText = obj === projectionScreenMesh ? '🔍 Наблизити / віддалити екран' : '🔍 Наблизити / віддалити дошку';
      }

      if (tipText) {
        domElement.style.cursor = 'pointer';
        if (shouldHighlight) {
          applyHoverHighlight(obj);
        } else if (hoveredMesh && hoveredMesh !== obj) {
          clearHoverHighlight();
        }
        if (hoverTipEl) {
          hoverTipEl.textContent = tipText;
          hoverTipEl.hidden = false;
        }
        return;
      }
    }
    clearHoverHighlight();
    domElement.style.cursor = 'grab';
  });

  domElement.addEventListener('pointerup', (e) => {
    if (!pointerDownPos) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;

    if (Math.hypot(dx, dy) > 6) return;

    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    // Клік по 3D-аватару (симуляція мікрофона для вчителя)
    const avatarMeshes = getAvatarHitMeshes();
    if (avatarMeshes.length && onAvatarClick) {
      const avHits = raycaster.intersectObjects(avatarMeshes, false);
      if (avHits.length) {
        onAvatarClick(avHits[0].object.userData.avatarUid);
        return;
      }
    }

    // Клік по класному журналу на столі вчителя
    if (journalMeshes.length && onOpenJournal) {
      const journalHits = raycaster.intersectObjects(journalMeshes, false);
      if (journalHits.length) {
        onOpenJournal();
        return;
      }
    }

    // Клік по вимикачу світла (передня / задня зона)
    if (switchMeshes.length && toggleLightZone) {
      const switchHits = raycaster.intersectObjects(switchMeshes, false);
      if (switchHits.length) {
        const zone = switchHits[0].object.userData.lightZone;
        const state = toggleLightZone(zone);
        if (state) {
          const f = state.front ? 'вкл' : 'викл';
          const b = state.back ? 'вкл' : 'викл';
          updateBadge(`11room · Світло: перед ${f}, зад ${b}`);
        }
        return;
      }
    }

    // Клік по стенду — відкриває детальний перегляд
    if (standMeshes.length) {
      const standHits = raycaster.intersectObjects(standMeshes, false);
      if (standHits.length) {
        openStandModal(standHits[0].object.userData);
        return;
      }
    }

    // Клік по кнопці/посиланню на зеленій дошці
    if (chalkboardMesh && hitTestChalkboard && onChalkboardLinkClick) {
      const cbHits = raycaster.intersectObject(chalkboardMesh, false);
      if (cbHits.length) {
        const hitRegion = hitTestChalkboard(cbHits[0].uv);
        if (hitRegion) {
          onChalkboardLinkClick(hitRegion);
          return;
        }
      }
    }

    // Якщо сидимо й клікнули на екран або дошку — наближаємо/віддаляємо з місця
    if (activeSeat && boardTargets.length) {
      const boardHits = raycaster.intersectObjects(boardTargets, false);
      if (boardHits.length) {
        focusBoardPointFromSeat(boardHits[0].point);
        return;
      }
    }

    // Клік по будь-якому стільцю з перевіркою ролі та зайнятості
    if (chairMeshes.length) {
      const chairHits = raycaster.intersectObjects(chairMeshes, false);
      if (chairHits.length) {
        const seatId = chairHits[0].object.userData.seatId;
        const seat = seatMap.get(seatId);
        if (seat) {
          if (onSeatSelect) {
            const res = onSeatSelect(seat);
            if (res && res.ok === false) {
              if (res.reason) showToast(res.reason);
              return;
            }
          }
          sitAtSeat(seat);
          return;
        }
      }
    }

    // Клік по підлозі в режимі ходьби викладача
    if (walkState.active && floorMesh) {
      const floorHits = raycaster.intersectObject(floorMesh, false);
      if (floorHits.length) {
        const pt = floorHits[0].point;
        walkState.targetX = THREE.MathUtils.clamp(pt.x, -2.84, 2.84);
        walkState.targetZ = THREE.MathUtils.clamp(pt.z, -3.92, 3.92);
        if (walkMarkerMesh) {
          walkMarkerMesh.position.set(walkState.targetX, 0.014, walkState.targetZ);
          walkMarkerMesh.visible = true;
        }
      }
    }
  });

  // Клавіатура: WASD / Стрілки для вільного пересування по кабінету
  const MOVE_KEY_CODES = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD',
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
  ]);
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    keys.add(e.code);
    if (MOVE_KEY_CODES.has(e.code) && !walkState.active && !canFreeRoam() && onBlockedMove) {
      onBlockedMove();
    }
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
  updateZoomLabel();

  return {
    controls,
    setPreset,
    getActivePreset: () => activePreset,
    sitAtSeat,
    startWalking,
    stopWalking,
    isWalkingMode: () => walkState.active,
    setViewMode,
    getViewMode: () => viewMode,
    showToast,
    setTargetFov,
    focusProjectionScreen,
    update(delta) {
      // Плавне оптичне масштабування (FOV)
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        const ft = 1 - Math.exp(-10 * delta);
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, ft);
        camera.updateProjectionMatrix();
      } else if (camera.fov !== targetFov) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      // Пропорційна чутливість обертання при наближенні
      controls.rotateSpeed = 0.75 * (camera.fov / DEFAULT_FOV);

      // Плавний переліт до ракурсу або місця
      if (transition) {
        const t = 1 - Math.exp(-8 * delta);
        camera.position.lerp(transition.toPos, t);
        controls.target.lerp(transition.toTarget, t);
        if (
          camera.position.distanceTo(transition.toPos) < 0.015 &&
          controls.target.distanceTo(transition.toTarget) < 0.015
        ) {
          camera.position.copy(transition.toPos);
          controls.target.copy(transition.toTarget);
          transition = null;
        }
      }

      // Рух з клавіатури (WASD / Стрілки) або до клікнутої точки в режимі ходьби викладача
      moveVec.set(0, 0, 0);
      const hasMoveKey =
        keys.has('KeyW') || keys.has('ArrowUp') ||
        keys.has('KeyS') || keys.has('ArrowDown') ||
        keys.has('KeyA') || keys.has('ArrowLeft') ||
        keys.has('KeyD') || keys.has('ArrowRight');

      if (walkState.active) {
        let isMoving = false;
        const hasJoy = Math.hypot(joyVec.x, joyVec.y) > 0.12;
        const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
        const speed = sprint ? 3.4 : 2.2;

        if (hasMoveKey || hasJoy) {
          walkState.targetX = null;
          walkState.targetZ = null;
          if (walkMarkerMesh) walkMarkerMesh.visible = false;
          transition = null;

          camera.getWorldDirection(forward);
          forward.y = 0;
          forward.normalize();
          right.crossVectors(forward, camera.up).normalize();

          if (keys.has('KeyW') || keys.has('ArrowUp')) moveVec.add(forward);
          if (keys.has('KeyS') || keys.has('ArrowDown')) moveVec.sub(forward);
          if (keys.has('KeyD') || keys.has('ArrowRight')) moveVec.add(right);
          if (keys.has('KeyA') || keys.has('ArrowLeft')) moveVec.sub(right);
          if (hasJoy) {
            moveVec.addScaledVector(forward, -joyVec.y);
            moveVec.addScaledVector(right, joyVec.x);
          }

          if (moveVec.lengthSq() > 0) {
            moveVec.normalize().multiplyScalar(speed * delta);
            isMoving = true;
            walkState.yaw = Math.atan2(moveVec.x, moveVec.z);
          }
        } else if (walkState.targetX !== null && walkState.targetZ !== null) {
          const dxT = walkState.targetX - walkState.x;
          const dzT = walkState.targetZ - walkState.z;
          const dist = Math.hypot(dxT, dzT);
          if (dist < 0.08) {
            walkState.targetX = null;
            walkState.targetZ = null;
            if (walkMarkerMesh) walkMarkerMesh.visible = false;
          } else {
            const step = Math.min(dist, speed * delta);
            moveVec.set((dxT / dist) * step, 0, (dzT / dist) * step);
            isMoving = true;
            walkState.yaw = Math.atan2(dxT, dzT);
            if (walkMarkerMesh) {
              const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.14;
              walkMarkerMesh.scale.set(pulse, pulse, 1);
            }
          }
        }

        if (isMoving) {
          const prevX = walkState.x;
          const prevZ = walkState.z;
          if (!isBlocked(walkState.x + moveVec.x, walkState.z)) {
            walkState.x += moveVec.x;
          }
          if (!isBlocked(walkState.x, walkState.z + moveVec.z)) {
            walkState.z += moveVec.z;
          }
          const movedX = walkState.x - prevX;
          const movedZ = walkState.z - prevZ;
          if (Math.hypot(movedX, movedZ) > 0.0005) {
            camera.position.x += movedX;
            camera.position.z += movedZ;
            controls.target.x += movedX;
            controls.target.z += movedZ;
            onWalkMove?.(walkState.x, walkState.z, walkState.yaw, true);
          } else {
            walkState.targetX = null;
            walkState.targetZ = null;
            onWalkMove?.(walkState.x, walkState.z, walkState.yaw, false);
          }
        } else {
          onWalkMove?.(walkState.x, walkState.z, walkState.yaw, false);
        }
      } else if (hasMoveKey && canFreeRoam()) {
        if (activePreset !== null) {
          activePreset = null;
          document.querySelectorAll('[data-preset]').forEach((btn) => btn.classList.remove('is-active'));
          controls.enableRotate = true;
          controls.enablePan = true;
          controls.enableZoom = true;
          onPresetChange?.(null);
        }
        if (activeSeat) {
          activeSeat = null;
          controls.minDistance = 0.5;
          controls.maxDistance = 10.5;
          controls.enableRotate = true;
          controls.enablePan = true;
          controls.enableZoom = true;
          setTargetFov(DEFAULT_FOV);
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
      } else if (hasMoveKey && onBlockedMove) {
        onBlockedMove();
      }

      controls.update();

      // Передаємо напрямок камери для плавного обертання аватара в 3-й особі
      if (!transition && (walkState.active || activeSeat)) {
        camera.getWorldDirection(forward);
        const camYaw = Math.atan2(forward.x, forward.z);
        const camPitch = -Math.asin(THREE.MathUtils.clamp(forward.y, -0.8, 0.8));

        if (walkState.active && viewMode === 'third' && walkState.targetX === null && !hasMoveKey && Math.hypot(joyVec.x, joyVec.y) <= 0.12) {
          // Плавно повертаємо тіло викладача слідом за камерою
          let diff = camYaw - walkState.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          walkState.yaw += diff * (1 - Math.exp(-10 * delta));
          onWalkMove?.(walkState.x, walkState.z, walkState.yaw, false);
        }

        onCameraLook?.(camYaw, camPitch, {
          isSeated: Boolean(activeSeat),
          isWalking: walkState.active,
          isThirdPerson: viewMode === 'third'
        });
      }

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
