import * as THREE from 'three';

const PROFILE_STORAGE_KEY = '11room_profile_v1';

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
    skinColor: '#f1c29b',
    topColor: '#2e7d57',
    pantsColor: '#2f3e4e',
    hairStyle: 'short',
    hairColor: '#3b281e',
    eyeColor: '#3b281e',
    facialHair: 'none',
    shoeColor: '#202428',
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

  function draw({ name, role, handRaised, speaking, reaction }) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const prefix = reaction ? `${reaction} ` : (handRaised ? '✋ ' : (speaking ? '🎤 ' : ''));
    const roleTag = role === 'teacher' ? ' · Вчитель' : '';
    const label = `${prefix}${name || 'Учень'}${roleTag}`;

    ctx.font = '700 28px system-ui, -apple-system, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    const textW = Math.min(440, ctx.measureText(label).width);
    const pillW = Math.max(150, textW + 44);
    const pillH = 60;
    const x = (canvas.width - pillW) / 2;
    const y = (canvas.height - pillH) / 2;

    ctx.fillStyle = speaking
      ? 'rgba(13, 74, 58, 0.92)'
      : role === 'teacher'
        ? 'rgba(110, 32, 30, 0.88)'
        : 'rgba(18, 28, 24, 0.84)';
    ctx.beginPath();
    ctx.roundRect(x, y, pillW, pillH, 28);
    ctx.fill();

    ctx.lineWidth = speaking || reaction ? 5 : 3;
    ctx.strokeStyle = speaking
      ? '#34f5c5'
      : reaction
        ? '#81c995'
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
 * Конструктор легкого Low-Poly 3D-аватара з чіткими статевими пропорціями та без застрягання у меблях.
 *
 * @param {object} profile
 */
