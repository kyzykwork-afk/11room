import * as THREE from 'three';

const PROFILE_STORAGE_KEY = '11room_profile_v1';

export function createDefaultProfile() {
  return {
    uid: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    displayName: '',
    accountName: '',
    role: 'student',
    gender: 'neutral',
    ageGroup: 'teen',
    skinColor: '#f1c29b',
    topColor: '#2e7d57',
    pantsColor: '#2f3e4e',
    hairStyle: 'short',
    hairColor: '#3b281e',
    accessory: 'none'
  };
}

export function loadSavedProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return { ...createDefaultProfile(), ...parsed };
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ігноруємо помилки localStorage
  }
}

/**
 * Створює CanvasTexture-спрайт для підпису імені над головою аватара.
 */
function createNameplateSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.62, 0.16, 1);

  function draw({ name, role, handRaised, speaking }) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const prefix = handRaised ? '✋ ' : (speaking ? '🎤 ' : '');
    const roleTag = role === 'teacher' ? ' · Вчитель' : '';
    const label = `${prefix}${name || 'Учень'}${roleTag}`;

    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    const textW = Math.min(440, ctx.measureText(label).width);
    const pillW = Math.max(150, textW + 44);
    const pillH = 60;
    const x = (canvas.width - pillW) / 2;
    const y = (canvas.height - pillH) / 2;

    // Фон плашки
    ctx.fillStyle = speaking
      ? 'rgba(13, 74, 58, 0.92)'
      : role === 'teacher'
        ? 'rgba(110, 32, 30, 0.88)'
        : 'rgba(18, 28, 24, 0.84)';
    ctx.beginPath();
    ctx.roundRect(x, y, pillW, pillH, 28);
    ctx.fill();

    // Рамка (яскрава бірюзово-зелена при активному мікрофоні)
    ctx.lineWidth = speaking ? 5 : 3;
    ctx.strokeStyle = speaking
      ? '#34f5c5'
      : handRaised
        ? '#ffd54f'
        : role === 'teacher'
          ? '#ff8a80'
          : 'rgba(255, 255, 255, 0.35)';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1, pillW - 24);

    tex.needsUpdate = true;
  }

  return { sprite, draw, dispose: () => { tex.dispose(); mat.dispose(); } };
}

/**
 * Конструктор легкого Low-Poly 3D-аватара (до 30 аватарів одночасно без втрати FPS).
 *
 * @param {object} profile
 */
