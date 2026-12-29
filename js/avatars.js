import * as THREE from 'three';

const PROFILE_STORAGE_KEY = '11room_profile_v1';

export const SKIN_PALETTE = ['#fde2c8', '#f5cba7', '#e5b288', '#c88c5c', '#9c643b', '#6d4328'];
export const HAIR_PALETTE = ['#1c1917', '#3b261d', '#633c24', '#8b5e3c', '#d4a762', '#b84a27', '#9ca3af', '#7c6552'];
export const TOP_PALETTE = ['#2e7d57', '#3a6b8c', '#4f5d95', '#b85364', '#c97a3b', '#6e588a', '#37474f', '#8c3b4a', '#557153', '#d8dee2'];
export const PANTS_PALETTE = ['#2f3e4e', '#22262c', '#3d4854', '#5c5346', '#c2b29b', '#6b2d38', '#1f3050'];
export const SHOE_PALETTE = ['#202428', '#4a3529', '#e5e7eb', '#2b3b4e', '#5a6065'];

export function createDefaultProfile() {
  return {
    uid: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    displayName: '',
    accountName: '',
    role: 'student',
    teacherEntryMode: 'sit',
    gender: 'male',
    ageGroup: 'teen',
    outfitStyle: 'tshirt',
    bottomStyle: 'pants',
    skinColor: '#f5cba7',
    topColor: '#2e7d57',
    pantsColor: '#2f3e4e',
    hairStyle: 'short',
    hairColor: '#3b261d',
    eyeColor: '#3b281e',
    facialHair: 'none',
    shoeColor: '#202428',
    accessory: 'none'
  };
}

function normalizeProfile(raw) {
  const merged = { ...createDefaultProfile(), ...raw };
  if (merged.outfitStyle === 'skirt') {
    merged.outfitStyle = 'tshirt';
    merged.bottomStyle = 'skirt';
  }
  if (merged.gender === 'female') {
    merged.facialHair = 'none';
  }
  if (!merged.bottomStyle) {
    merged.bottomStyle = 'pants';
  }
  return merged;
}

export function loadSavedProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return normalizeProfile(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(normalizeProfile(profile)));
  } catch {
    // Ігноруємо помилки localStorage
  }
}

/**
 * Створює компактний напівпрозорий CanvasTexture-бейдж для імені над головою аватара.
 */
function createNameplateSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0.92,
    depthTest: true,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  const BASE_W = 0.42;
  const BASE_H = 0.088;
  sprite.scale.set(BASE_W, BASE_H, 1);

  function draw({ name, role, handRaised, speaking, reaction, minimal = false }) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (minimal) {
      if (!handRaised && !speaking && !reaction) {
        tex.needsUpdate = true;
        return;
      }
      const badgeText = reaction || (speaking ? '🎤' : '✋');
      ctx.fillStyle = speaking ? 'rgba(13, 74, 58, 0.85)' : 'rgba(18, 28, 24, 0.78)';
      ctx.beginPath();
      ctx.roundRect(156, 12, 72, 56, 24);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = speaking ? '#34f5c5' : '#ffd54f';
      ctx.stroke();
      ctx.font = '700 30px system-ui, -apple-system, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(badgeText, 192, 41);
      tex.needsUpdate = true;
      return;
    }

    const prefix = reaction ? `${reaction} ` : (handRaised ? '✋ ' : (speaking ? '🎤 ' : ''));
    const roleTag = role === 'teacher' ? ' · Вчитель' : '';
    const label = `${prefix}${name || 'Учень'}${roleTag}`;

    ctx.font = '600 22px system-ui, -apple-system, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    const textW = Math.min(330, ctx.measureText(label).width);
    const pillW = Math.max(116, textW + 34);
    const pillH = 44;
    const x = (canvas.width - pillW) / 2;
    const y = (canvas.height - pillH) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = speaking
      ? 'rgba(13, 74, 58, 0.84)'
      : role === 'teacher'
        ? 'rgba(105, 32, 30, 0.80)'
        : 'rgba(18, 26, 23, 0.72)';
    ctx.beginPath();
    ctx.roundRect(x, y, pillW, pillH, 22);
    ctx.fill();
    ctx.restore();

    ctx.lineWidth = speaking || reaction ? 3 : 1.75;
    ctx.strokeStyle = speaking
      ? '#34f5c5'
      : reaction
        ? '#81c995'
        : handRaised
          ? '#ffd54f'
          : role === 'teacher'
            ? 'rgba(255, 138, 128, 0.75)'
            : 'rgba(255, 255, 255, 0.28)';
    ctx.stroke();

    ctx.fillStyle = '#f5faf7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1, pillW - 18);

    tex.needsUpdate = true;
  }

  return {
    sprite,
    mat,
    BASE_W,
    BASE_H,
    draw,
    dispose: () => {
      tex.dispose();
      mat.dispose();
    }
  };
}

/**
 * Допоміжна функція побудови плавного перекривного пасма волосся вздовж 3D-кривої.
 */