export function createAvatar(profile) {
  const p = { ...createDefaultProfile(), ...profile };
  const root = new THREE.Group();

  const isMale = p.gender === 'male';
  const isFemale = p.gender === 'female';
  const scaleByAge = p.ageGroup === 'teen' ? 0.94 : p.ageGroup === 'adult' ? 1.05 : 1.0;

  // Виразні пропорції тіла залежно від статі
  const shoulderW = isMale ? 0.38 : isFemale ? 0.275 : 0.32;
  const chestRadiusTop = isMale ? 0.148 : isFemale ? 0.112 : 0.128;
  const waistRadius = isMale ? 0.118 : isFemale ? 0.086 : 0.104;
  const hipWidth = isMale ? 0.24 : isFemale ? 0.27 : 0.24;
  const armRadius = isMale ? 0.045 : isFemale ? 0.035 : 0.040;
  const legRadius = isMale ? 0.058 : isFemale ? 0.047 : 0.052;
  const legOffsetX = isMale ? 0.078 : isFemale ? 0.068 : 0.072;

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scaleByAge);
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: p.skinColor, roughness: 0.72 });
  const topMat = new THREE.MeshStandardMaterial({ color: p.topColor, roughness: 0.74 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: p.pantsColor, roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: p.shoeColor || '#202428', roughness: 0.68 });
  const hairMat = new THREE.MeshStandardMaterial({ color: p.hairColor, roughness: 0.76 });
  const eyeIrisMat = new THREE.MeshStandardMaterial({ color: p.eyeColor || '#3b281e', roughness: 0.35 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: '#f7f9fa', roughness: 0.4 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1b1e22', roughness: 0.5 });
  const innerShirtMat = new THREE.MeshStandardMaterial({ color: '#eef2f5', roughness: 0.75 });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#3949ab', roughness: 0.5 });

  const disposables = [
    skinMat, topMat, pantsMat, shoeMat, hairMat,
    eyeIrisMat, scleraMat, darkMat, innerShirtMat, accentMat
  ];
  const hitMeshes = [];
  const tagHit = (mesh) => {
    mesh.userData.avatarUid = p.uid;
    hitMeshes.push(mesh);
  };

  // --- Таз і ноги ---
  const hipPivot = new THREE.Group();
  hipPivot.position.set(0, 0.76, 0);
  bodyGroup.add(hipPivot);

  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(waistRadius * 1.02, hipWidth * 0.52, 0.12, 10),
    pantsMat
  );
  pelvis.scale.set(1.05, 1, 0.68);
  pelvis.position.set(0, 0.03, 0);
  pelvis.castShadow = true;
  tagHit(pelvis);
  hipPivot.add(pelvis);

  // Якщо обрано спідницю або сукню — додаємо легку трапецієподібну спідницю поверх тазу
  let skirtMesh = null;
  if (p.outfitStyle === 'skirt' || p.outfitStyle === 'dress') {
    skirtMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(waistRadius * 1.06, hipWidth * 0.72, 0.22, 12),
      p.outfitStyle === 'dress' ? topMat : pantsMat
    );
    skirtMesh.scale.set(1.04, 1, 0.72);
    skirtMesh.position.set(0, -0.04, 0.02);
    skirtMesh.castShadow = true;
    tagHit(skirtMesh);
    hipPivot.add(skirtMesh);
  }

  function buildLeg(offsetX) {
    const thighPivot = new THREE.Group();
    thighPivot.position.set(offsetX, -0.01, 0);

    const thighMat = pantsMat;
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(legRadius, legRadius * 0.85, 0.30, 8), thighMat);
    thigh.position.set(0, -0.15, 0);
    thigh.castShadow = true;
    thighPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.30, 0);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(legRadius * 0.84, legRadius * 0.72, 0.38, 8), thighMat);
    shin.position.set(0, -0.19, 0);
    shin.castShadow = true;
    kneePivot.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.06, 0.145), shoeMat);
    shoe.position.set(0, -0.40, 0.028);
    shoe.castShadow = true;
    kneePivot.add(shoe);

    thighPivot.add(kneePivot);
    hipPivot.add(thighPivot);
    return { thighPivot, kneePivot };
  }

  const leftLeg = buildLeg(-legOffsetX);
  const rightLeg = buildLeg(legOffsetX);

  // --- Тулуб (різні силуети для чоловіка та жінки) ---
  const torsoGroup = new THREE.Group();
  hipPivot.add(torsoGroup);

  const torsoMat = p.outfitStyle === 'labcoat' ? innerShirtMat : topMat;

  if (isFemale) {
    const lowerTorso = new THREE.Mesh(
      new THREE.CylinderGeometry(waistRadius, hipWidth * 0.50, 0.17, 10),
      torsoMat
    );
    lowerTorso.scale.set(1.02, 1, 0.65);
    lowerTorso.position.set(0, 0.16, 0);
    lowerTorso.castShadow = true;
    tagHit(lowerTorso);
    torsoGroup.add(lowerTorso);

    const upperTorso = new THREE.Mesh(
      new THREE.CylinderGeometry(chestRadiusTop, waistRadius, 0.27, 10),
      torsoMat
    );
    upperTorso.scale.set(1.05, 1, 0.70);
    upperTorso.position.set(0, 0.37, 0);
    upperTorso.castShadow = true;
    tagHit(upperTorso);
    torsoGroup.add(upperTorso);

    const chestAccent = new THREE.Mesh(
      new THREE.SphereGeometry(0.082, 8, 6),
      torsoMat
    );
    chestAccent.scale.set(1.22, 0.75, 0.68);
    chestAccent.position.set(0, 0.38, 0.045);
    torsoGroup.add(chestAccent);
  } else {
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(chestRadiusTop, waistRadius, 0.44, 10),
      torsoMat
    );
    torso.scale.set(1.08, 1, 0.64);
    torso.position.set(0, 0.30, 0);
    torso.castShadow = true;
    tagHit(torso);
    torsoGroup.add(torso);
  }

  // Деталі одягу
  if (p.outfitStyle === 'hoodie') {
    const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.025, 6, 12), topMat);
    hoodCollar.rotation.x = Math.PI / 2 + 0.15;
    hoodCollar.position.set(0, 0.51, -0.02);
    torsoGroup.add(hoodCollar);

    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.025), topMat);
    pocket.position.set(0, 0.21, 0.085);
    torsoGroup.add(pocket);
  } else if (p.outfitStyle === 'blazer') {
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.18, 0.02), innerShirtMat);
    shirtV.position.set(0, 0.41, chestRadiusTop * 0.58);
    torsoGroup.add(shirtV);

    for (const side of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.025), topMat);
      lapel.position.set(side * 0.042, 0.40, chestRadiusTop * 0.60);
      lapel.rotation.z = side * 0.18;
      torsoGroup.add(lapel);
    }
  } else if (p.outfitStyle === 'shirt') {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.015, 6, 12), innerShirtMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.51, 0.01);
    torsoGroup.add(collar);

    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.22, 0.018), accentMat);
    tie.position.set(0, 0.37, chestRadiusTop * 0.63);
    torsoGroup.add(tie);
  } else if (p.outfitStyle === 'sweater') {
    const turtleneck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.06, 10), topMat);
    turtleneck.position.set(0, 0.53, 0);
    torsoGroup.add(turtleneck);
  } else if (p.outfitStyle === 'labcoat') {
    const innerTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.02), topMat);
    innerTop.position.set(0, 0.34, chestRadiusTop * 0.58);
    torsoGroup.add(innerTop);

    const coatSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(waistRadius * 1.04, hipWidth * 0.62, 0.22, 10),
      innerShirtMat
    );
    coatSkirt.scale.set(1.04, 1, 0.68);
    coatSkirt.position.set(0, -0.02, 0);
    torsoGroup.add(coatSkirt);
  }

  // --- Руки з плавними плечовими з'єднаннями ---
  function buildArm(side) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * (shoulderW * 0.50 + armRadius * 0.45), 0.47, 0);

    const armTopMat = p.outfitStyle === 'labcoat' ? innerShirtMat : topMat;
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(armRadius * 1.05, 8, 6), armTopMat);
    armPivot.add(shoulderCap);

    const isLongSleeve = ['hoodie', 'blazer', 'shirt', 'sweater', 'labcoat'].includes(p.outfitStyle);
    const sleeveLen = isLongSleeve ? 0.34 : 0.19;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(armRadius, armRadius * 0.85, sleeveLen, 8), armTopMat);
    sleeve.position.set(0, -sleeveLen / 2, 0);
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const forearmLen = 0.40 - sleeveLen;
    if (forearmLen > 0.02) {
      const forearm = new THREE.Mesh(
        new THREE.CylinderGeometry(armRadius * 0.82, armRadius * 0.68, forearmLen, 8),
        skinMat
      );
      forearm.position.set(0, -sleeveLen - forearmLen / 2, 0);
      forearm.castShadow = true;
      armPivot.add(forearm);
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(armRadius * 0.8, 8, 6), skinMat);
    hand.position.set(0, -0.41, 0);
    armPivot.add(hand);

    hipPivot.add(armPivot);
    return armPivot;
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // --- Шия та голова ---
  const neckRadius = isMale ? 0.048 : isFemale ? 0.036 : 0.042;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(neckRadius, neckRadius * 1.12, 0.075, 8), skinMat);
  neck.position.set(0, 0.55, 0);
  hipPivot.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.69, 0);
  hipPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.114, 12, 10), skinMat);
  if (isMale) {
    head.scale.set(1.02, 1.03, 0.98);
  } else if (isFemale) {
    head.scale.set(0.95, 1.0, 0.96);
  }
  head.castShadow = true;
  tagHit(head);
  headGroup.add(head);

  // --- Вуха ---
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), skinMat);
    ear.scale.set(0.45, 1.1, 0.75);
    ear.position.set(side * 0.110, -0.002, -0.004);
    headGroup.add(ear);
  }

  // --- Ніс ---
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.036, 6), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, -0.010, 0.114);
  headGroup.add(nose);

  // --- Рот / Губи ---
  const lipMat = new THREE.MeshStandardMaterial({
    color: isFemale ? '#c45b64' : '#a8655e',
    roughness: 0.6
  });
  disposables.push(lipMat);
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.018, 0.0045, 6, 10, Math.PI * 0.85),
    lipMat
  );
  mouth.rotation.z = Math.PI + Math.PI * 0.075;
  mouth.rotation.x = 0.25;
  mouth.position.set(0, -0.044, 0.104);
  headGroup.add(mouth);

  // --- Делікатний рум'янець для жіночого/підліткового обличчя ---
  if (isFemale || p.ageGroup === 'teen') {
    const blushMat = new THREE.MeshStandardMaterial({
      color: '#e68a8a',
      transparent: true,
      opacity: isFemale ? 0.38 : 0.20,
      roughness: 0.9
    });
    disposables.push(blushMat);
    for (const bx of [-0.056, 0.056]) {
      const blush = new THREE.Mesh(new THREE.CircleGeometry(0.018, 8), blushMat);
      blush.position.set(bx, -0.018, 0.100);
      blush.rotation.y = bx < 0 ? -0.45 : 0.45;
      headGroup.add(blush);
    }
  }

  // --- Очі (білок + кольорова райдужка + вії/брови) ---
  for (const ex of [-0.038, 0.038]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), scleraMat);
    sclera.scale.set(1, 1, 0.55);
    sclera.position.set(ex, 0.012, 0.102);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 6), eyeIrisMat);
    iris.scale.set(1, 1, 0.5);
    iris.position.set(ex, 0.012, 0.108);
    headGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 6), darkMat);
    pupil.position.set(ex, 0.012, 0.112);
    headGroup.add(pupil);

    // Брови
    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, isFemale ? 0.0045 : 0.008, 0.006),
      hairMat
    );
    brow.position.set(ex, 0.034, 0.106);
    brow.rotation.z = ex < 0 ? 0.06 : -0.06;
    headGroup.add(brow);
  }

  // --- Щетина / Борода (ніколи не відображається на жіночому аватарі) ---
  if (!isFemale) {
    if (p.facialHair === 'stubble') {
      const stubble = new THREE.Mesh(
        new THREE.SphereGeometry(0.115, 10, 6, 0, Math.PI * 2, Math.PI * 0.58, Math.PI * 0.36),
        hairMat
      );
      stubble.scale.set(1.01, 0.98, 1.02);
      headGroup.add(stubble);
    } else if (p.facialHair === 'beard') {
      const beard = new THREE.Mesh(
        new THREE.SphereGeometry(0.118, 10, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45),
        hairMat
      );
      beard.position.set(0, -0.018, 0.01);
      beard.scale.set(1.02, 1.15, 1.04);
      headGroup.add(beard);
    }
  }

  // --- Зачіска (12 варіантів) ---
  if (p.hairStyle !== 'none') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.120, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.54),
      hairMat
    );
    cap.rotation.x = -0.18;
    headGroup.add(cap);

    if (p.hairStyle === 'spiky') {
      for (let i = -2; i <= 2; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.065, 5), hairMat);
        spike.position.set(i * 0.032, 0.125, 0.02 - Math.abs(i) * 0.012);
        spike.rotation.z = -i * 0.15;
        spike.rotation.x = 0.15;
        headGroup.add(spike);
      }
    } else if (p.hairStyle === 'parted') {
      const sideWave = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.09), hairMat);
      sideWave.position.set(-0.04, 0.095, 0.06);
      sideWave.rotation.z = 0.18;
      headGroup.add(sideWave);
    } else if (p.hairStyle === 'curly') {
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.042, 7, 6), hairMat);
        puff.position.set(Math.cos(ang) * 0.082, 0.075 + (i % 2) * 0.025, Math.sin(ang) * 0.078);
        headGroup.add(puff);
      }
    } else if (p.hairStyle === 'undercut') {
      const topWave = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.15), hairMat);
      topWave.position.set(0.01, 0.112, 0.015);
      topWave.rotation.z = -0.10;
      headGroup.add(topWave);
    } else if (p.hairStyle === 'long' || p.hairStyle === 'wavy') {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.10), hairMat);
      drape.position.set(0, -0.09, -0.062);
      headGroup.add(drape);
      for (const sx of [-0.095, 0.095]) {
        const strand = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024, p.hairStyle === 'wavy' ? 0.032 : 0.020, 0.24, 6),
          hairMat
        );
        strand.position.set(sx, -0.06, 0.025);
        headGroup.add(strand);
      }
    } else if (p.hairStyle === 'ponytail') {
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.020, 0.22, 8), hairMat);
      tail.position.set(0, -0.03, -0.13);
      tail.rotation.x = 0.35;
      headGroup.add(tail);
    } else if (p.hairStyle === 'bob') {
      const bob = new THREE.Mesh(
        new THREE.CylinderGeometry(0.122, 0.132, 0.16, 10, 1, false, Math.PI * 0.45, Math.PI * 1.1),
        hairMat
      );
      bob.position.set(0, -0.02, -0.015);
      headGroup.add(bob);
    } else if (p.hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6), hairMat);
      bun.position.set(0, 0.105, -0.095);
      headGroup.add(bun);
    } else if (p.hairStyle === 'braids') {
      for (const bx of [-0.105, 0.105]) {
        const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.015, 0.26, 6), hairMat);
        braid.position.set(bx, -0.08, -0.02);
        braid.rotation.z = bx < 0 ? -0.12 : 0.12;
        headGroup.add(braid);
      }
    }
  }

  // --- Аксесуар (9 варіантів) ---
  if (p.accessory === 'glasses' || p.accessory === 'sunglasses') {
    const isSun = p.accessory === 'sunglasses';
    for (const gx of [-0.038, 0.038]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.004, 6, 12), darkMat);
      rim.position.set(gx, 0.012, 0.114);
      headGroup.add(rim);
      if (isSun) {
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), darkMat);
        lens.position.set(gx, 0.012, 0.113);
        headGroup.add(lens);
      }
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.005, 0.005), darkMat);
    bridge.position.set(0, 0.014, 0.114);
    headGroup.add(bridge);
  } else if (p.accessory === 'headphones') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.012, 6, 14, Math.PI), darkMat);
    headGroup.add(band);
    for (const hx of [-0.124, 0.124]) {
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
  } else if (p.accessory === 'beanie') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(0.126, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      accentMat
    );
    beanie.position.set(0, 0.024, -0.01);
    beanie.rotation.x = -0.18;
    headGroup.add(beanie);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), accentMat);
    pom.position.set(0, 0.15, -0.03);
    headGroup.add(pom);
  } else if (p.accessory === 'headband') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.011, 6, 16, Math.PI), accentMat);
    band.rotation.x = -0.25;
    band.position.set(0, 0.025, 0.01);
    headGroup.add(band);
  } else if (p.accessory === 'bowtie') {
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.036, 4), accentMat);
      wing.rotation.z = side * (Math.PI / 2);
      wing.position.set(side * 0.018, 0.51, 0.072);
      hipPivot.add(wing);
    }
  } else if (p.accessory === 'scarf') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.024, 6, 14), accentMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.525, 0.008);
    hipPivot.add(ring);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.02), accentMat);
    tail.position.set(0.032, 0.43, 0.088);
    tail.rotation.z = -0.08;
    hipPivot.add(tail);
  }

  // --- Індикатор активного мікрофона ---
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
  nameplate.sprite.position.set(0, 0.88, 0);
  hipPivot.add(nameplate.sprite);

  let isSeated = false;
  let isWalking = false;
  let handRaised = false;
  let speaking = false;
  let currentArmX = 0;
  let pulsePhase = 0;
  let walkPhase = 0;
  let activeReaction = '';
  let reactionTimer = null;
  let nodPhase = 0;
  let targetHeadYaw = 0;
  let targetHeadPitch = 0;
  let targetTorsoYaw = 0;

  function setLookAngles(yaw = 0, pitch = 0) {
    targetHeadYaw = THREE.MathUtils.clamp(yaw, -1.15, 1.15);
    targetTorsoYaw = THREE.MathUtils.clamp(yaw * 0.25, -0.28, 0.28);
    targetHeadPitch = THREE.MathUtils.clamp(pitch, -0.45, 0.45);
  }

  function redrawPlate() {
    nameplate.draw({
      name: p.displayName,
      role: p.role,
      handRaised,
      speaking,
      reaction: activeReaction
    });
  }
  redrawPlate();

  function triggerReaction(emoji) {
    activeReaction = emoji || '';
    nodPhase = Math.PI * 2;
    redrawPlate();
    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => {
      activeReaction = '';
      redrawPlate();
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

      // Точна посадка поверх сидіння (+0.068) і легкий зсув уперед (+0.03),
      // щоб спина/волосся не застрягали у спинці стільця, а коліна не чіпали парту
      hipPivot.position.y = (seatObject.position.y / scaleByAge) + 0.068;
      hipPivot.position.z = 0.03;
      leftLeg.thighPivot.rotation.x = -Math.PI / 2;
      rightLeg.thighPivot.rotation.x = -Math.PI / 2;
      leftLeg.kneePivot.rotation.x = Math.PI / 2;
      rightLeg.kneePivot.rotation.x = Math.PI / 2;
      leftArm.rotation.x = -0.28;
      leftArm.rotation.z = 0.06;
      rightArm.rotation.z = -0.06;
      if (skirtMesh) {
        skirtMesh.rotation.x = -Math.PI / 2 + 0.12;
        skirtMesh.position.set(0, 0.015, 0.11);
      }
    } else {
      hipPivot.position.y = 0.76;
      hipPivot.position.z = 0;
      leftLeg.thighPivot.rotation.x = 0;
      rightLeg.thighPivot.rotation.x = 0;
      leftLeg.kneePivot.rotation.x = 0;
      rightLeg.kneePivot.rotation.x = 0;
      leftArm.rotation.x = 0;
      leftArm.rotation.z = 0;
      rightArm.rotation.z = 0;
      if (skirtMesh) {
        skirtMesh.rotation.x = 0;
        skirtMesh.position.set(0, -0.04, 0.02);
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

  function setNameplateVisible(visible) {
    nameplate.sprite.visible = Boolean(visible);
  }

  function update(dt) {
    const t = 1 - Math.exp(-10 * dt);

    if (isWalking && !isSeated) {
      walkPhase += dt * 8.5;
      const swing = Math.sin(walkPhase) * 0.45;
      leftLeg.thighPivot.rotation.x = swing;
      rightLeg.thighPivot.rotation.x = -swing;
      leftLeg.kneePivot.rotation.x = Math.max(0, -swing * 0.5);
      rightLeg.kneePivot.rotation.x = Math.max(0, swing * 0.5);
      leftArm.rotation.x = -swing * 0.65;
    } else if (!isSeated) {
      leftLeg.thighPivot.rotation.x = THREE.MathUtils.lerp(leftLeg.thighPivot.rotation.x, 0, t);
      rightLeg.thighPivot.rotation.x = THREE.MathUtils.lerp(rightLeg.thighPivot.rotation.x, 0, t);
      leftLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(leftLeg.kneePivot.rotation.x, 0, t);
      rightLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(rightLeg.kneePivot.rotation.x, 0, t);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, t);
    }

    const restingArmX = isSeated ? -0.28 : (isWalking ? -leftArm.rotation.x : 0);
    const targetArmX = handRaised ? -2.75 : restingArmX;
    currentArmX = THREE.MathUtils.lerp(currentArmX, targetArmX, t);
    rightArm.rotation.x = currentArmX;
    rightArm.rotation.z = handRaised ? -0.15 : (isSeated ? -0.06 : 0);

    if (speaking) {
      pulsePhase += dt * 5;
      const s = 1 + Math.sin(pulsePhase) * 0.12;
      speakingRing.scale.set(s, s, 1);
    }

    if (nodPhase > 0) {
      nodPhase = Math.max(0, nodPhase - dt * 10);
      headGroup.rotation.x = targetHeadPitch + Math.sin(nodPhase) * 0.18;
    } else {
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetHeadPitch, t);
    }
    headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetHeadYaw, t);
    torsoGroup.rotation.y = THREE.MathUtils.lerp(torsoGroup.rotation.y, targetTorsoYaw, t);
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

const RANDOM_SKIN = ['#f6d2b5', '#f1c29b', '#e5b288', '#d49a6a', '#a66d46'];
const RANDOM_TOPS = ['#2e7d57', '#3a6b8c', '#e05d6f', '#5c6bc0', '#d9822b', '#7e57c2', '#37474f', '#b83b5e'];
const RANDOM_PANTS = ['#2f3e4e', '#242933', '#3d4c5c', '#4b3e35', '#2c4a3e', '#523a48'];
const RANDOM_HAIR_COLORS = ['#1d1b1a', '#3b281e', '#6f4a2e', '#b57b3c', '#c85a32', '#9e8f7b'];
const RANDOM_EYES = ['#3b281e', '#2e6da4', '#2f7d4e', '#7a5c2e'];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Ініціалізує екран входу та редактор персонажа з міні-попереднім 3D-переглядом.
 */
export function initAvatarEditor({ onEnter, onInspectWithoutAvatar } = {}) {
  const modal = document.getElementById('avatar-modal');
  const closeBtn = document.getElementById('avatar-modal-close');
  const previewCanvas = document.getElementById('avatar-preview-canvas');
  const randomBtn = document.getElementById('avatar-random-btn');

  const roleBtns = document.querySelectorAll('[data-role-choice]');
  const teacherEntryBox = document.getElementById('teacher-entry-mode');
  const teacherPosBtns = document.querySelectorAll('[data-teacher-pos]');

  const nameInput = document.getElementById('avatar-name');
  const nameError = document.getElementById('avatar-name-error');
  const genderSelect = document.getElementById('avatar-gender');
  const ageSelect = document.getElementById('avatar-age');
  const outfitSelect = document.getElementById('avatar-outfit');
  const hairSelect = document.getElementById('avatar-hair');
  const eyesSelect = document.getElementById('avatar-eyes');
  const facialHairWrap = document.getElementById('avatar-facial-hair-wrap');
  const facialHairSelect = document.getElementById('avatar-facial-hair');
  const accessorySelect = document.getElementById('avatar-accessory');
  const skinInput = document.getElementById('avatar-skin');
  const topInput = document.getElementById('avatar-top');
  const pantsInput = document.getElementById('avatar-pants');
  const hairColorInput = document.getElementById('avatar-hair-color');
  const shoeInput = document.getElementById('avatar-shoes');

  const enterBtn = document.getElementById('avatar-enter-btn');
  const inspectBtn = document.getElementById('avatar-inspect-btn');

  let profile = loadSavedProfile() || createDefaultProfile();
  if (profile.gender === 'female') profile.facialHair = 'none';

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

    pScene.add(new THREE.HemisphereLight(0xffffff, 0x4a5568, 1.15));
    const dir = new THREE.DirectionalLight(0xfff8ee, 1.25);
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

  function syncTeacherControls() {
    if (teacherEntryBox) {
      teacherEntryBox.hidden = profile.role !== 'teacher';
    }
    teacherPosBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.teacherPos === (profile.teacherEntryMode || 'sit'));
    });
  }

  function syncGenderControls() {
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
  }

  function syncInputsFromProfile() {
    roleBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.roleChoice === profile.role);
    });
    syncTeacherControls();
    syncGenderControls();
    if (nameInput) nameInput.value = profile.displayName || '';
    if (genderSelect) genderSelect.value = profile.gender;
    if (ageSelect) ageSelect.value = profile.ageGroup;
    if (outfitSelect) outfitSelect.value = profile.outfitStyle || 'tshirt';
    if (hairSelect) hairSelect.value = profile.hairStyle;
    if (eyesSelect) eyesSelect.value = profile.eyeColor || '#3b281e';
    if (accessorySelect) accessorySelect.value = profile.accessory;
    if (skinInput) skinInput.value = profile.skinColor;
    if (topInput) topInput.value = profile.topColor;
    if (pantsInput) pantsInput.value = profile.pantsColor;
    if (hairColorInput) hairColorInput.value = profile.hairColor;
    if (shoeInput) shoeInput.value = profile.shoeColor || '#202428';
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
    if (skinInput) profile.skinColor = skinInput.value;
    if (topInput) profile.topColor = topInput.value;
    if (pantsInput) profile.pantsColor = pantsInput.value;
    if (hairColorInput) profile.hairColor = hairColorInput.value;
    if (shoeInput) profile.shoeColor = shoeInput.value;
    syncGenderControls();
  }

  function randomizeProfile() {
    const gender = pick(['male', 'female']);
    const maleHair = ['short', 'spiky', 'parted', 'curly', 'undercut', 'none'];
    const femaleHair = ['long', 'wavy', 'ponytail', 'bob', 'bun', 'braids'];
    const maleOutfits = ['tshirt', 'hoodie', 'blazer', 'shirt', 'sweater', 'labcoat'];
    const femaleOutfits = ['tshirt', 'hoodie', 'blazer', 'shirt', 'sweater', 'labcoat', 'skirt', 'dress'];

    profile = {
      ...profile,
      gender,
      outfitStyle: pick(gender === 'female' ? femaleOutfits : maleOutfits),
      hairStyle: pick(gender === 'female' ? femaleHair : maleHair),
      facialHair: gender === 'male' ? pick(['none', 'none', 'stubble', 'beard']) : 'none',
      accessory: pick(['none', 'none', 'glasses', 'sunglasses', 'headphones', 'cap', 'beanie', 'headband', 'bowtie', 'scarf']),
      skinColor: pick(RANDOM_SKIN),
      topColor: pick(RANDOM_TOPS),
      pantsColor: pick(RANDOM_PANTS),
      hairColor: pick(RANDOM_HAIR_COLORS),
      eyeColor: pick(RANDOM_EYES),
      shoeColor: pick(['#202428', '#3c2e28', '#dce1e6', '#2b3b4e'])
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

  randomBtn?.addEventListener('click', randomizeProfile);

  [
    nameInput, genderSelect, ageSelect, outfitSelect, hairSelect,
    eyesSelect, facialHairSelect, accessorySelect,
    skinInput, topInput, pantsInput, hairColorInput, shoeInput
  ]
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
