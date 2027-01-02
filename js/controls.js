import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const DEFAULT_FOV = 62;
const MIN_FOV = 25;
const MAX_FOV = DEFAULT_FOV;

const ROOM_BOUNDS = {
  minX: -2.85,
  maxX: 2.85,
  minY: 0.35,
  maxY: 2.65,
  minZ: -3.95,
  maxZ: 3.95
};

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
    bookMeshes = [],
    floorMesh = null,
    walkMarkerMesh = null,
    colliders = [],
    canFreeRoam = () => true,
    getAvatarHitMeshes = () => [],
    getSeatHoverLabel = null,
    getAvatarHoverLabel = null,
    toggleLightZone = null,
    onOpenJournal = null,
    onOpenBook = null,
    onSeatSelect = null,
    onStandUp = null,
    onWalkMove = null,
    onCameraLook = null,
    onPresetSelect = null,
    onPresetChange = null,
    onAvatarClick = null,
    onViewModeChange = null,
    onBoardFocusChange = null,
    chalkboardMesh = null,
    projectionScreenMesh = null,
    hasActiveProjection = () => false,
    hitTestChalkboard = null,
    onChalkboardLinkClick = null,
    onOpenBoardModal = null,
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
  const staticHoverTargets = [...chairMeshes, ...standMeshes, ...switchMeshes, ...journalMeshes, ...bookMeshes, ...decorMeshes, ...boardTargets];

  let activeSeat = null;
  let activePreset = 'overview';
  let viewMode = 'third'; // 'first' | 'third'
  let seatScreenFocused = false;
  let lastFocusedMesh = null;
  let transition = null;
  let targetFov = DEFAULT_FOV;
  let pinchStartDist = null;
  let pinchStartFov = DEFAULT_FOV;
  let toastTimer = null;

  const tmpDir = new THREE.Vector3();
  const tmpBox = new THREE.Box3();
  const tmpCenter = new THREE.Vector3();
  const tmpSize = new THREE.Vector3();
  const tmpCorners = Array.from({ length: 4 }, () => new THREE.Vector3());

  function clampRoomPos(v) {
    v.x = THREE.MathUtils.clamp(v.x, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
    v.y = THREE.MathUtils.clamp(v.y, ROOM_BOUNDS.minY, ROOM_BOUNDS.maxY);
    v.z = THREE.MathUtils.clamp(v.z, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ);
    return v;
  }

  function wrapAngle(rad) {
    let a = rad;
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function dirToYawPitch(dir) {
    const horiz = Math.hypot(dir.x, dir.z);
    return {
      yaw: Math.atan2(dir.x, dir.z),
      pitch: Math.atan2(dir.y, Math.max(1e-5, horiz))
    };
  }

  function yawPitchToDir(yaw, pitch, out = new THREE.Vector3()) {
    const cp = Math.cos(pitch);
    return out.set(Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp).normalize();
  }

  function syncOrbitControlsHard() {
    const prevDamp = controls.enableDamping;
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = prevDamp;
  }

  function cancelFocusAnim() {
    if (!transition) return;
    const finalDist = THREE.MathUtils.clamp(
      transition.curOrbitDist,
      controls.minDistance,
      controls.maxDistance
    );
    yawPitchToDir(transition.curYaw, transition.curPitch, tmpDir);
    controls.target.copy(camera.position).addScaledVector(tmpDir, finalDist);
    camera.lookAt(controls.target);
    transition = null;
    syncOrbitControlsHard();
  }

  function getObjectFrameData(mesh, rightHalfOnly = false) {
    if (!mesh) {
      tmpCenter.set(-0.65, 1.62, -3.605);
      tmpSize.set(1.8, 1.35, 0.02);
    } else {
      mesh.updateWorldMatrix(true, false);
      if (!mesh.geometry?.boundingBox) {
        mesh.geometry?.computeBoundingBox?.();
      }
      if (mesh.geometry?.boundingBox) {
        tmpBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
      } else {
        tmpBox.setFromObject(mesh);
      }
      tmpBox.getCenter(tmpCenter);
      tmpBox.getSize(tmpSize);

      if (rightHalfOnly) {
        // Ліва половина зеленої дошки перекрита екраном проєктора, фокусуємо видиму праву частину
        const minX = tmpCenter.x;
        const maxX = tmpBox.max.x;
        tmpCenter.x = (minX + maxX) * 0.5;
        tmpSize.x = maxX - minX;
      }
    }
    const hw = tmpSize.x * 0.5;
    const hh = tmpSize.y * 0.5;
    const topPad = mesh === projectionScreenMesh ? 0.06 : 0;
    tmpCorners[0].set(tmpCenter.x - hw, tmpCenter.y + hh + topPad, tmpCenter.z);
    tmpCorners[1].set(tmpCenter.x + hw, tmpCenter.y + hh + topPad, tmpCenter.z);
    tmpCorners[2].set(tmpCenter.x - hw, tmpCenter.y - hh, tmpCenter.z);
    tmpCorners[3].set(tmpCenter.x + hw, tmpCenter.y - hh, tmpCenter.z);
    return { center: tmpCenter.clone(), size: tmpSize.clone(), corners: tmpCorners.map((c) => c.clone()) };
  }

  function computeFitFov(corners, center, camPos, minFov = 26, maxFov = DEFAULT_FOV, margin = 0.78) {
    const fwd = center.clone().sub(camPos).normalize();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const rightAxis = new THREE.Vector3().crossVectors(fwd, worldUp);
    if (rightAxis.lengthSq() < 1e-6) rightAxis.set(1, 0, 0);
    else rightAxis.normalize();
    const upAxis = new THREE.Vector3().crossVectors(rightAxis, fwd).normalize();

    let maxTanHalf = 0;
    const rel = new THREE.Vector3();
    const aspect = Math.max(0.35, camera.aspect || 1);
    for (const c of corners) {
      rel.copy(c).sub(camPos);
      const zCam = rel.dot(fwd);
      if (zCam <= 0.15) continue;
      const xCam = Math.abs(rel.dot(rightAxis));
      const yCam = Math.abs(rel.dot(upAxis));
      const tanY = yCam / (zCam * margin);
      const tanX = xCam / (zCam * aspect * margin);
      if (tanY > maxTanHalf) maxTanHalf = tanY;
      if (tanX > maxTanHalf) maxTanHalf = tanX;
    }
    if (maxTanHalf <= 0) return DEFAULT_FOV;
    const fitDeg = THREE.MathUtils.radToDeg(2 * Math.atan(maxTanHalf));
    return THREE.MathUtils.clamp(fitDeg, minFov, maxFov);
  }

  function getBoardCameraDistance() {
    const { size } = getObjectFrameData(projectionScreenMesh, false);
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(DEFAULT_FOV * 0.5));
    const aspect = Math.max(0.36, camera.aspect || 1);
    const isPortrait = aspect < 1.0;
    const isCompactLandscape = window.innerHeight <= 540 && aspect >= 1.2;
    const hMargin = isPortrait ? 0.72 : (isCompactLandscape ? 0.72 : 0.75);
    const wMargin = isPortrait ? 0.90 : 0.86;
    const distForH = (size.y * 0.5) / (tanHalf * hMargin);
    const distForW = (size.x * 0.5) / (tanHalf * aspect * wMargin);
    return THREE.MathUtils.clamp(Math.max(distForH, distForW), 1.32, 3.6);
  }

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
    const safePos = clampRoomPos(toPos.clone());
    const desiredDir = toTarget.clone().sub(safePos);
    if (desiredDir.lengthSq() < 1e-6) desiredDir.set(0, 0, -1);
    desiredDir.normalize();

    const { yaw: targetYaw, pitch: targetPitch } = dirToYawPitch(desiredDir);
    camera.getWorldDirection(tmpDir);
    const { yaw: curYaw, pitch: curPitch } = dirToYawPitch(tmpDir);

    controls.minDistance = seated ? (firstPerson ? 0.01 : 0.25) : 0.5;
    controls.maxDistance = seated ? (firstPerson ? 0.02 : 3.6) : 12.0;
    controls.maxPolarAngle = seated ? (firstPerson ? Math.PI * 0.85 : Math.PI * 0.62) : Math.PI * 0.54;
    controls.enableRotate = !screenLocked;
    controls.enablePan = !seated && !screenLocked;
    controls.enableZoom = !seated && !screenLocked;

    const rawOrbitDist = seated && firstPerson ? 0.015 : Math.max(0.25, safePos.distanceTo(toTarget));
    const curOrbitDist = Math.max(0.015, camera.position.distanceTo(controls.target));

    transition = {
      toPos: safePos,
      targetYaw,
      targetPitch: THREE.MathUtils.clamp(targetPitch, -1.35, 1.35),
      curYaw,
      curPitch,
      orbitDist: THREE.MathUtils.clamp(rawOrbitDist, controls.minDistance, controls.maxDistance),
      curOrbitDist
    };
  }

  function setPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;

    stopWalking();
    seatScreenFocused = false;
    lastFocusedMesh = null;
    onBoardFocusChange?.(false);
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
    } else if (name === 'board') {
      activeSeat = null;
      updateBadge(DEFAULT_BADGE);
      const { center } = getObjectFrameData(projectionScreenMesh, false);
      const dist = getBoardCameraDistance();
      const boardPos = clampRoomPos(new THREE.Vector3(center.x, center.y, center.z + dist));
      startTransition(boardPos, center, false, false, true);
    } else {
      activeSeat = null;
      updateBadge(DEFAULT_BADGE);
      startTransition(preset.position, preset.target, false, false, false);
    }

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    });
    onPresetChange?.(activePreset);
  }

  function applySeatCamera(seat) {
    if (!seat) return;
    const eyeY = seat.position.y + 0.74;
    const eyePos = clampRoomPos(new THREE.Vector3(seat.position.x, eyeY, seat.position.z));
    const lookDir = new THREE.Vector3(
      seat.lookAt.x - eyePos.x,
      seat.lookAt.y - eyePos.y,
      seat.lookAt.z - eyePos.z
    ).normalize();

    if (viewMode === 'third') {
      const rightVec = new THREE.Vector3().crossVectors(lookDir, new THREE.Vector3(0, 1, 0)).normalize();
      const camPos = clampRoomPos(
        eyePos.clone()
          .addScaledVector(lookDir, -1.25)
          .addScaledVector(rightVec, -0.34)
          .add(new THREE.Vector3(0, 0.46, 0))
      );
      startTransition(camPos, eyePos, true, false);
    } else {
      const shortTarget = eyePos.clone().addScaledVector(lookDir, 0.015);
      startTransition(eyePos, shortTarget, true, true);
    }
  }

  function applyWalkCamera() {
    const eyePos = clampRoomPos(new THREE.Vector3(walkState.x, 1.56, walkState.z));
    const lookDir = new THREE.Vector3(Math.sin(walkState.yaw), -0.08, Math.cos(walkState.yaw)).normalize();

    if (viewMode === 'third') {
      const rightVec = new THREE.Vector3().crossVectors(lookDir, new THREE.Vector3(0, 1, 0)).normalize();
      const camPos = clampRoomPos(
        eyePos.clone()
          .addScaledVector(lookDir, -1.35)
          .addScaledVector(rightVec, -0.34)
          .add(new THREE.Vector3(0, 0.42, 0))
      );
      startTransition(camPos, eyePos, true, false);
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
    seatScreenFocused = false;
    lastFocusedMesh = null;
    onBoardFocusChange?.(false);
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
    seatScreenFocused = false;
    lastFocusedMesh = null;
    onBoardFocusChange?.(false);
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
    seatScreenFocused = false;
    lastFocusedMesh = null;
    onBoardFocusChange?.(false);
    if (activeSeat) {
      applySeatCamera(activeSeat);
    } else if (walkState.active) {
      applyWalkCamera();
    }
    onViewModeChange?.(viewMode, activeSeat);
    return viewMode;
  }

  function focusBoardFromSeat(targetMesh) {
    if (!activeSeat || !targetMesh) return;
    const isChalk = targetMesh === chalkboardMesh;
    const { center, corners } = getObjectFrameData(targetMesh, isChalk);

    camera.getWorldDirection(tmpDir);
    const toTarget = center.clone().sub(camera.position).normalize();
    const alreadyCentered = tmpDir.dot(toTarget) > 0.88;

    if (seatScreenFocused && lastFocusedMesh === targetMesh && alreadyCentered && targetFov < DEFAULT_FOV - 3) {
      seatScreenFocused = false;
      lastFocusedMesh = null;
      onBoardFocusChange?.(false);
      setTargetFov(DEFAULT_FOV);
      applySeatCamera(activeSeat);
      return;
    }

    seatScreenFocused = true;
    lastFocusedMesh = targetMesh;
    onBoardFocusChange?.(true);

    // Ставимо камеру точно на позицію очей сидячого користувача, щоб власна голова не заважала огляду
    const eyePos = clampRoomPos(
      new THREE.Vector3(activeSeat.position.x, activeSeat.position.y + 0.74, activeSeat.position.z)
    );
    const fitFov = computeFitFov(corners, center, eyePos, 26, DEFAULT_FOV, 0.78);
    setTargetFov(fitFov);
    startTransition(eyePos, center, true, true, false);
  }

  function focusProjectionScreen() {
    const { center } = getObjectFrameData(projectionScreenMesh, false);
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const toScreen = center.clone().sub(camera.position).normalize();
    if (camDir.dot(toScreen) > 0.72) return false;

    if (activeSeat) {
      if (viewMode === 'third' && !seatScreenFocused) {
        applySeatCamera(activeSeat);
      } else {
        const eyePos = clampRoomPos(
          new THREE.Vector3(activeSeat.position.x, activeSeat.position.y + 0.74, activeSeat.position.z)
        );
        startTransition(eyePos, center, true, true, false);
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
    cancelFocusAnim();
    if (!activeSeat) return;
    e.preventDefault();
    setTargetFov(targetFov + e.deltaY * 0.035);
  }, { passive: false, capture: true });

  // Сенсорний pinch-to-zoom (2 пальці) для смартфонів, коли користувач сидить на місці
  domElement.addEventListener('touchstart', (e) => {
    cancelFocusAnim();
    if (!activeSeat || e.touches.length !== 2) {
      pinchStartDist = null;
      return;
    }
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    pinchStartDist = Math.hypot(dx, dy);
    pinchStartFov = targetFov;
  }, { passive: true, capture: true });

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
    cancelFocusAnim();
  }, { capture: true });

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
      } else if (obj.userData.bookId) {
        tipText = `📖 Підручник: ${obj.userData.bookTitle || 'Читати'}`;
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
        } else if (onOpenBoardModal) {
          tipText = '📋 Відкрити вікно дошки';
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

    if (Math.hypot(dx, dy) > 5) return;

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

    // Клік по підручнику на настінній полиці (доступно в усіх режимах)
    if (bookMeshes.length && onOpenBook) {
      const bookHits = raycaster.intersectObjects(bookMeshes, false);
      if (bookHits.length) {
        onOpenBook(bookHits[0].object.userData.bookId);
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
        if (!activeSeat && onOpenBoardModal) {
          onOpenBoardModal();
          return;
        }
      }
    }

    // Якщо сидимо й клікнули на екран або дошку — плавно центруємо й масштабуємо з місця
    if (activeSeat && boardTargets.length) {
      const boardHits = raycaster.intersectObjects(boardTargets, false);
      if (boardHits.length) {
        focusBoardFromSeat(boardHits[0].object);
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
    getViewSnapshot() {
      return {
        activePreset,
        viewMode,
        targetFov,
        seatScreenFocused,
        walk: walkState.active ? { x: walkState.x, z: walkState.z, yaw: walkState.yaw } : null,
        cameraPos: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
        cameraTarget: { x: controls.target.x, y: controls.target.y, z: controls.target.z }
      };
    },
    restoreViewSnapshot(snap) {
      if (!snap || typeof snap !== 'object') return;
      if (snap.viewMode === 'first' || snap.viewMode === 'third') {
        viewMode = snap.viewMode;
      }
      if (snap.activePreset && PRESETS[snap.activePreset]) {
        setPreset(snap.activePreset);
        if (transition) {
          camera.position.copy(transition.toPos);
          yawPitchToDir(transition.targetYaw, transition.targetPitch, tmpDir);
          controls.target.copy(camera.position).addScaledVector(tmpDir, transition.orbitDist);
          camera.lookAt(controls.target);
          transition = null;
          syncOrbitControlsHard();
        }
      } else if (snap.walk && typeof snap.walk.x === 'number' && typeof snap.walk.z === 'number') {
        startWalking({ x: snap.walk.x, z: snap.walk.z });
        if (typeof snap.walk.yaw === 'number') walkState.yaw = snap.walk.yaw;
        applyWalkCamera();
        if (transition) {
          camera.position.copy(transition.toPos);
          yawPitchToDir(transition.targetYaw, transition.targetPitch, tmpDir);
          controls.target.copy(camera.position).addScaledVector(tmpDir, transition.orbitDist);
          camera.lookAt(controls.target);
          transition = null;
          syncOrbitControlsHard();
        }
      } else if (snap.cameraPos && snap.cameraTarget) {
        transition = null;
        seatScreenFocused = Boolean(snap.seatScreenFocused);
        if (!activeSeat) {
          activePreset = null;
          document.querySelectorAll('[data-preset]').forEach((btn) => btn.classList.remove('is-active'));
        }
        camera.position.set(snap.cameraPos.x, snap.cameraPos.y, snap.cameraPos.z);
        clampRoomPos(camera.position);
        controls.target.set(snap.cameraTarget.x, snap.cameraTarget.y, snap.cameraTarget.z);
        const seated = Boolean(activeSeat);
        const firstPerson = seated && viewMode === 'first' && !seatScreenFocused;
        controls.minDistance = seated ? (firstPerson ? 0.01 : 0.25) : 0.5;
        controls.maxDistance = seated ? (firstPerson ? 0.02 : 3.6) : 12.0;
        controls.maxPolarAngle = seated ? (firstPerson ? Math.PI * 0.85 : Math.PI * 0.62) : Math.PI * 0.54;
        controls.enableRotate = true;
        controls.enablePan = !seated;
        controls.enableZoom = !seated;
        syncOrbitControlsHard();
        onBoardFocusChange?.(seatScreenFocused);
      }
      if (typeof snap.targetFov === 'number' && Number.isFinite(snap.targetFov)) {
        setTargetFov(snap.targetFov);
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      onViewModeChange?.(viewMode, activeSeat);
      onPresetChange?.(activePreset);
    },
    handleResize() {
      if (activePreset === 'board') {
        const { center } = getObjectFrameData(projectionScreenMesh, false);
        const dist = getBoardCameraDistance();
        const boardPos = clampRoomPos(new THREE.Vector3(center.x, center.y, center.z + dist));
        startTransition(boardPos, center, false, false, true);
      }
    },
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

      // Плавний переліт до ракурсу або місця за (pos, yaw, pitch) без конфлікту з OrbitControls
      if (transition) {
        const t = 1 - Math.exp(-9 * delta);
        camera.position.lerp(transition.toPos, t);
        clampRoomPos(camera.position);

        const dYaw = wrapAngle(transition.targetYaw - transition.curYaw);
        const dPitch = transition.targetPitch - transition.curPitch;
        transition.curYaw = wrapAngle(transition.curYaw + dYaw * t);
        transition.curPitch = THREE.MathUtils.clamp(transition.curPitch + dPitch * t, -1.35, 1.35);
        transition.curOrbitDist = THREE.MathUtils.lerp(transition.curOrbitDist, transition.orbitDist, t);

        yawPitchToDir(transition.curYaw, transition.curPitch, tmpDir);
        controls.target.copy(camera.position).addScaledVector(tmpDir, transition.curOrbitDist);
        camera.lookAt(controls.target);

        if (
          camera.position.distanceTo(transition.toPos) < 0.01 &&
          Math.abs(dYaw) < 0.004 &&
          Math.abs(dPitch) < 0.004 &&
          Math.abs(transition.curOrbitDist - transition.orbitDist) < 0.01
        ) {
          camera.position.copy(transition.toPos);
          yawPitchToDir(transition.targetYaw, transition.targetPitch, tmpDir);
          controls.target.copy(camera.position).addScaledVector(tmpDir, transition.orbitDist);
          camera.lookAt(controls.target);
          transition = null;
          syncOrbitControlsHard();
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
          cancelFocusAnim();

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
          seatScreenFocused = false;
          lastFocusedMesh = null;
          onBoardFocusChange?.(false);
          controls.minDistance = 0.5;
          controls.maxDistance = 10.5;
          controls.maxPolarAngle = Math.PI * 0.54;
          controls.enableRotate = true;
          controls.enablePan = true;
          controls.enableZoom = true;
          setTargetFov(DEFAULT_FOV);
          updateBadge(DEFAULT_BADGE);
        }
        cancelFocusAnim();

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

      if (!transition) {
        controls.update();
      }

      // Передаємо напрямок камери для плавного обертання аватара в 3-й особі
      if (!transition && (walkState.active || activeSeat)) {
        camera.getWorldDirection(forward);
        const camYaw = Math.atan2(forward.x, forward.z);
        const camPitch = -Math.asin(THREE.MathUtils.clamp(forward.y, -0.8, 0.8));

        if (walkState.active && viewMode === 'third' && walkState.targetX === null && !hasMoveKey && Math.hypot(joyVec.x, joyVec.y) <= 0.12) {
          // Плавно повертаємо тіло викладача слідом за камерою
          const diff = wrapAngle(camYaw - walkState.yaw);
          walkState.yaw += diff * (1 - Math.exp(-10 * delta));
          onWalkMove?.(walkState.x, walkState.z, walkState.yaw, false);
        }

        onCameraLook?.(camYaw, camPitch, {
          isSeated: Boolean(activeSeat),
          isWalking: walkState.active,
          isThirdPerson: viewMode === 'third' && !seatScreenFocused
        });
      }

      // Утримуємо камеру та ціль у межах кабінету (відступ >= 0.25 м від стін, підлоги й стелі)
      clampRoomPos(camera.position);

      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -3.05, 3.05);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.2, 2.55);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -4.15, 4.15);
    }
  };
}