export function createAvatar(profile) {
  const p = { ...createDefaultProfile(), ...profile };
  const root = new THREE.Group();

  const scaleByAge = p.ageGroup === 'teen' ? 0.94 : p.ageGroup === 'adult' ? 1.06 : 1.0;
  const shoulderW = p.gender === 'male' ? 0.35 : p.gender === 'female' ? 0.29 : 0.32;
  const waistW = p.gender === 'female' ? 0.21 : 0.24;

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scaleByAge);
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: p.skinColor, roughness: 0.72 });
  const topMat = new THREE.MeshStandardMaterial({ color: p.topColor, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: p.pantsColor, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#202428', roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: p.hairColor, roughness: 0.78 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1b1e22', roughness: 0.5 });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#3949ab', roughness: 0.5 });

  const disposables = [skinMat, topMat, pantsMat, shoeMat, hairMat, darkMat, accentMat];
  const hitMeshes = [];
  const tagHit = (mesh) => {
    mesh.userData.avatarUid = p.uid;
    hitMeshes.push(mesh);
  };

  // --- Таз і ноги (кожна нога має верхню та нижню частини для посадки під 90°) ---
  const hipPivot = new THREE.Group();
  hipPivot.position.set(0, 0.78, 0);
  bodyGroup.add(hipPivot);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(waistW, 0.12, 0.17), pantsMat);
  pelvis.position.set(0, 0.04, 0);
  pelvis.castShadow = true;
  tagHit(pelvis);
  hipPivot.add(pelvis);

  function buildLeg(offsetX) {
    const thighPivot = new THREE.Group();
    thighPivot.position.set(offsetX, 0, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.36, 8), pantsMat);
    thigh.position.set(0, -0.18, 0);
    thigh.castShadow = true;
    thighPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.36, 0);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.36, 8), pantsMat);
    shin.position.set(0, -0.18, 0);
    shin.castShadow = true;
    kneePivot.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.15), shoeMat);
    shoe.position.set(0, -0.39, 0.03);
    shoe.castShadow = true;
    kneePivot.add(shoe);

    thighPivot.add(kneePivot);
    hipPivot.add(thighPivot);
    return { thighPivot, kneePivot };
  }

  const leftLeg = buildLeg(-0.075);
  const rightLeg = buildLeg(0.075);

  // --- Тулуб ---
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(shoulderW * 0.52, waistW * 0.54, 0.44, 8),
    topMat
  );
  torso.position.set(0, 0.30, 0);
  torso.scale.set(1, 1, 0.62);
  torso.castShadow = true;
  tagHit(torso);
  hipPivot.add(torso);

  // --- Руки (окремі групи для плавної анімації підняття) ---
  function buildArm(side) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * (shoulderW * 0.54 + 0.035), 0.49, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.22, 8), topMat);
    sleeve.position.set(0, -0.11, 0);
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.20, 8), skinMat);
    forearm.position.set(0, -0.31, 0);
    forearm.castShadow = true;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), skinMat);
    hand.position.set(0, -0.42, 0);
    armPivot.add(hand);

    hipPivot.add(armPivot);
    return armPivot;
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // --- Шия та голова ---
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.07, 8), skinMat);
  neck.position.set(0, 0.55, 0);
  hipPivot.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.69, 0);
  hipPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), skinMat);
  head.castShadow = true;
  tagHit(head);
  headGroup.add(head);

  // Очі (на передній осі +Z)
  for (const ex of [-0.042, 0.042]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), darkMat);
    eye.position.set(ex, 0.01, 0.104);
    headGroup.add(eye);
  }

  // --- Зачіска ---
  if (p.hairStyle !== 'none') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.121, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    cap.rotation.x = -0.15;
    headGroup.add(cap);

    if (p.hairStyle === 'long') {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.24, 0.11), hairMat);
      drape.position.set(0, -0.07, -0.065);
      headGroup.add(drape);
    } else if (p.hairStyle === 'bob') {
      const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.14, 10), hairMat);
      bob.position.set(0, -0.02, -0.03);
      headGroup.add(bob);
    } else if (p.hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), hairMat);
      bun.position.set(0, 0.10, -0.10);
      headGroup.add(bun);
    }
  }

  // --- Аксесуар ---
  if (p.accessory === 'glasses') {
    for (const gx of [-0.042, 0.042]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 6, 12), darkMat);
      rim.position.set(gx, 0.012, 0.114);
      headGroup.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 0.005), darkMat);
    bridge.position.set(0, 0.014, 0.114);
    headGroup.add(bridge);
  } else if (p.accessory === 'headphones') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.012, 6, 14, Math.PI), darkMat);
    headGroup.add(band);
    for (const hx of [-0.125, 0.125]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 10), darkMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(hx, 0, 0);
      headGroup.add(cup);
    }
  } else if (p.accessory === 'cap') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.124, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5),
      accentMat
    );
    dome.position.set(0, 0.02, 0);
    headGroup.add(dome);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.10), accentMat);
    visor.position.set(0, 0.035, 0.11);
    visor.rotation.x = 0.15;
    headGroup.add(visor);
  }

  // --- Індикатор активного мікрофона навколо голови ---
  const speakingRingMat = new THREE.MeshBasicMaterial({
    color: 0x34f5c5,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide
  });
  const speakingRing = new THREE.Mesh(new THREE.RingGeometry(0.155, 0.18, 20), speakingRingMat);
  speakingRing.rotation.x = -Math.PI / 2;
  speakingRing.position.set(0, 0.16, 0);
  speakingRing.visible = false;
  headGroup.add(speakingRing);
  disposables.push(speakingRingMat);

  // --- Підпис імені (THREE.Sprite) ---
  const nameplate = createNameplateSprite();
  nameplate.sprite.position.set(0, 0.96, 0);
  hipPivot.add(nameplate.sprite);

  let isSeated = false;
  let handRaised = false;
  let speaking = false;
  let currentArmX = 0;
  let pulsePhase = 0;

  function redrawPlate() {
    nameplate.draw({
      name: p.displayName,
      role: p.role,
      handRaised,
      speaking
    });
  }
  redrawPlate();

  function setSeated(seated, seatObject = null) {
    isSeated = Boolean(seated);

    if (isSeated && seatObject) {
      root.position.set(seatObject.position.x, 0, seatObject.position.z);
      // Орієнтуємося обличчям до парти/дошки (або до учнів для вчителя)
      const dx = seatObject.lookAt.x - seatObject.position.x;
      const dz = seatObject.lookAt.z - seatObject.position.z;
      root.rotation.y = Math.atan2(dx, dz);

      // Посадка стегна на висоту стільця, коліна під 90°
      hipPivot.position.y = (seatObject.position.y / scaleByAge) + 0.025;
      leftLeg.thighPivot.rotation.x = -Math.PI / 2;
      rightLeg.thighPivot.rotation.x = -Math.PI / 2;
      leftLeg.kneePivot.rotation.x = Math.PI / 2;
      rightLeg.kneePivot.rotation.x = Math.PI / 2;
      leftArm.rotation.x = -0.45;
    } else {
      hipPivot.position.y = 0.78;
      leftLeg.thighPivot.rotation.x = 0;
      rightLeg.thighPivot.rotation.x = 0;
      leftLeg.kneePivot.rotation.x = 0;
      rightLeg.kneePivot.rotation.x = 0;
      leftArm.rotation.x = 0;
    }
  }

  function setHandRaised(raised) {
    handRaised = Boolean(raised);
    redrawPlate();
  }

  function setSpeaking(active) {
    speaking = Boolean(active);
    speakingRing.visible = speaking;
    redrawPlate();
  }

  function setVisible(visible) {
    root.visible = Boolean(visible);
  }

  function update(dt) {
    const restingArmX = isSeated ? -0.45 : 0;
    const targetArmX = handRaised ? -2.75 : restingArmX;
    const t = 1 - Math.exp(-10 * dt);
    currentArmX = THREE.MathUtils.lerp(currentArmX, targetArmX, t);
    rightArm.rotation.x = currentArmX;
    rightArm.rotation.z = handRaised ? -0.15 : 0;

    if (speaking) {
      pulsePhase += dt * 5;
      const s = 1 + Math.sin(pulsePhase) * 0.12;
      speakingRing.scale.set(s, s, 1);
    }
  }

  function dispose() {
    root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    disposables.forEach((m) => m.dispose());
    nameplate.dispose();
    if (root.parent) root.parent.remove(root);
  }

  return {
    group: root,
    hitMeshes,
    profile: p,
    isHandRaised: () => handRaised,
    isSpeaking: () => speaking,
    setSeated,
    setHandRaised,
    setSpeaking,
    setVisible,
    update,
    dispose
  };
}