function makeHairLock(points, rStart, rEnd, mat, tubularSegs = 10) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegs, (rStart + rEnd) * 0.5, 7, false);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ringVerts = 8;
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const targetR = THREE.MathUtils.lerp(rStart, rEnd, t);
    const avgR = (rStart + rEnd) * 0.5 || 1;
    const scaleR = targetR / avgR;
    curve.getPointAt(t, c);
    for (let j = 0; j < ringVerts; j++) {
      const idx = i * ringVerts + j;
      if (idx >= pos.count) break;
      v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(scaleR).add(c);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Конструктор сучасного стилізованого Low-Poly 3D-аватара для кабінету «11room».
 *
 * @param {object} profile
 */
export function createAvatar(profile) {
  const p = normalizeProfile(profile);
  const root = new THREE.Group();

  const isMale = p.gender === 'male';
  const isFemale = p.gender === 'female';
  const scaleByAge = p.ageGroup === 'teen' ? 0.94 : p.ageGroup === 'adult' ? 1.04 : 1.0;

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scaleByAge);
  root.add(bodyGroup);

  // Збалансовані PBR-матеріали без «пластикового» блиску
  const skinMat = new THREE.MeshStandardMaterial({ color: p.skinColor, roughness: 0.68, metalness: 0.0 });
  const skinWarmMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(p.skinColor).lerp(new THREE.Color('#d97d6a'), 0.16),
    roughness: 0.72,
    metalness: 0.0
  });
  const topMat = new THREE.MeshStandardMaterial({ color: p.topColor, roughness: 0.85, metalness: 0.0 });
  const topAccentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(p.topColor).multiplyScalar(0.84),
    roughness: 0.86,
    metalness: 0.0
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: p.pantsColor, roughness: 0.86, metalness: 0.0 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: p.shoeColor || '#202428', roughness: 0.42, metalness: 0.05 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#eef2f4', roughness: 0.52, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: p.hairColor, roughness: 0.58, metalness: 0.04 });
  const eyeIrisMat = new THREE.MeshStandardMaterial({ color: p.eyeColor || '#3b281e', roughness: 0.28, metalness: 0.05 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: '#fbfcfd', roughness: 0.35, metalness: 0.0 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#14171a' });
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#22272c', roughness: 0.32, metalness: 0.45 });
  const sunLensMat = new THREE.MeshStandardMaterial({ color: '#141a20', roughness: 0.18, metalness: 0.3, transparent: true, opacity: 0.88 });
  const clearLensMat = new THREE.MeshStandardMaterial({ color: '#dff2ff', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.18 });
  const innerShirtMat = new THREE.MeshStandardMaterial({ color: '#eef2f5', roughness: 0.82, metalness: 0.0 });
  const accessoryMat = new THREE.MeshStandardMaterial({
    color: isFemale ? '#7e57c2' : '#2f5d8a',
    roughness: 0.55,
    metalness: 0.08
  });

  const disposables = [
    skinMat, skinWarmMat, topMat, topAccentMat, pantsMat, shoeMat, soleMat, hairMat,
    eyeIrisMat, scleraMat, pupilMat, glintMat, frameMat, sunLensMat, clearLensMat,
    innerShirtMat, accessoryMat
  ];

  const hitMeshes = [];
  const tagHit = (mesh) => {
    mesh.userData.avatarUid = p.uid;
    hitMeshes.push(mesh);
  };

  // Пропорції залежно від статі (зріст бази ~1.62 м)
  const hipHalfX = isFemale ? 0.072 : isMale ? 0.074 : 0.073;
  const shoulderX = isMale ? 0.175 : isFemale ? 0.140 : 0.156;
  const armR = isMale ? 0.043 : isFemale ? 0.036 : 0.040;
  const thighR = isMale ? 0.062 : isFemale ? 0.056 : 0.059;
  const shinR = isMale ? 0.050 : isFemale ? 0.044 : 0.047;

  // --- Коренева група тазу (y = 0.79 м над підлогою -> взуття точно на y = 0) ---
  const hipPivot = new THREE.Group();
  hipPivot.position.set(0, 0.79, 0);
  bodyGroup.add(hipPivot);

  const isDress = p.outfitStyle === 'dress';
  const isSkirt = p.bottomStyle === 'skirt' || isDress;
  const bottomMainMat = isDress ? topMat : pantsMat;

  // Таз (заокруглена форма без різких кутів)
  const pelvis = new THREE.Mesh(
    new THREE.SphereGeometry(isFemale ? 0.122 : 0.118, 12, 8),
    bottomMainMat
  );
  pelvis.scale.set(1.06, 0.62, 0.74);
  pelvis.position.set(0, 0.015, 0);
  pelvis.castShadow = true;
  tagHit(pelvis);
  hipPivot.add(pelvis);

  // Спідниця / Поділ сукні (розкльошена форма LatheGeometry, що не ламається при сидінні)
  let skirtGroup = null;
  let skirtFrontFlap = null;
  if (isSkirt) {
    skirtGroup = new THREE.Group();
    skirtGroup.position.set(0, 0.04, 0);
    hipPivot.add(skirtGroup);

    const skirtPts = [
      new THREE.Vector2(0.112, 0.03),
      new THREE.Vector2(0.124, -0.04),
      new THREE.Vector2(0.146, -0.14),
      new THREE.Vector2(0.156, -0.22)
    ];
    const skirtGeo = new THREE.LatheGeometry(skirtPts, 16);
    const skirtMesh = new THREE.Mesh(skirtGeo, bottomMainMat);
    skirtMesh.scale.set(1.06, 1, 0.78);
    skirtMesh.castShadow = true;
    tagHit(skirtMesh);
    skirtGroup.add(skirtMesh);

    // Передня драпірована панель для охайного перекриття стегон при посадці
    skirtFrontFlap = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.028),
      bottomMainMat
    );
    skirtFrontFlap.position.set(0, -0.10, 0.088);
    skirtFrontFlap.castShadow = true;
    skirtGroup.add(skirtFrontFlap);
  }

  // --- Ноги (згладжені CapsuleGeometry + стилізовані кросівки з підошвою на y=0) ---
  function buildLeg(offsetX) {
    const thighPivot = new THREE.Group();
    thighPivot.position.set(offsetX, -0.01, 0);

    const legWearMat = isSkirt ? skinMat : pantsMat;
    const thighGeo = new THREE.CapsuleGeometry(thighR, 0.24, 5, 10);
    const thigh = new THREE.Mesh(thighGeo, isSkirt ? bottomMainMat : pantsMat);
    thigh.position.set(0, -0.175, 0);
    thigh.castShadow = true;
    tagHit(thigh);
    thighPivot.add(thigh);

    // Коліно-перекриття (плавний згин під 90° без щілини)
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(shinR * 1.03, 10, 8), legWearMat);
    kneeCap.position.set(0, -0.345, 0);
    thighPivot.add(kneeCap);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.345, 0);

    const shinGeo = new THREE.CapsuleGeometry(shinR, 0.28, 5, 10);
    const shin = new THREE.Mesh(shinGeo, legWearMat);
    shin.position.set(0, -0.185, 0);
    shin.castShadow = true;
    tagHit(shin);
    kneePivot.add(shin);

    // Манжет штанів / шкарпетка
    if (!isSkirt) {
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(shinR * 0.96, 0.010, 6, 12), topAccentMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.355, 0);
      kneePivot.add(cuff);
    }

    // Стилізовані кросівки (верх + біла підошва, нижня грань точно на y = -0.435 -> world y = 0)
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -0.402, 0.030);
    kneePivot.add(footGroup);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.018, 0.168), soleMat);
    sole.position.set(0, -0.024, 0);
    sole.castShadow = true;
    footGroup.add(sole);

    const shoeBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.078, 5, 8), shoeMat);
    shoeBody.rotation.x = Math.PI / 2;
    shoeBody.scale.set(1.06, 1.0, 0.78);
    shoeBody.position.set(0, -0.002, 0);
    shoeBody.castShadow = true;
    footGroup.add(shoeBody);

    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), shoeMat);
    tongue.scale.set(1.05, 0.75, 1.15);
    tongue.position.set(0, 0.016, -0.026);
    footGroup.add(tongue);

    thighPivot.add(kneePivot);
    hipPivot.add(thighPivot);
    return { thighPivot, kneePivot, footGroup };
  }

  const leftLeg = buildLeg(-hipHalfX);
  const rightLeg = buildLeg(hipHalfX);

  // --- Виліплений торс через LatheGeometry (8-10 точок профілю) ---
  const torsoGroup = new THREE.Group();
  hipPivot.add(torsoGroup);

  const torsoMainMat = p.outfitStyle === 'labcoat' ? innerShirtMat : topMat;

  const torsoProfile = isMale
    ? [
        new THREE.Vector2(0.001, 0.00),
        new THREE.Vector2(0.118, 0.02),
        new THREE.Vector2(0.116, 0.13),
        new THREE.Vector2(0.126, 0.25),
        new THREE.Vector2(0.148, 0.37),
        new THREE.Vector2(0.144, 0.43),
        new THREE.Vector2(0.116, 0.465),
        new THREE.Vector2(0.056, 0.48),
        new THREE.Vector2(0.001, 0.485)
      ]
    : isFemale
      ? [
          new THREE.Vector2(0.001, 0.00),
          new THREE.Vector2(0.124, 0.02),
          new THREE.Vector2(0.094, 0.16),
          new THREE.Vector2(0.110, 0.28),
          new THREE.Vector2(0.124, 0.38),
          new THREE.Vector2(0.116, 0.435),
          new THREE.Vector2(0.094, 0.465),
          new THREE.Vector2(0.048, 0.48),
          new THREE.Vector2(0.001, 0.485)
        ]
      : [
          new THREE.Vector2(0.001, 0.00),
          new THREE.Vector2(0.118, 0.02),
          new THREE.Vector2(0.108, 0.16),
          new THREE.Vector2(0.122, 0.29),
          new THREE.Vector2(0.134, 0.40),
          new THREE.Vector2(0.124, 0.45),
          new THREE.Vector2(0.052, 0.48),
          new THREE.Vector2(0.001, 0.485)
        ];

  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 16);
  const torsoMesh = new THREE.Mesh(torsoGeo, torsoMainMat);
  torsoMesh.scale.set(isMale ? 1.12 : 1.04, 1.0, 0.72);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  tagHit(torsoMesh);
  torsoGroup.add(torsoMesh);

  if (isFemale) {
    const bustSoft = new THREE.Mesh(new THREE.SphereGeometry(0.086, 10, 8), torsoMainMat);
    bustSoft.scale.set(1.22, 0.72, 0.62);
    bustSoft.position.set(0, 0.32, 0.046);
    torsoGroup.add(bustSoft);
  }

  // Рельєфний поділ светра/футболки або пояс сукні
  const hemRing = new THREE.Mesh(
    new THREE.TorusGeometry(isFemale ? 0.116 : 0.118, 0.012, 6, 16),
    isDress ? accessoryMat : topAccentMat
  );
  hemRing.rotation.x = Math.PI / 2;
  hemRing.scale.set(1.06, 0.74, 1);
  hemRing.position.set(0, isDress ? 0.14 : 0.03, 0);
  torsoGroup.add(hemRing);

  // Рельєфний комір + деталі конкретного стилю одягу
  const collarBase = new THREE.Mesh(
    new THREE.TorusGeometry(isMale ? 0.062 : 0.054, 0.014, 6, 14),
    p.outfitStyle === 'shirt' || p.outfitStyle === 'labcoat' ? innerShirtMat : topAccentMat
  );
  collarBase.rotation.x = Math.PI / 2;
  collarBase.position.set(0, 0.478, 0.004);
  torsoGroup.add(collarBase);

  if (p.outfitStyle === 'hoodie') {
    const hoodBack = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.024, 7, 14, Math.PI * 1.25), topMat);
    hoodBack.rotation.x = Math.PI / 2 + 0.32;
    hoodBack.rotation.z = -Math.PI * 0.125;
    hoodBack.position.set(0, 0.472, -0.024);
    torsoGroup.add(hoodBack);

    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.024), topAccentMat);
    pocket.position.set(0, 0.13, 0.088);
    torsoGroup.add(pocket);

    for (const dx of [-0.024, 0.024]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.10, 5), innerShirtMat);
      cord.position.set(dx, 0.41, 0.095);
      torsoGroup.add(cord);
    }
  } else if (p.outfitStyle === 'blazer') {
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.18, 0.024), innerShirtMat);
    shirtV.position.set(0, 0.36, 0.082);
    torsoGroup.add(shirtV);

    for (const side of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.21, 0.022), topAccentMat);
      lapel.position.set(side * 0.042, 0.36, 0.088);
      lapel.rotation.z = side * 0.18;
      torsoGroup.add(lapel);
    }
    for (let b = 0; b < 2; b++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 5), frameMat);
      btn.position.set(0, 0.22 - b * 0.055, 0.096);
      torsoGroup.add(btn);
    }
  } else if (p.outfitStyle === 'shirt') {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.22, 0.016), accessoryMat);
    tie.position.set(0, 0.33, 0.096);
    torsoGroup.add(tie);
  } else if (p.outfitStyle === 'sweater') {
    const turtleneck = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.062, 0.055, 12), topMat);
    turtleneck.position.set(0, 0.498, 0);
    torsoGroup.add(turtleneck);
  } else if (p.outfitStyle === 'labcoat') {
    const innerTop = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.33, 0.022), topMat);
    innerTop.position.set(0, 0.30, 0.084);
    torsoGroup.add(innerTop);

    const coatSkirtPts = [
      new THREE.Vector2(0.118, 0.04),
      new THREE.Vector2(0.132, -0.08),
      new THREE.Vector2(0.144, -0.18)
    ];
    const coatSkirt = new THREE.Mesh(
      new THREE.LatheGeometry(coatSkirtPts, 14, Math.PI * 0.16, Math.PI * 1.68),
      innerShirtMat
    );
    coatSkirt.scale.set(1.06, 1, 0.74);
    coatSkirt.castShadow = true;
    torsoGroup.add(coatSkirt);
  }

  // --- Руки без щілин (округлені плечі, згин у лікті + акуратні рукавички-долоні) ---
  const isLongSleeve = ['hoodie', 'blazer', 'shirt', 'sweater', 'labcoat'].includes(p.outfitStyle);
  const sleeveMat = p.outfitStyle === 'labcoat' ? innerShirtMat : topMat;

  function buildArm(side) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * shoulderX, 0.425, 0);

    // Заокруглений рукав плеча, що заходить всередину торсу
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(armR * 1.16, 10, 8), sleeveMat);
    shoulderCap.scale.set(1.05, 1.05, 1.0);
    armPivot.add(shoulderCap);

    // Плече (верхня частина руки)
    const upperLen = 0.175;
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.94, upperLen, 5, 10), sleeveMat);
    upperArm.position.set(0, -(upperLen * 0.5 + 0.022), 0);
    upperArm.castShadow = true;
    tagHit(upperArm);
    armPivot.add(upperArm);

    // Ліктьовий суглоб (приховане перекриття)
    const elbowY = -0.225;
    const forearmWearMat = isLongSleeve ? sleeveMat : skinMat;
    const elbowSphere = new THREE.Mesh(new THREE.SphereGeometry(armR * 0.86, 8, 6), forearmWearMat);
    elbowSphere.position.set(0, elbowY, 0);
    armPivot.add(elbowSphere);

    // Передпліччя в окремому elbowPivot для природного згину!
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, elbowY, 0);
    armPivot.add(elbowPivot);

    const forearmLen = 0.16;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.82, forearmLen, 5, 10), forearmWearMat);
    forearm.position.set(0, -(forearmLen * 0.5 + 0.018), 0);
    forearm.castShadow = true;
    tagHit(forearm);
    elbowPivot.add(forearm);

    if (isLongSleeve) {
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(armR * 0.82, 0.008, 6, 10), topAccentMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.195, 0);
      elbowPivot.add(cuff);
    }

    // Заокруглена долоня з позначеним великим пальцем
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.222, 0.004);
    elbowPivot.add(handGroup);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(armR * 0.84, 8, 7), skinMat);
    palm.scale.set(0.82, 1.18, 0.68);
    palm.castShadow = true;
    handGroup.add(palm);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.28, 0.018, 4, 6), skinMat);
    thumb.position.set(-side * armR * 0.48, 0.006, 0.018);
    thumb.rotation.z = side * 0.48;
    thumb.rotation.x = 0.3;
    handGroup.add(thumb);

    torsoGroup.add(armPivot);
    return { armPivot, elbowPivot };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // --- Шия (капсула, що входить у комір і голову без жодних щілин) ---
  const neckRadius = isMale ? 0.048 : isFemale ? 0.038 : 0.043;
  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(neckRadius, 0.065, 5, 10), skinMat);
  neck.position.set(0, 0.525, 0.002);
  torsoGroup.add(neck);

  // --- Голова (`headR = 0.124`, ~0.25 м заввишки, дружні стилізовані пропорції) ---
  const headR = 0.124;
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.68, 0.005);
  torsoGroup.add(headGroup);

  const headGeo = new THREE.SphereGeometry(headR, 18, 14);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);
    const ny = y / headR;
    const nz = z / headR;
    // М'яке підборіддя у нижній третині
    if (ny < -0.25) {
      const tChin = (-ny - 0.25) / 0.75;
      x *= 1 - tChin * (isFemale ? 0.22 : 0.14);
      if (nz > 0) z += tChin * 0.006;
    }
    x *= isMale ? 0.99 : 0.94;
    y *= 1.07;
    z *= 0.98;
    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();

  const head = new THREE.Mesh(headGeo, skinMat);
  head.castShadow = true;
  tagHit(head);
  headGroup.add(head);

  // --- Вуха (на рівні очей для посадки дужок окулярів і навушників) ---
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.20, 8, 7), skinMat);
    ear.scale.set(0.45, 1.12, 0.72);
    ear.position.set(side * headR * 0.95, -headR * 0.06, -headR * 0.04);
    headGroup.add(ear);
  }

  // --- Маленький теплий 3D-ніс ---
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(headR * 0.085, headR * 0.10, 4, 7), skinWarmMat);
  nose.rotation.x = 0.28;
  nose.position.set(0, -headR * 0.16, headR * 0.98);
  headGroup.add(nose);

  // --- Очі (в межах нижньої-середньої третини голови, з райдужкою, зіницею, бліком і морганням) ---
  const eyeY = -headR * 0.03;
  const eyeX = headR * 0.34;
  const eyeZ = headR * 0.88;
  const eyeGroups = [];

  for (const side of [-1, 1]) {
    const ex = side * eyeX;
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(ex, eyeY, eyeZ);
    eyeGrp.rotation.y = side * 0.16;
    headGroup.add(eyeGrp);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.155, 10, 8), scleraMat);
    sclera.scale.set(1.0, 1.08, 0.48);
    eyeGrp.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.102, 10, 8), eyeIrisMat);
    iris.scale.set(1.0, 1.04, 0.45);
    iris.position.set(0, 0, headR * 0.048);
    eyeGrp.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.054, 8, 6), pupilMat);
    pupil.scale.set(1, 1, 0.45);
    pupil.position.set(0, 0, headR * 0.072);
    eyeGrp.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.025, 6, 5), glintMat);
    glint.position.set(headR * 0.035, headR * 0.038, headR * 0.088);
    eyeGrp.add(glint);

    eyeGroups.push(eyeGrp);

    // 3D-брови кольору волосся (трохи підняті для дружнього виразу)
    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.0038 : 0.0052, 0.024, 4, 6),
      hairMat
    );
    brow.rotation.z = Math.PI / 2 + side * -0.10;
    brow.position.set(ex, eyeY + headR * 0.22, eyeZ + headR * 0.04);
    headGroup.add(brow);
  }

  // --- Щічки (ледь помітний теплий рум'янець) ---
  const blushMat = new THREE.MeshStandardMaterial({
    color: '#e57c7c',
    transparent: true,
    opacity: isFemale ? 0.30 : p.ageGroup === 'teen' ? 0.18 : 0.10,
    roughness: 0.9,
    depthWrite: false
  });
  disposables.push(blushMat);
  for (const side of [-1, 1]) {
    const blush = new THREE.Mesh(new THREE.CircleGeometry(headR * 0.13, 10), blushMat);
    blush.position.set(side * headR * 0.50, -headR * 0.22, headR * 0.80);
    blush.rotation.y = side * 0.50;
    headGroup.add(blush);
  }

  // --- Рот (акуратна м'яка посмішка по кривизні обличчя) ---
  const lipMat = new THREE.MeshStandardMaterial({
    color: isFemale ? '#c25b66' : '#a6625b',
    roughness: 0.55
  });
  disposables.push(lipMat);
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(headR * 0.15, 0.0042, 6, 12, Math.PI * 0.78),
    lipMat
  );
  mouth.rotation.z = Math.PI + Math.PI * 0.11;
  mouth.rotation.x = 0.26;
  mouth.position.set(0, -headR * 0.42, headR * 0.87);
  headGroup.add(mouth);

  // --- Щетина / Борода (ніколи не відображається на жіночому аватарі) ---
  if (!isFemale) {
    if (p.facialHair === 'stubble') {
      const stubble = new THREE.Mesh(
        new THREE.SphereGeometry(headR * 1.005, 14, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.32),
        hairMat
      );
      stubble.scale.set(0.99, 1.06, 0.98);
      headGroup.add(stubble);
    } else if (p.facialHair === 'beard') {
      const beard = new THREE.Mesh(
        new THREE.SphereGeometry(headR * 1.03, 14, 10, 0, Math.PI * 2, Math.PI * 0.58, Math.PI * 0.40),
        hairMat
      );
      beard.position.set(0, -0.014, 0.004);
      beard.scale.set(0.98, 1.12, 0.99);
      headGroup.add(beard);
    }
  }

  // --- Повністю перероблені зачіски (облягають череп без «відер» і плоских блоків) ---
  const hasHat = p.accessory === 'cap' || p.accessory === 'beanie';
  if (p.hairStyle !== 'none') {
    const hairGroup = new THREE.Group();
    headGroup.add(hairGroup);

    const hScaleX = (isMale ? 0.99 : 0.95);
    const hScaleY = hasHat ? 0.98 : 1.07;
    const hScaleZ = 1.00;

    // Щільно прилягаюча верхівка (відступ усього +0.008 м)
    const crownCap = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.065, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    crownCap.scale.set(hScaleX, hScaleY, hScaleZ);
    crownCap.rotation.x = -0.22;
    crownCap.position.set(0, 0.004, -0.005);
    crownCap.castShadow = true;
    hairGroup.add(crownCap);

    // Потиличне перекриття
    const napeCap = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.055, 14, 10, Math.PI * 0.65, Math.PI * 1.7, Math.PI * 0.35, Math.PI * 0.48),
      hairMat
    );
    napeCap.scale.set(hScaleX, 1.04, hScaleZ);
    napeCap.position.set(0, 0.002, -0.008);
    hairGroup.add(napeCap);

    if (p.hairStyle === 'short') {
      // Об'ємний чубчик + скроні
      for (let i = -2; i <= 2; i++) {
        const bang = new THREE.Mesh(new THREE.SphereGeometry(0.036 - Math.abs(i) * 0.004, 8, 6), hairMat);
        bang.scale.set(1.15, 0.68, 0.9);
        bang.position.set(i * 0.030, headR * 0.72 - Math.abs(i) * 0.010, headR * 0.68 - Math.abs(i) * 0.012);
        hairGroup.add(bang);
      }
      for (const side of [-1, 1]) {
        const temple = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.038, 4, 6), hairMat);
        temple.position.set(side * headR * 0.94, headR * 0.22, headR * 0.16);
        hairGroup.add(temple);
      }
    } else if (p.hairStyle === 'spiky') {
      if (!hasHat) {
        const tuftOffsets = [
          [0, 0.132, 0.035, 0.28, 0],
          [-0.038, 0.124, 0.025, 0.22, 0.24],
          [0.038, 0.124, 0.025, 0.22, -0.24],
          [-0.022, 0.130, -0.020, -0.10, 0.16],
          [0.022, 0.130, -0.020, -0.10, -0.16]
        ];
        for (const [tx, ty, tz, rx, rz] of tuftOffsets) {
          const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.036, 4, 6), hairMat);
          tuft.position.set(tx, ty, tz);
          tuft.rotation.set(rx, 0, rz);
          hairGroup.add(tuft);
        }
      }
    } else if (p.hairStyle === 'parted') {
      // Дві асиметричні плавні хвилі на лобі + об'ємна потилиця
      const waveLeft = makeHairLock([
        new THREE.Vector3(-0.020, headR * 0.98, headR * 0.25),
        new THREE.Vector3(-0.068, headR * 0.72, headR * 0.70),
        new THREE.Vector3(-0.102, headR * 0.26, headR * 0.48)
      ], 0.028, 0.018, hairMat, 8);
      const waveRight = makeHairLock([
        new THREE.Vector3(-0.012, headR * 0.98, headR * 0.26),
        new THREE.Vector3(0.048, headR * 0.76, headR * 0.74),
        new THREE.Vector3(0.100, headR * 0.30, headR * 0.50)
      ], 0.030, 0.018, hairMat, 8);
      hairGroup.add(waveLeft, waveRight);
    } else if (p.hairStyle === 'undercut') {
      const wave = makeHairLock([
        new THREE.Vector3(0.015, headR * 0.90, headR * 0.76),
        new THREE.Vector3(0.010, headR * 1.08, headR * 0.15),
        new THREE.Vector3(0.005, headR * 0.94, -headR * 0.55)
      ], 0.042, 0.030, hairMat, 8);
      wave.scale.set(1.35, 0.85, 1.0);
      hairGroup.add(wave);
    } else if (p.hairStyle === 'curly') {
      const curlCoords = [
        [0, 0.115, 0.055, 0.038], [-0.048, 0.102, 0.052, 0.036], [0.048, 0.102, 0.052, 0.036],
        [-0.088, 0.065, 0.025, 0.035], [0.088, 0.065, 0.025, 0.035],
        [-0.095, 0.015, -0.025, 0.034], [0.095, 0.015, -0.025, 0.034],
        [-0.062, 0.090, -0.065, 0.038], [0.062, 0.090, -0.065, 0.038],
        [0, 0.110, -0.062, 0.040], [0, 0.040, -0.106, 0.036],
        [-0.052, -0.020, -0.098, 0.032], [0.052, -0.020, -0.098, 0.032]
      ];
      for (const [cx, cy, cz, cr] of curlCoords) {
        if (hasHat && cy > 0.06) continue;
        const curl = new THREE.Mesh(new THREE.SphereGeometry(cr, 8, 6), hairMat);
        curl.position.set(cx, cy, cz);
        hairGroup.add(curl);
      }
    } else if (p.hairStyle === 'bob') {
      // Повністю перероблене «Каре»: відкрите обличчя + бічні заокруглені пасма до підборіддя + м'який зріз ззаду
      for (const side of [-1, 1]) {
        const frontWave = makeHairLock([
          new THREE.Vector3(0, headR * 0.96, headR * 0.42),
          new THREE.Vector3(side * headR * 0.65, headR * 0.72, headR * 0.62),
          new THREE.Vector3(side * headR * 1.04, 0.01, headR * 0.34),
          new THREE.Vector3(side * headR * 0.96, -headR * 0.74, headR * 0.14),
          new THREE.Vector3(side * headR * 0.78, -headR * 0.98, 0.0)
        ], 0.032, 0.026, hairMat, 10);
        hairGroup.add(frontWave);

        const midCurtain = makeHairLock([
          new THREE.Vector3(side * headR * 0.42, headR * 0.85, -headR * 0.25),
          new THREE.Vector3(side * headR * 0.98, 0.02, -headR * 0.32),
          new THREE.Vector3(side * headR * 0.86, -headR * 0.92, -headR * 0.42)
        ], 0.036, 0.030, hairMat, 8);
        hairGroup.add(midCurtain);
      }
      // Заокруглена потилиця каре по формі шиї
      for (let i = -2; i <= 2; i++) {
        const backLock = makeHairLock([
          new THREE.Vector3(i * 0.034, headR * 0.48, -headR * 0.92),
          new THREE.Vector3(i * 0.038, -0.02, -headR * 1.05),
          new THREE.Vector3(i * 0.034, -headR * 0.90, -headR * 0.82)
        ], 0.032, 0.026, hairMat, 8);
        hairGroup.add(backLock);
      }
    } else if (p.hairStyle === 'long' || p.hairStyle === 'wavy') {
      const waveAmp = p.hairStyle === 'wavy' ? 0.018 : 0.005;
      // Лицьові пасма спереду та з боків, що плавно лягають вздовж плечей
      for (const side of [-1, 1]) {
        const sideLock = makeHairLock([
          new THREE.Vector3(0, headR * 0.96, headR * 0.42),
          new THREE.Vector3(side * headR * 0.72, headR * 0.62, headR * 0.56),
          new THREE.Vector3(side * headR * 1.04, -0.02, headR * 0.22),
          new THREE.Vector3(side * headR * 1.06 + side * waveAmp, -0.14, 0.02),
          new THREE.Vector3(side * headR * 1.00, -0.26, -0.03)
        ], 0.030, 0.020, hairMat, 12);
        hairGroup.add(sideLock);
      }
      // Задні довгі пасма за плечима (не пронизують спину)
      for (let i = -2; i <= 2; i++) {
        const backLock = makeHairLock([
          new THREE.Vector3(i * 0.038, headR * 0.45, -headR * 0.92),
          new THREE.Vector3(i * 0.044, -0.04, -headR * 1.10),
          new THREE.Vector3(i * 0.046 + (i % 2 ? waveAmp : -waveAmp), -0.18, -0.135),
          new THREE.Vector3(i * 0.044, -0.32, -0.125)
        ], 0.034, 0.022, hairMat, 10);
        hairGroup.add(backLock);
      }
    } else if (p.hairStyle === 'ponytail') {
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 12), accessoryMat);
      tie.rotation.x = Math.PI / 2 - 0.55;
      tie.position.set(0, 0.02, -headR * 1.05);
      hairGroup.add(tie);

      const tail = makeHairLock([
        new THREE.Vector3(0, 0.02, -headR * 1.06),
        new THREE.Vector3(0, -0.01, -headR * 1.38),
        new THREE.Vector3(0, -0.12, -headR * 1.48),
        new THREE.Vector3(0, -0.25, -headR * 1.36)
      ], 0.034, 0.014, hairMat, 10);
      hairGroup.add(tail);
    } else if (p.hairStyle === 'bun') {
      const bunY = hasHat ? 0.03 : 0.115;
      const bunZ = -headR * 0.96;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 14), accessoryMat);
      tie.rotation.x = Math.PI / 2 - 0.85;
      tie.position.set(0, bunY - 0.012, bunZ + 0.015);
      hairGroup.add(tie);

      const bunMain = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 9), hairMat);
      bunMain.scale.set(1.06, 0.92, 0.96);
      bunMain.position.set(0, bunY, bunZ);
      bunMain.castShadow = true;
      hairGroup.add(bunMain);

      const bunWrap = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.014, 6, 12), hairMat);
      bunWrap.rotation.x = Math.PI / 2 - 0.7;
      bunWrap.position.set(0, bunY - 0.004, bunZ + 0.004);
      hairGroup.add(bunWrap);
    } else if (p.hairStyle === 'braids') {
      for (const side of [-1, 1]) {
        for (let b = 0; b < 6; b++) {
          const r = 0.024 - b * 0.0022;
          const bead = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), hairMat);
          bead.position.set(
            side * (headR * 0.94 + b * 0.004),
            -0.02 - b * 0.038,
            -0.01 + b * 0.008
          );
          hairGroup.add(bead);
        }
        const tipTie = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 5, 10), accessoryMat);
        tipTie.rotation.x = Math.PI / 2;
        tipTie.position.set(side * (headR * 0.94 + 0.02), -0.225, 0.032);
        hairGroup.add(tipTie);
      }
    }
  }

  // --- Аксесуари (точна посадка за headR, дужки окулярів спираються на вуха!) ---
  if (p.accessory === 'glasses' || p.accessory === 'sunglasses') {
    const isSun = p.accessory === 'sunglasses';
    const glassZ = eyeZ + headR * 0.14; // перед обличчям, без зазору в повітрі
    for (const side of [-1, 1]) {
      const gx = side * eyeX;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.21, 0.0042, 6, 16), frameMat);
      rim.position.set(gx, eyeY, glassZ);
      rim.rotation.y = side * 0.10;
      headGroup.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(headR * 0.195, 12), isSun ? sunLensMat : clearLensMat);
      lens.position.set(gx, eyeY, glassZ - 0.001);
      lens.rotation.y = side * 0.10;
      headGroup.add(lens);

      // Обов'язкові дужки, що йдуть від оправи прямо на вуха
      const temple = makeHairLock([
        new THREE.Vector3(gx + side * headR * 0.20, eyeY + 0.004, glassZ - 0.002),
        new THREE.Vector3(side * headR * 0.96, eyeY + 0.005, headR * 0.30),
        new THREE.Vector3(side * headR * 0.97, eyeY - 0.004, -headR * 0.05)
      ], 0.0032, 0.0032, frameMat, 6);
      headGroup.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.28, 0.0048, 0.0048), frameMat);
    bridge.position.set(0, eyeY + 0.003, glassZ);
    headGroup.add(bridge);
  } else if (p.accessory === 'headphones') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.13, 0.011, 7, 18, Math.PI), frameMat);
    band.position.set(0, 0.005, -0.005);
    headGroup.add(band);
    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 12), frameMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * headR * 1.07, -headR * 0.06, -headR * 0.04);
      headGroup.add(cup);

      const pad = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.009, 6, 12), accessoryMat);
      pad.rotation.y = Math.PI / 2;
      pad.position.set(side * headR * 1.02, -headR * 0.06, -headR * 0.04);
      headGroup.add(pad);
    }
  } else if (p.accessory === 'cap') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.11, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
      accessoryMat
    );
    dome.scale.set(0.98, 1.0, 1.03);
    dome.position.set(0, 0.018, -0.006);
    headGroup.add(dome);
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.92, headR * 0.95, 0.012, 12, 1, false, -Math.PI * 0.35, Math.PI * 0.70), accessoryMat);
    visor.scale.set(1.0, 1.0, 1.25);
    visor.position.set(0, 0.024, headR * 0.55);
    visor.rotation.x = 0.16;
    headGroup.add(visor);
  } else if (p.accessory === 'beanie') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.12, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.55),
      accessoryMat
    );
    beanie.scale.set(0.99, 1.04, 1.03);
    beanie.position.set(0, 0.022, -0.008);
    beanie.rotation.x = -0.18;
    headGroup.add(beanie);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.09, 0.018, 6, 18), accessoryMat);
    cuff.rotation.x = Math.PI / 2 - 0.18;
    cuff.position.set(0, 0.026, -0.006);
    headGroup.add(cuff);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 7), accessoryMat);
    pom.position.set(0, headR * 1.24, -0.026);
    headGroup.add(pom);
  } else if (p.accessory === 'headband') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.08, 0.0095, 6, 18, Math.PI), accessoryMat);
    band.rotation.x = -0.26;
    band.position.set(0, 0.020, 0.010);
    headGroup.add(band);
  } else if (p.accessory === 'bowtie') {
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.034, 4), accessoryMat);
      wing.rotation.z = side * (Math.PI / 2);
      wing.position.set(side * 0.016, 0.478, 0.068);
      torsoGroup.add(wing);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.010, 6, 5), accessoryMat);
    knot.position.set(0, 0.478, 0.072);
    torsoGroup.add(knot);
  } else if (p.accessory === 'scarf') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.022, 7, 14), accessoryMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.495, 0.006);
    torsoGroup.add(ring);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.13, 4, 6), accessoryMat);
    tail.scale.set(1.1, 1.0, 0.48);
    tail.position.set(0.030, 0.39, 0.082);
    tail.rotation.z = -0.08;
    torsoGroup.add(tail);
  }

  // --- М'яке світлове кільце активного мікрофона біля плечей/під ногами ---
  const speakingRingMat = new THREE.MeshBasicMaterial({
    color: 0x34f5c5,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const speakingRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.205, 22), speakingRingMat);
  speakingRing.rotation.x = -Math.PI / 2;
  speakingRing.position.set(0, 0.015, 0);
  speakingRing.visible = false;
  root.add(speakingRing);
  disposables.push(speakingRingMat);

  // --- Компактний підпис імені (THREE.Sprite) ---
  const nameplate = createNameplateSprite();
  nameplate.sprite.position.set(0, 0.90, 0);
  hipPivot.add(nameplate.sprite);

  let isSeated = false;
  let isWalking = false;
  let handRaised = false;
  let speaking = false;
  let nameplateBaseVisible = true;

  let pulsePhase = 0;
  let walkPhase = 0;
  let breathPhase = Math.random() * Math.PI * 2;
  let blinkTimer = 2.0 + Math.random() * 4.0;
  let blinkDur = 0;

  let activeReaction = '';
  let reactionTimer = null;
  let nodPhase = 0;
  let targetHeadYaw = 0;
  let targetHeadPitch = 0;
  let targetTorsoYaw = 0;
  let currentMinimalMode = false;

  const tmpVec = new THREE.Vector3();

  function setLookAngles(yaw = 0, pitch = 0) {
    targetHeadYaw = THREE.MathUtils.clamp(yaw, -1.10, 1.10);
    targetTorsoYaw = THREE.MathUtils.clamp(yaw * 0.25, -0.26, 0.26);
    targetHeadPitch = THREE.MathUtils.clamp(pitch, -0.45, 0.45);
  }

  function redrawPlate(minimal = currentMinimalMode) {
    currentMinimalMode = minimal;
    nameplate.draw({
      name: p.displayName,
      role: p.role,
      handRaised,
      speaking,
      reaction: activeReaction,
      minimal
    });
  }
  redrawPlate(false);

  function triggerReaction(emoji) {
    activeReaction = emoji || '';
    nodPhase = Math.PI * 2;
    redrawPlate(currentMinimalMode);
    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => {
      activeReaction = '';
      redrawPlate(currentMinimalMode);
    }, 2500);
  }

  function setSeated(seated, seatObject = null) {
    isSeated = Boolean(seated);

    if (isSeated && seatObject) {
      isWalking = false;
      root.position.set(seatObject.position.x, 0, seatObject.position.z);
      const dx = seatObject.lookAt.x - seatObject.position.x;
      const dz = seatObject.lookAt.z - seatObject.position.z;
      root.rotation.y = Math.atan2(dx, dz);

      // Точна посадка тазу поверх сидіння (~0.056 м вище рівня поверхні стільця)
      hipPivot.position.y = (seatObject.position.y + 0.056) / scaleByAge;
      hipPivot.position.z = 0.025;

      // Природний нахил стегна (~8° вниз) і вертикальна гомілка, взуття на підлозі
      leftLeg.thighPivot.rotation.x = -1.42;
      rightLeg.thighPivot.rotation.x = -1.42;
      leftLeg.kneePivot.rotation.x = 1.42;
      rightLeg.kneePivot.rotation.x = 1.42;

      if (skirtGroup) {
        skirtGroup.rotation.x = -0.35;
        if (skirtFrontFlap) {
          skirtFrontFlap.rotation.x = -1.08;
          skirtFrontFlap.position.set(0, -0.055, 0.14);
        }
      }
    } else {
      hipPivot.position.y = 0.79;
      hipPivot.position.z = 0;
      leftLeg.thighPivot.rotation.x = 0;
      rightLeg.thighPivot.rotation.x = 0;
      leftLeg.kneePivot.rotation.x = 0;
      rightLeg.kneePivot.rotation.x = 0;

      if (skirtGroup) {
        skirtGroup.rotation.x = 0;
        if (skirtFrontFlap) {
          skirtFrontFlap.rotation.x = 0;
          skirtFrontFlap.position.set(0, -0.10, 0.088);
        }
      }
    }
  }

  function setPosition(x, y, z, yaw = null) {
    root.position.set(x, y, z);
    if (yaw !== null && yaw !== undefined) {
      root.rotation.y = yaw;
    }
  }

  function setWalking(walking) {
    isWalking = Boolean(walking) && !isSeated;
  }

  function setHandRaised(raised) {
    handRaised = Boolean(raised);
    redrawPlate(currentMinimalMode);
  }

  function setSpeaking(active) {
    speaking = Boolean(active);
    speakingRing.visible = speaking;
    redrawPlate(currentMinimalMode);
  }

  function setVisible(visible) {
    root.visible = Boolean(visible);
  }

  function setNameplateVisible(visible) {
    nameplateBaseVisible = Boolean(visible);
    if (!nameplateBaseVisible) {
      nameplate.sprite.visible = false;
    }
  }

  function update(dt, camera = null, opts = {}) {
    const t = 1 - Math.exp(-10 * dt);

    // М'яке дихання плечей/грудної клітки
    breathPhase += dt * 2.1;
    const breathLift = Math.sin(breathPhase) * 0.004;
    torsoGroup.position.y = breathLift;

    // Рідке природне моргання (раз на 3–6 секунд)
    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      blinkDur = 0.14;
      blinkTimer = 3.0 + Math.random() * 3.0;
    }
    let eyeScaleY = 1.0;
    if (blinkDur > 0) {
      blinkDur = Math.max(0, blinkDur - dt);
      const bPhase = 1 - blinkDur / 0.14;
      eyeScaleY = 1 - Math.sin(bPhase * Math.PI) * 0.88;
    }
    for (const eg of eyeGroups) {
      eg.scale.y = eyeScaleY;
    }

    // Ходьба або спокійне стояння / сидіння
    if (isWalking && !isSeated) {
      walkPhase += dt * 8.5;
      const swing = Math.sin(walkPhase) * 0.44;
      leftLeg.thighPivot.rotation.x = swing;
      rightLeg.thighPivot.rotation.x = -swing;
      leftLeg.kneePivot.rotation.x = Math.max(0, -swing * 0.52);
      rightLeg.kneePivot.rotation.x = Math.max(0, swing * 0.52);

      leftArm.armPivot.rotation.x = -swing * 0.58;
      leftArm.armPivot.rotation.z = 0.06;
      leftArm.armPivot.rotation.y = 0;
      leftArm.elbowPivot.rotation.x = -0.22;
    } else if (!isSeated) {
      leftLeg.thighPivot.rotation.x = THREE.MathUtils.lerp(leftLeg.thighPivot.rotation.x, 0, t);
      rightLeg.thighPivot.rotation.x = THREE.MathUtils.lerp(rightLeg.thighPivot.rotation.x, 0, t);
      leftLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(leftLeg.kneePivot.rotation.x, 0, t);
      rightLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(rightLeg.kneePivot.rotation.x, 0, t);

      leftArm.armPivot.rotation.x = THREE.MathUtils.lerp(leftArm.armPivot.rotation.x, 0, t);
      leftArm.armPivot.rotation.z = THREE.MathUtils.lerp(leftArm.armPivot.rotation.z, 0.08, t);
      leftArm.armPivot.rotation.y = THREE.MathUtils.lerp(leftArm.armPivot.rotation.y, 0, t);
      leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(leftArm.elbowPivot.rotation.x, -0.14, t);
    } else {
      // Сидяча поза лівої руки: природний згин у лікті поверх стільниці
      leftArm.armPivot.rotation.x = THREE.MathUtils.lerp(leftArm.armPivot.rotation.x, -0.32, t);
      leftArm.armPivot.rotation.z = THREE.MathUtils.lerp(leftArm.armPivot.rotation.z, 0.10, t);
      leftArm.armPivot.rotation.y = THREE.MathUtils.lerp(leftArm.armPivot.rotation.y, 0.16, t);
      leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(leftArm.elbowPivot.rotation.x, -1.16, t);
    }

    // Права рука (відпочинок / ходьба / природно зігнута піднята рука)
    const walkRightX = isWalking && !isSeated ? Math.sin(walkPhase) * 0.58 : 0;
    const targetRArmX = handRaised ? -2.35 : (isSeated ? -0.32 : walkRightX);
    const targetRArmZ = handRaised ? -0.22 : (isSeated ? -0.10 : -0.08);
    const targetRArmY = handRaised ? 0.08 : (isSeated ? -0.16 : 0);
    const targetRElbowX = handRaised ? -0.45 : (isSeated ? -1.16 : (isWalking ? -0.22 : -0.14));

    rightArm.armPivot.rotation.x = THREE.MathUtils.lerp(rightArm.armPivot.rotation.x, targetRArmX, t);
    rightArm.armPivot.rotation.z = THREE.MathUtils.lerp(rightArm.armPivot.rotation.z, targetRArmZ, t);
    rightArm.armPivot.rotation.y = THREE.MathUtils.lerp(rightArm.armPivot.rotation.y, targetRArmY, t);
    rightArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(rightArm.elbowPivot.rotation.x, targetRElbowX, t);

    // Активний мікрофон: плавне світлове кільце та легке погойдування голови
    let speakBobX = 0;
    let speakBobZ = 0;
    if (speaking) {
      pulsePhase += dt * 4.5;
      const s = 1 + Math.sin(pulsePhase) * 0.09;
      speakingRing.scale.set(s, s, 1);
      speakBobX = Math.sin(pulsePhase * 0.7) * 0.04;
      speakBobZ = Math.cos(pulsePhase * 0.5) * 0.035;
    }

    if (nodPhase > 0) {
      nodPhase = Math.max(0, nodPhase - dt * 10);
      headGroup.rotation.x = targetHeadPitch + Math.sin(nodPhase) * 0.16;
    } else {
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetHeadPitch + speakBobX, t);
    }
    headGroup.rotation.z = THREE.MathUtils.lerp(headGroup.rotation.z, speakBobZ, t);
    headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetHeadYaw, t);
    torsoGroup.rotation.y = THREE.MathUtils.lerp(torsoGroup.rotation.y, targetTorsoYaw, t);

    // Масштабування та розумне приховування таблички імені, щоб не перекривала дошку й екран
    if (!nameplateBaseVisible || !root.visible) {
      nameplate.sprite.visible = false;
    } else if (camera) {
      nameplate.sprite.getWorldPosition(tmpVec);
      const dist = camera.position.distanceTo(tmpVec);
      const isBoardFocus = Boolean(opts.hideNameplates);

      // Кутове обмеження розміру (близько до камери не роздувається!)
      const sizeFactor = THREE.MathUtils.clamp(dist / 3.2, 0.48, 1.12);
      nameplate.sprite.scale.set(nameplate.BASE_W * sizeFactor, nameplate.BASE_H * sizeFactor, 1);

      const wantMinimal = isBoardFocus && (handRaised || speaking || Boolean(activeReaction));
      if (wantMinimal !== currentMinimalMode) {
        redrawPlate(wantMinimal);
      }

      let targetAlpha = THREE.MathUtils.clamp((dist - 1.35) / 0.65, 0, 0.92);
      if (isBoardFocus) {
        targetAlpha = wantMinimal ? Math.min(targetAlpha, 0.42) : 0.0;
      } else if (dist < 1.8) {
        targetAlpha = Math.min(targetAlpha, 0.18);
      }

      nameplate.mat.opacity = THREE.MathUtils.lerp(nameplate.mat.opacity, targetAlpha, Math.min(1, dt * 10));
      nameplate.sprite.visible = nameplate.mat.opacity > 0.02;
    }
  }

  function dispose() {
    clearTimeout(reactionTimer);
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
    setPosition,
    setWalking,
    setHandRaised,
    setSpeaking,
    triggerReaction,
    setLookAngles,
    setVisible,
    setNameplateVisible,
    update,
    dispose
  };
}