/**
 * Ініціалізує менеджер аватарів у сцені (користувач + демо-учні + живий попередній перегляд у модалці).
 *
 * @param {THREE.Scene} scene
 */
export function initAvatars(scene) {
  const activeAvatars = new Map(); // uid -> avatarInstance

  function spawnAvatar(profile) {
    removeAvatar(profile.uid);
    const avatar = createAvatar(profile);
    scene.add(avatar.group);
    activeAvatars.set(profile.uid, avatar);
    return avatar;
  }

  function removeAvatar(uid) {
    const existing = activeAvatars.get(uid);
    if (existing) {
      existing.dispose();
      activeAvatars.delete(uid);
    }
  }

  function getHitMeshes() {
    const meshes = [];
    for (const av of activeAvatars.values()) {
      meshes.push(...av.hitMeshes);
    }
    return meshes;
  }

  function update(dt) {
    for (const av of activeAvatars.values()) {
      av.update(dt);
    }
  }

  return {
    spawnAvatar,
    removeAvatar,
    getAvatar: (uid) => activeAvatars.get(uid) || null,
    getAllAvatars: () => Array.from(activeAvatars.values()),
    getHitMeshes,
    update
  };
}

/**
 * Ініціалізує екран входу та редактор персонажа з міні-попереднім 3D-переглядом.
 */
export function initAvatarEditor({ onEnter, onInspectWithoutAvatar } = {}) {
  const modal = document.getElementById('avatar-modal');
  const closeBtn = document.getElementById('avatar-modal-close');
  const previewCanvas = document.getElementById('avatar-preview-canvas');

  const roleBtns = document.querySelectorAll('[data-role-choice]');
  const nameInput = document.getElementById('avatar-name');
  const nameError = document.getElementById('avatar-name-error');
  const genderSelect = document.getElementById('avatar-gender');
  const ageSelect = document.getElementById('avatar-age');
  const hairSelect = document.getElementById('avatar-hair');
  const accessorySelect = document.getElementById('avatar-accessory');
  const skinInput = document.getElementById('avatar-skin');
  const topInput = document.getElementById('avatar-top');
  const pantsInput = document.getElementById('avatar-pants');
  const hairColorInput = document.getElementById('avatar-hair-color');

  const enterBtn = document.getElementById('avatar-enter-btn');
  const inspectBtn = document.getElementById('avatar-inspect-btn');

  let profile = loadSavedProfile() || createDefaultProfile();

  // --- Міні 3D-сцена попереднього перегляду ---
  let pRenderer = null;
  let pScene = null;
  let pCamera = null;
  let previewAvatar = null;
  let previewRaf = null;

  function ensurePreviewRenderer() {
    if (pRenderer || !previewCanvas) return;
    pRenderer = new THREE.WebGLRenderer({ canvas: previewCanvas, antialias: true, alpha: true });
    pRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    pRenderer.setSize(220, 240, false);
    pRenderer.outputColorSpace = THREE.SRGBColorSpace;

    pScene = new THREE.Scene();
    pCamera = new THREE.PerspectiveCamera(40, 220 / 240, 0.1, 20);
    pCamera.position.set(0, 1.08, 2.55);
    pCamera.lookAt(0, 0.92, 0);

    pScene.add(new THREE.HemisphereLight(0xffffff, 0x4a5568, 1.1));
    const dir = new THREE.DirectionalLight(0xfff8ee, 1.2);
    dir.position.set(1.5, 2.5, 2.0);
    pScene.add(dir);
  }

  function rebuildPreviewAvatar() {
    ensurePreviewRenderer();
    if (!pScene) return;
    if (previewAvatar) {
      previewAvatar.dispose();
      previewAvatar = null;
    }
    previewAvatar = createAvatar({
      ...profile,
      displayName: profile.displayName || (profile.role === 'teacher' ? 'Вчитель' : 'Учень')
    });
    pScene.add(previewAvatar.group);
  }

  function renderPreviewLoop() {
    if (modal && modal.hidden) {
      previewRaf = null;
      return;
    }
    previewRaf = requestAnimationFrame(renderPreviewLoop);
    if (previewAvatar) {
      previewAvatar.group.rotation.y += 0.012;
      previewAvatar.update(0.016);
    }
    pRenderer?.render(pScene, pCamera);
  }

  function syncInputsFromProfile() {
    roleBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.roleChoice === profile.role);
    });
    if (nameInput) nameInput.value = profile.displayName || '';
    if (genderSelect) genderSelect.value = profile.gender;
    if (ageSelect) ageSelect.value = profile.ageGroup;
    if (hairSelect) hairSelect.value = profile.hairStyle;
    if (accessorySelect) accessorySelect.value = profile.accessory;
    if (skinInput) skinInput.value = profile.skinColor;
    if (topInput) topInput.value = profile.topColor;
    if (pantsInput) pantsInput.value = profile.pantsColor;
    if (hairColorInput) hairColorInput.value = profile.hairColor;
  }

  function readProfileFromInputs() {
    profile.displayName = nameInput ? nameInput.value.trim() : profile.displayName;
    profile.accountName = profile.displayName || (profile.role === 'teacher' ? 'Вчитель' : 'Учень');
    if (genderSelect) profile.gender = genderSelect.value;
    if (ageSelect) profile.ageGroup = ageSelect.value;
    if (hairSelect) profile.hairStyle = hairSelect.value;
    if (accessorySelect) profile.accessory = accessorySelect.value;
    if (skinInput) profile.skinColor = skinInput.value;
    if (topInput) profile.topColor = topInput.value;
    if (pantsInput) profile.pantsColor = pantsInput.value;
    if (hairColorInput) profile.hairColor = hairColorInput.value;
  }

  function validateName() {
    const val = (nameInput?.value || '').trim();
    if (profile.role === 'teacher') {
      if (nameError) nameError.textContent = '';
      return true;
    }
    // Для учня обов'язкові реальні Прізвище та Ім'я (мінімум 2 слова)
    const parts = val.split(/\s+/).filter((w) => w.length >= 2);
    if (parts.length < 2) {
      if (nameError) nameError.textContent = 'Введіть Прізвище та Ім’я (мінімум 2 слова)';
      return false;
    }
    if (nameError) nameError.textContent = '';
    return true;
  }

  roleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // TODO: у майбутньому реальна перевірка ролі вчителя перейде в правила безпеки Firebase
      profile.role = btn.dataset.roleChoice;
      roleBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      validateName();
      rebuildPreviewAvatar();
    });
  });

  [nameInput, genderSelect, ageSelect, hairSelect, accessorySelect, skinInput, topInput, pantsInput, hairColorInput]
    .filter(Boolean)
    .forEach((el) => {
      el.addEventListener('input', () => {
        readProfileFromInputs();
        if (el === nameInput) validateName();
        rebuildPreviewAvatar();
      });
    });

  function open() {
    if (!modal) return;
    syncInputsFromProfile();
    if (nameError) nameError.textContent = '';
    modal.hidden = false;
    rebuildPreviewAvatar();
    if (!previewRaf) renderPreviewLoop();
  }

  function close() {
    if (!modal) return;
    modal.hidden = true;
  }

  if (enterBtn) {
    enterBtn.addEventListener('click', () => {
      readProfileFromInputs();
      if (!validateName()) {
        nameInput?.focus();
        return;
      }
      if (profile.role === 'teacher' && !profile.displayName) {
        profile.displayName = 'Вчитель';
        profile.accountName = 'Вчитель';
      }
      saveProfile(profile);
      close();
      onEnter?.({ ...profile });
    });
  }

  if (inspectBtn) {
    inspectBtn.addEventListener('click', () => {
      close();
      onInspectWithoutAvatar?.();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', close);
  }

  return {
    open,
    close,
    getProfile: () => ({ ...profile })
  };
}