/**
 * Ініціалізує менеджер аватарів у сцені.
 */
export function initAvatars(scene) {
  const activeAvatars = new Map();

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

  function update(dt, camera = null, opts = {}) {
    for (const av of activeAvatars.values()) {
      av.update(dt, camera, opts);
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

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Ініціалізує екран входу та оновлений редактор персонажа зі свотчами і 360° прев'ю.
 */
export function initAvatarEditor({ onEnter, onInspectWithoutAvatar } = {}) {
  const modal = document.getElementById('avatar-modal');
  const closeBtn = document.getElementById('avatar-modal-close');
  const previewCanvas = document.getElementById('avatar-preview-canvas');
  const randomBtn = document.getElementById('avatar-random-btn');
  const previewPoseBtns = document.querySelectorAll('[data-preview-pose]');

  const roleBtns = document.querySelectorAll('[data-role-choice]');
  const teacherEntryBox = document.getElementById('teacher-entry-mode');
  const teacherPosBtns = document.querySelectorAll('[data-teacher-pos]');

  const nameInput = document.getElementById('avatar-name');
  const nameError = document.getElementById('avatar-name-error');
  const genderSelect = document.getElementById('avatar-gender');
  const ageSelect = document.getElementById('avatar-age');
  const outfitSelect = document.getElementById('avatar-outfit');
  const bottomWrap = document.getElementById('avatar-bottom-wrap');
  const bottomBtns = document.querySelectorAll('[data-bottom-choice]');
  const hairSelect = document.getElementById('avatar-hair');
  const eyesSelect = document.getElementById('avatar-eyes');
  const facialHairWrap = document.getElementById('avatar-facial-hair-wrap');
  const facialHairSelect = document.getElementById('avatar-facial-hair');
  const accessorySelect = document.getElementById('avatar-accessory');

  const swatchContainers = {
    skinColor: { el: document.getElementById('swatch-skin'), palette: SKIN_PALETTE },
    hairColor: { el: document.getElementById('swatch-hair'), palette: HAIR_PALETTE },
    topColor: { el: document.getElementById('swatch-top'), palette: TOP_PALETTE },
    pantsColor: { el: document.getElementById('swatch-pants'), palette: PANTS_PALETTE },
    shoeColor: { el: document.getElementById('swatch-shoes'), palette: SHOE_PALETTE }
  };

  const enterBtn = document.getElementById('avatar-enter-btn');
  const inspectBtn = document.getElementById('avatar-inspect-btn');

  let profile = loadSavedProfile() || createDefaultProfile();
  if (profile.gender === 'female') profile.facialHair = 'none';

  let pRenderer = null;
  let pScene = null;
  let pCamera = null;
  let previewAvatar = null;
  let previewChair = null;
  let previewRaf = null;

  let previewPose = 'front'; // 'front' | 'back' | 'sit'
  let previewYaw = 0.18;
  let previewAutoSpin = true;
  let dragPointerId = null;
  let dragLastX = 0;

  function renderSwatches() {
    for (const [key, cfg] of Object.entries(swatchContainers)) {
      if (!cfg.el) continue;
      cfg.el.innerHTML = '';
      const currentVal = (profile[key] || '').toLowerCase();

      for (const hex of cfg.palette) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `swatch-btn${currentVal === hex.toLowerCase() ? ' is-selected' : ''}`;
        btn.style.backgroundColor = hex;
        btn.title = hex;
        btn.setAttribute('aria-label', hex);
        btn.addEventListener('click', () => {
          profile[key] = hex;
          renderSwatches();
          rebuildPreviewAvatar();
        });
        cfg.el.appendChild(btn);
      }

      // Компактний «+» для довільного відтінку за бажанням
      const customLabel = document.createElement('label');
      customLabel.className = 'swatch-btn swatch-custom';
      customLabel.title = 'Інший колір';
      customLabel.textContent = '+';
      const nativePicker = document.createElement('input');
      nativePicker.type = 'color';
      nativePicker.value = profile[key] || cfg.palette[0];
      nativePicker.addEventListener('input', () => {
        profile[key] = nativePicker.value;
        renderSwatches();
        rebuildPreviewAvatar();
      });
      customLabel.appendChild(nativePicker);
      cfg.el.appendChild(customLabel);
    }
  }

  function ensurePreviewRenderer() {
    if (pRenderer || !previewCanvas) return;
    pRenderer = new THREE.WebGLRenderer({ canvas: previewCanvas, antialias: true, alpha: true });
    pRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    pRenderer.setSize(230, 270, false);
    pRenderer.outputColorSpace = THREE.SRGBColorSpace;

    pScene = new THREE.Scene();
    pCamera = new THREE.PerspectiveCamera(38, 230 / 270, 0.1, 20);
    pCamera.position.set(0, 0.96, 2.72);
    pCamera.lookAt(0, 0.84, 0);

    // М'яке світле студійне освітлення (чорне волосся чітко читається)
    pScene.add(new THREE.HemisphereLight(0xffffff, 0xb8c8c0, 1.35));
    const dir = new THREE.DirectionalLight(0xfffaf2, 1.15);
    dir.position.set(1.6, 2.4, 2.4);
    pScene.add(dir);
    const rim = new THREE.DirectionalLight(0xd9f0ff, 0.55);
    rim.position.set(-1.6, 1.8, -1.8);
    pScene.add(rim);

    // Стилізований студійний стілець для режиму «Сидить»
    previewChair = new THREE.Group();
    const cMat = new THREE.MeshStandardMaterial({ color: 0x5d656d, roughness: 0.5 });
    const cLegMat = new THREE.MeshStandardMaterial({ color: 0x3b4147, roughness: 0.4, metalness: 0.5 });
    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.34), cMat);
    cSeat.position.set(0, 0.44, 0);
    previewChair.add(cSeat);
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.022), cMat);
    cBack.position.set(0, 0.67, -0.16);
    previewChair.add(cBack);
    for (const lx of [-0.15, 0.15]) {
      for (const lz of [-0.13, 0.13]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.44, 0.022), cLegMat);
        leg.position.set(lx, 0.22, lz);
        previewChair.add(leg);
      }
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.02), cLegMat);
      post.position.set(lx, 0.60, -0.16);
      previewChair.add(post);
    }
    previewChair.visible = false;
    pScene.add(previewChair);
  }

  function applyPreviewPose() {
    if (!previewAvatar) return;
    if (previewPose === 'sit') {
      previewAvatar.setSeated(true, {
        position: { x: 0, y: 0.44, z: 0 },
        lookAt: { x: 0, y: 0.44, z: 1 }
      });
      if (previewChair) previewChair.visible = true;
      pCamera?.position.set(0, 0.88, 2.35);
      pCamera?.lookAt(0, 0.68, 0);
    } else {
      previewAvatar.setSeated(false);
      if (previewChair) previewChair.visible = false;
      pCamera?.position.set(0, 0.96, 2.75);
      pCamera?.lookAt(0, 0.84, 0);
    }
    previewAvatar.group.rotation.y = previewYaw;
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
    previewAvatar.setNameplateVisible(false);
    pScene.add(previewAvatar.group);
    applyPreviewPose();
  }

  function renderPreviewLoop() {
    if (modal && modal.hidden) {
      previewRaf = null;
      return;
    }
    previewRaf = requestAnimationFrame(renderPreviewLoop);
    if (previewAvatar) {
      if (previewAutoSpin && dragPointerId === null) {
        previewYaw += 0.008;
        previewAvatar.group.rotation.y = previewYaw;
      }
      previewAvatar.update(0.016);
    }
    pRenderer?.render(pScene, pCamera);
  }

  // Плавне перетягування 3D-аватара мишкою/пальцем на 360°
  if (previewCanvas) {
    previewCanvas.addEventListener('pointerdown', (e) => {
      dragPointerId = e.pointerId;
      dragLastX = e.clientX;
      previewAutoSpin = false;
      previewCanvas.setPointerCapture?.(e.pointerId);
    });
    previewCanvas.addEventListener('pointermove', (e) => {
      if (dragPointerId !== e.pointerId) return;
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      previewYaw += dx * 0.014;
      if (previewAvatar) previewAvatar.group.rotation.y = previewYaw;
    });
    const endDrag = (e) => {
      if (dragPointerId === e.pointerId) dragPointerId = null;
    };
    previewCanvas.addEventListener('pointerup', endDrag);
    previewCanvas.addEventListener('pointercancel', endDrag);
  }

  previewPoseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.previewPose;
      previewPose = mode;
      previewAutoSpin = false;
      if (mode === 'front') previewYaw = 0.12;
      else if (mode === 'back') previewYaw = Math.PI - 0.18;
      else if (mode === 'sit') previewYaw = 0.45;
      previewPoseBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyPreviewPose();
    });
  });

  function syncTeacherControls() {
    if (teacherEntryBox) {
      teacherEntryBox.hidden = profile.role !== 'teacher';
    }
    teacherPosBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.teacherPos === (profile.teacherEntryMode || 'sit'));
    });
  }

  function syncGenderAndBottomControls() {
    const isFemale = profile.gender === 'female';
    if (isFemale) {
      profile.facialHair = 'none';
    }
    if (facialHairWrap) {
      facialHairWrap.hidden = isFemale;
    }
    if (facialHairSelect) {
      facialHairSelect.value = profile.facialHair || 'none';
    }
    const isDress = profile.outfitStyle === 'dress';
    if (bottomWrap) {
      bottomWrap.hidden = isDress;
    }
    bottomBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.bottomChoice === (profile.bottomStyle || 'pants'));
    });
  }

  function syncInputsFromProfile() {
    roleBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.roleChoice === profile.role);
    });
    syncTeacherControls();
    syncGenderAndBottomControls();
    if (nameInput) nameInput.value = profile.displayName || '';
    if (genderSelect) genderSelect.value = profile.gender;
    if (ageSelect) ageSelect.value = profile.ageGroup;
    if (outfitSelect) outfitSelect.value = profile.outfitStyle || 'tshirt';
    if (hairSelect) hairSelect.value = profile.hairStyle;
    if (eyesSelect) eyesSelect.value = profile.eyeColor || '#3b281e';
    if (accessorySelect) accessorySelect.value = profile.accessory;
    renderSwatches();
  }

  function readProfileFromInputs() {
    profile.displayName = nameInput ? nameInput.value.trim() : profile.displayName;
    profile.accountName = profile.displayName || (profile.role === 'teacher' ? 'Вчитель' : 'Учень');
    if (genderSelect) profile.gender = genderSelect.value;
    if (ageSelect) profile.ageGroup = ageSelect.value;
    if (outfitSelect) profile.outfitStyle = outfitSelect.value;
    if (hairSelect) profile.hairStyle = hairSelect.value;
    if (eyesSelect) profile.eyeColor = eyesSelect.value;
    if (facialHairSelect) {
      profile.facialHair = profile.gender === 'female' ? 'none' : facialHairSelect.value;
    }
    if (accessorySelect) profile.accessory = accessorySelect.value;
    syncGenderAndBottomControls();
  }

  function randomizeProfile() {
    const gender = pick(['male', 'female']);
    const maleHair = ['short', 'spiky', 'parted', 'curly', 'undercut', 'none'];
    const femaleHair = ['long', 'wavy', 'ponytail', 'bob', 'bun', 'braids', 'parted'];
    const maleOutfits = ['tshirt', 'hoodie', 'blazer', 'shirt', 'sweater', 'labcoat'];
    const femaleOutfits = ['tshirt', 'hoodie', 'blazer', 'shirt', 'sweater', 'labcoat', 'dress'];

    profile = {
      ...profile,
      gender,
      outfitStyle: pick(gender === 'female' ? femaleOutfits : maleOutfits),
      bottomStyle: gender === 'female' ? pick(['pants', 'skirt']) : 'pants',
      hairStyle: pick(gender === 'female' ? femaleHair : maleHair),
      facialHair: gender === 'male' ? pick(['none', 'none', 'stubble', 'beard']) : 'none',
      accessory: pick(['none', 'none', 'glasses', 'sunglasses', 'headphones', 'cap', 'beanie', 'headband', 'bowtie', 'scarf']),
      skinColor: pick(SKIN_PALETTE),
      topColor: pick(TOP_PALETTE),
      pantsColor: pick(PANTS_PALETTE),
      hairColor: pick(HAIR_PALETTE),
      eyeColor: pick(['#3b281e', '#2e6da4', '#2f7d4e', '#7a5c2e']),
      shoeColor: pick(SHOE_PALETTE)
    };
    syncInputsFromProfile();
    rebuildPreviewAvatar();
  }

  function validateName() {
    const val = (nameInput?.value || '').trim();
    if (profile.role === 'teacher') {
      if (nameError) nameError.textContent = '';
      return true;
    }
    const parts = val.split(/\s+/).filter((w) => w.length >= 2);
    if (parts.length < 2) {
      if (nameError) nameError.textContent = 'Введіть Прізвище та Ім’я (мінімум 2 слова)';
      return false;
    }
    if (nameError) nameError.textContent = '';
    return true;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const isStudentInvite = urlParams.get('role') === 'student';
  if (isStudentInvite) {
    profile.role = 'student';
    roleBtns.forEach((btn) => {
      if (btn.dataset.roleChoice === 'teacher') {
        btn.hidden = true;
      }
    });
  }

  roleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // TODO: у майбутньому реальна перевірка ролі вчителя перейде в правила безпеки Firebase
      if (isStudentInvite && btn.dataset.roleChoice === 'teacher') return;
      profile.role = btn.dataset.roleChoice;
      if (profile.role === 'teacher') {
        profile.ageGroup = 'adult';
        if (ageSelect) ageSelect.value = 'adult';
      } else if (profile.ageGroup === 'adult') {
        profile.ageGroup = 'teen';
        if (ageSelect) ageSelect.value = 'teen';
      }
      roleBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      syncTeacherControls();
      validateName();
      rebuildPreviewAvatar();
    });
  });

  teacherPosBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      profile.teacherEntryMode = btn.dataset.teacherPos;
      syncTeacherControls();
    });
  });

  bottomBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      profile.bottomStyle = btn.dataset.bottomChoice;
      syncGenderAndBottomControls();
      rebuildPreviewAvatar();
    });
  });

  randomBtn?.addEventListener('click', randomizeProfile);

  [nameInput, genderSelect, ageSelect, outfitSelect, hairSelect, eyesSelect, facialHairSelect, accessorySelect]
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
    previewPose = 'front';
    previewYaw = 0.16;
    previewAutoSpin = true;
    previewPoseBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.previewPose === 'front'));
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
