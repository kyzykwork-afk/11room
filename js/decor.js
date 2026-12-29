import * as THREE from 'three';

function tagDecor(root, id, label, list) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.decorId = id;
      obj.userData.decorLabel = label;
      if (list) list.push(obj);
    }
  });
}

/**
 * Створює деталізований шкільний мікроскоп за референсом (U-подібна основа, вигнутий штатив,
 * тубус з окуляром, револьвер із 3 об'єктивами, предметний столик із затискачами, ручки фокуса, дзеркальце).
 */
export function createMicroscope(mats, decorMeshes = []) {
  const group = new THREE.Group();

  const bodyMat = mats.microscopeBody || new THREE.MeshStandardMaterial({ color: 0xe4e7ea, roughness: 0.34, metalness: 0.22 });
  const darkMat = mats.monitorBody || new THREE.MeshStandardMaterial({ color: 0x202428, roughness: 0.45, metalness: 0.25 });
  const chromeMat = mats.aluminum || new THREE.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.2, metalness: 0.82 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xcbe3f5, roughness: 0.08, metalness: 0.9 });

  // 1. U-подібна основа (дві передні ніжки + задній блок)
  const rearBase = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.07), bodyMat);
  rearBase.position.set(0, 0.012, -0.045);
  rearBase.castShadow = true;
  group.add(rearBase);

  for (const sx of [-0.042, 0.042]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.020, 0.13), bodyMat);
    foot.position.set(sx, 0.010, 0.02);
    foot.rotation.y = sx < 0 ? 0.10 : -0.10;
    foot.castShadow = true;
    group.add(foot);
  }

  // 2. Нижня стійка та дзеркальце з вилкою
  const lowerPillar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.085, 0.04), bodyMat);
  lowerPillar.position.set(0, 0.055, -0.045);
  group.add(lowerPillar);

  const mirrorYoke = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.003, 6, 12, Math.PI), darkMat);
  mirrorYoke.rotation.z = Math.PI;
  mirrorYoke.position.set(0, 0.048, 0.018);
  group.add(mirrorYoke);

  const mirrorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.005, 12), mirrorMat);
  mirrorDisc.rotation.x = 0.35;
  mirrorDisc.position.set(0, 0.044, 0.018);
  group.add(mirrorDisc);

  // 3. Предметний столик із затискачами
  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.012, 0.115), darkMat);
  stage.position.set(0, 0.105, 0.018);
  stage.castShadow = true;
  group.add(stage);

  for (const cx of [-0.032, 0.032]) {
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.003, 0.045), chromeMat);
    clip.position.set(cx, 0.113, 0.008);
    clip.rotation.y = cx < 0 ? 0.18 : -0.18;
    group.add(clip);
  }

  // 4. Вигнутий C-подібний штатив + ручки фокусування
  const armArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.018, 8, 14, Math.PI * 0.85),
    bodyMat
  );
  armArc.rotation.y = Math.PI / 2;
  armArc.rotation.z = -Math.PI * 0.42;
  armArc.position.set(0, 0.165, -0.028);
  armArc.castShadow = true;
  group.add(armArc);

  const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.075, 0.048), bodyMat);
  upperBlock.position.set(0, 0.225, -0.024);
  group.add(upperBlock);

  for (const side of [-1, 1]) {
    const coarseKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 10), darkMat);
    coarseKnob.rotation.z = Math.PI / 2;
    coarseKnob.position.set(side * 0.028, 0.232, -0.032);
    group.add(coarseKnob);

    const fineKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.018, 10), darkMat);
    fineKnob.rotation.z = Math.PI / 2;
    fineKnob.position.set(side * 0.030, 0.195, -0.036);
    group.add(fineKnob);
  }

  // 5. Тубус, чорний окуляр та револьвер із 3 об'єктивами
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.11, 12), bodyMat);
  tube.position.set(0, 0.225, 0.022);
  tube.castShadow = true;
  group.add(tube);

  const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.016, 0.055, 10), darkMat);
  eyepiece.position.set(0, 0.305, 0.022);
  group.add(eyepiece);

  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, 0.018, 12), darkMat);
  turret.position.set(0, 0.165, 0.022);
  group.add(turret);

  const objAngles = [0, 2.1, -2.1];
  const objLengths = [0.036, 0.028, 0.022];
  objAngles.forEach((ang, idx) => {
    const obj = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, objLengths[idx], 8), chromeMat);
    obj.position.set(Math.sin(ang) * 0.016, 0.145, 0.022 + Math.cos(ang) * 0.016);
    obj.rotation.x = Math.cos(ang) * 0.22;
    obj.rotation.z = -Math.sin(ang) * 0.22;
    group.add(obj);
  });

  tagDecor(group, 'microscope', '🔬 Мікроскоп', decorMeshes);
  return group;
}

/**
 * Створює 4 реалістичні кімнатні квітки за референсами:
 * 'pelargonium' (пеларгонія), 'ficus' (фікус), 'chlorophytum' (хлорофітум), 'orchid' (орхідея).
 */
export function createWindowPlant(kind, decorMeshes = []) {
  const group = new THREE.Group();

  if (kind === 'pelargonium') {
    const potMat = new THREE.MeshStandardMaterial({ color: 0x9c553b, roughness: 0.72 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e6632, roughness: 0.65, side: THREE.DoubleSide });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3e753b, roughness: 0.7 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xe63926, roughness: 0.5 });

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.060, 0.135, 12), potMat);
    pot.position.y = 0.068;
    pot.castShadow = true;
    group.add(pot);

    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.01, 10), soilMat);
    soil.position.y = 0.132;
    group.add(soil);

    // Пишна розетка округлих листків пеларгонії
    const leafGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.004, 10);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + (i % 2) * 0.2;
      const r = 0.04 + (i % 3) * 0.025;
      const y = 0.15 + (i % 3) * 0.028;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      leaf.rotation.set(Math.sin(ang) * 0.45, ang, -Math.cos(ang) * 0.45);
      leaf.castShadow = true;
      group.add(leaf);
    }

    // 2 пишні червоні суцвіття
    for (const [fx, fz, fh] of [[-0.025, 0.015, 0.29], [0.035, -0.02, 0.27]]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, fh - 0.13, 6), stemMat);
      stem.position.set(fx * 0.6, 0.13 + (fh - 0.13) / 2, fz * 0.6);
      stem.rotation.z = -fx * 1.4;
      stem.rotation.x = fz * 1.4;
      group.add(stem);

      for (let p = 0; p < 7; p++) {
        const pa = (p / 7) * Math.PI * 2;
        const floret = new THREE.Mesh(new THREE.SphereGeometry(0.018, 7, 5), flowerMat);
        floret.scale.set(1.1, 0.75, 1.1);
        floret.position.set(
          fx + Math.cos(pa) * 0.020 * (p === 0 ? 0 : 1),
          fh + (p === 0 ? 0.014 : 0),
          fz + Math.sin(pa) * 0.020 * (p === 0 ? 0 : 1)
        );
        group.add(floret);
      }
    }

    tagDecor(group, 'plant-pelargonium', '🌺 Пеларгонія (кабінетна рослина)', decorMeshes);
  } else if (kind === 'ficus') {
    const potMat = new THREE.MeshStandardMaterial({ color: 0xedeff2, roughness: 0.4 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.35, metalness: 0.35 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2a4d34, roughness: 0.38, metalness: 0.04 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.85 });

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.074, 0.145, 12), potMat);
    pot.position.y = 0.072;
    pot.castShadow = true;
    group.add(pot);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.083, 0.083, 0.035, 12), rimMat);
    band.position.y = 0.125;
    group.add(band);

    // 3 здерев'янілі стебла + широке глянцеве овальне листя фікуса
    const leafGeo = new THREE.SphereGeometry(0.042, 8, 6);
    for (const [sx, sz, h] of [[0, 0, 0.34], [-0.025, 0.018, 0.28], [0.024, -0.018, 0.30]]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, h - 0.12, 6), stemMat);
      stem.position.set(sx, 0.12 + (h - 0.12) / 2, sz);
      group.add(stem);

      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + sx * 10;
        const ly = 0.18 + (i / 5) * (h - 0.18);
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.scale.set(0.72, 0.16, 1.35);
        leaf.position.set(sx + Math.cos(ang) * 0.042, ly, sz + Math.sin(ang) * 0.042);
        leaf.rotation.y = -ang + Math.PI / 2;
        leaf.rotation.x = -0.35;
        leaf.castShadow = true;
        group.add(leaf);
      }
    }

    tagDecor(group, 'plant-ficus', '🌿 Фікус каучуконосний', decorMeshes);
  } else if (kind === 'chlorophytum') {
    const potMat = new THREE.MeshStandardMaterial({ color: 0xb08b60, roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b8c36, roughness: 0.52, side: THREE.DoubleSide });

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.062, 0.125, 12), potMat);
    pot.position.y = 0.062;
    pot.castShadow = true;
    group.add(pot);

    // Розетка довгих дугоподібних листків хлорофітума
    const bladeGeo = new THREE.ConeGeometry(0.016, 0.24, 4);
    bladeGeo.translate(0, 0.12, 0);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const tier = i % 3;
      const tilt = tier === 0 ? 0.35 : tier === 1 ? 0.72 : 1.08;
      const blade = new THREE.Mesh(bladeGeo, leafMat);
      blade.scale.set(1.0, 0.8 + (i % 2) * 0.25, 0.25);
      blade.position.set(Math.cos(ang) * 0.018, 0.12, Math.sin(ang) * 0.018);
      blade.rotation.y = -ang;
      blade.rotation.z = -tilt;
      blade.castShadow = true;
      group.add(blade);
    }

    tagDecor(group, 'plant-chlorophytum', '🌱 Хлорофітум', decorMeshes);
  } else {
    // Орхідея в прозорому горщику з двома високими квітконосами
    const potMat = new THREE.MeshStandardMaterial({ color: 0xc5d6c5, transparent: true, opacity: 0.45, roughness: 0.2 });
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b3525, roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2c6129, roughness: 0.42 });
    const stakeMat = new THREE.MeshStandardMaterial({ color: 0x20351f, roughness: 0.7 });
    const orchidMat = new THREE.MeshStandardMaterial({ color: 0xa020b0, roughness: 0.45, side: THREE.DoubleSide });
    const lipMat = new THREE.MeshStandardMaterial({ color: 0x6b004e, roughness: 0.4 });

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.056, 0.125, 12), potMat);
    pot.position.y = 0.062;
    group.add(pot);

    const bark = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.052, 0.105, 10), barkMat);
    bark.position.y = 0.058;
    group.add(bark);

    // Прикореневе широке листя
    const baseLeafGeo = new THREE.SphereGeometry(0.045, 7, 5);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.3;
      const leaf = new THREE.Mesh(baseLeafGeo, leafMat);
      leaf.scale.set(0.65, 0.14, 1.45);
      leaf.position.set(Math.cos(ang) * 0.045, 0.135, Math.sin(ang) * 0.045);
      leaf.rotation.y = -ang + Math.PI / 2;
      leaf.rotation.x = -0.3;
      group.add(leaf);
    }

    // 2 високі квітконоси з фіолетовими квітами орхідеї
    for (const [sx, sz, h] of [[-0.02, 0.01, 0.38], [0.025, -0.015, 0.34]]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0045, h - 0.12, 6), stakeMat);
      stem.position.set(sx, 0.12 + (h - 0.12) / 2, sz);
      stem.rotation.z = -sx * 1.1;
      group.add(stem);

      for (let b = 0; b < 4; b++) {
        const by = 0.23 + b * 0.04;
        const bx = sx + (b % 2 === 0 ? -0.016 : 0.016);
        const blossom = new THREE.Group();
        blossom.position.set(bx, by, sz + 0.012);

        const petals = new THREE.Mesh(new THREE.CircleGeometry(0.022, 6), orchidMat);
        blossom.add(petals);
        const lip = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), lipMat);
        lip.position.set(0, -0.004, 0.004);
        blossom.add(lip);
        group.add(blossom);
      }
    }

    tagDecor(group, 'plant-orchid', '🌸 Орхідея фаленопсис', decorMeshes);
  }

  return group;
}

/**
 * Створює деталізований анатомічний скелет людини на підставці, розвернутий обличчям у клас.
 */
function createHumanSkeleton(decorMeshes) {
  const group = new THREE.Group();

  const boneMat = new THREE.MeshStandardMaterial({ color: 0xe3d1ae, roughness: 0.58, metalness: 0.04 });
  const boneShadeMat = new THREE.MeshStandardMaterial({ color: 0xcab48c, roughness: 0.65, metalness: 0.04 });
  const darkVoidMat = new THREE.MeshStandardMaterial({ color: 0x241d16, roughness: 0.92 });
  const standMat = new THREE.MeshStandardMaterial({ color: 0xc2c9d0, roughness: 0.35, metalness: 0.72 });

  // Підставка на коліщатках/хрестовині
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.06, 10), standMat);
  hub.position.y = 0.04;
  group.add(hub);

  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.022, 0.026), standMat);
    leg.position.y = 0.025;
    leg.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    group.add(leg);
  }

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 1.04, 8), standMat);
  pole.position.set(0, 0.56, -0.052);
  group.add(pole);

  const skel = new THREE.Group();
  group.add(skel);

  // --- Ноги: стопи з пальцями, великогомілкова + малогомілкова, коліно з надколінком, стегно з вертлюгом ---
  for (const side of [-1, 1]) {
    // Стопа (п'ятка + плесно + 4 фаланги)
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.032, 0.055), boneMat);
    heel.position.set(side * 0.078, 0.064, -0.005);
    heel.castShadow = true;
    skel.add(heel);

    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.022, 0.075), boneMat);
    arch.position.set(side * 0.080, 0.058, 0.052);
    arch.rotation.x = 0.16;
    arch.castShadow = true;
    skel.add(arch);

    for (let t = 0; t < 4; t++) {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0038, 0.042, 5), boneShadeMat);
      toe.rotation.x = Math.PI / 2;
      toe.position.set(side * (0.062 + t * 0.012), 0.048, 0.105);
      skel.add(toe);
    }

    // Гомілка: великогомілкова (tibia, медіальна) + малогомілкова (fibula, латеральна)
    const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.39, 7), boneMat);
    tibia.position.set(side * 0.072, 0.275, 0.002);
    tibia.castShadow = true;
    skel.add(tibia);

    const fibula = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.006, 0.37, 6), boneShadeMat);
    fibula.position.set(side * 0.095, 0.270, -0.006);
    fibula.castShadow = true;
    skel.add(fibula);

    // Коліно: виростки + надколінок (patella)
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), boneMat);
    knee.scale.set(1.15, 0.85, 0.95);
    knee.position.set(side * 0.078, 0.478, 0.004);
    skel.add(knee);

    const patella = new THREE.Mesh(new THREE.SphereGeometry(0.014, 7, 6), boneShadeMat);
    patella.scale.set(1.0, 1.1, 0.55);
    patella.position.set(side * 0.078, 0.482, 0.025);
    skel.add(patella);

    // Стегнова кістка (femur) + великий вертлюг
    const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.40, 7), boneMat);
    femur.position.set(side * 0.092, 0.68, 0);
    femur.rotation.z = side * 0.065;
    femur.castShadow = true;
    skel.add(femur);

    const trochanter = new THREE.Mesh(new THREE.SphereGeometry(0.020, 7, 6), boneMat);
    trochanter.position.set(side * 0.112, 0.875, -0.002);
    skel.add(trochanter);

    const femoralNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.042, 6), boneShadeMat);
    femoralNeck.rotation.z = side * 0.95;
    femoralNeck.position.set(side * 0.095, 0.885, 0);
    skel.add(femoralNeck);
  }

  // --- Таз: крижі, клубові крила (з вирізом) та нижні лобково-сідничні кільця ---
  const sacrum = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 6), boneShadeMat);
  sacrum.rotation.x = Math.PI;
  sacrum.scale.set(1.1, 1.0, 0.55);
  sacrum.position.set(0, 0.905, -0.025);
  skel.add(sacrum);

  const pubisBridge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.024, 0.026), boneMat);
  pubisBridge.position.set(0, 0.855, 0.036);
  skel.add(pubisBridge);

  for (const side of [-1, 1]) {
    // Клубова кістка (широке крило, розгорнуте вперед і назовні)
    const ilium = new THREE.Mesh(new THREE.SphereGeometry(0.068, 9, 7), boneMat);
    ilium.scale.set(0.95, 0.88, 0.34);
    ilium.position.set(side * 0.078, 0.945, 0.002);
    ilium.rotation.set(0.15, side * -0.45, side * -0.30);
    ilium.castShadow = true;
    skel.add(ilium);

    // Сіднично-лобкове кільце з отвором (obturator foramen)
    const pelvicRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0085, 6, 12), boneMat);
    pelvicRing.position.set(side * 0.048, 0.855, 0.024);
    pelvicRing.rotation.y = side * 0.35;
    skel.add(pelvicRing);
  }

  // --- Хребет: шийний, грудний та поперековий відділи з відростками ---
  for (let i = 0; i < 15; i++) {
    const vy = 0.94 + i * 0.037;
    const isNeck = i >= 12;
    const radius = isNeck ? 0.013 : (0.022 - i * 0.0005);
    const vz = isNeck ? -0.012 : (-0.028 + Math.sin((i / 11) * Math.PI) * -0.014);

    const vert = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.06, 0.025, 7), boneMat);
    vert.position.set(0, vy, vz);
    skel.add(vert);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.009, 7), darkVoidMat);
    disc.position.set(0, vy + 0.017, vz);
    skel.add(disc);

    if (!isNeck) {
      const proc = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.7, 0.009, 0.010), boneShadeMat);
      proc.position.set(0, vy, vz - 0.014);
      skel.add(proc);
    }
  }

  // --- Грудна клітка: грудина + 8 пар відкритих спереду вигнутих ребер + підреберна дуга ---
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.19, 0.016), boneMat);
  sternum.position.set(0, 1.29, 0.072);
  sternum.rotation.x = -0.10;
  skel.add(sternum);

  // Лопатки (scapulae) на спині
  for (const side of [-1, 1]) {
    const scapula = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.11, 3), boneShadeMat);
    scapula.rotation.set(Math.PI, side * 0.25, side * 0.12);
    scapula.scale.set(1.0, 1.0, 0.22);
    scapula.position.set(side * 0.095, 1.32, -0.068);
    skel.add(scapula);
  }

  // Ребра (верхні сходяться до грудини, нижні утворюють трикутну підреберну дугу)
  for (let r = 0; r < 8; r++) {
    const t = r / 7; // 0 = нижнє ребро, 1 = верхнє
    const ry = 1.11 + r * 0.036;
    const radius = 0.082 + Math.sin(t * Math.PI * 0.88 + 0.2) * 0.038;
    const arcLen = r < 3 ? Math.PI * (0.62 + r * 0.08) : Math.PI * 0.88;

    for (const side of [-1, 1]) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.0072, 5, 10, arcLen),
        r < 2 ? boneShadeMat : boneMat
      );
      rib.rotation.x = Math.PI / 2 + 0.14;
      rib.rotation.z = side === -1 ? Math.PI * 0.56 : (Math.PI * 0.44 - arcLen);
      rib.scale.set(1.08, 0.78, 1);
      rib.position.set(side * 0.006, ry, 0.008);
      rib.castShadow = true;
      skel.add(rib);
    }
  }

  // --- Ключиці та руки: плече, лікоть, 2 кістки передпліччя (променева + ліктьова), кисть з пальцями ---
  for (const side of [-1, 1]) {
    const clavicle = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0085, 0.155, 6), boneMat);
    clavicle.rotation.z = Math.PI / 2 - side * 0.10;
    clavicle.rotation.y = side * -0.18;
    clavicle.position.set(side * 0.088, 1.395, 0.032);
    skel.add(clavicle);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.023, 7, 6), boneMat);
    shoulder.position.set(side * 0.172, 1.385, 0);
    skel.add(shoulder);

    const humerus = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.27, 7), boneMat);
    humerus.position.set(side * 0.182, 1.24, 0);
    humerus.rotation.z = side * 0.055;
    humerus.castShadow = true;
    skel.add(humerus);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.017, 7, 6), boneShadeMat);
    elbow.scale.set(1.2, 0.85, 0.9);
    elbow.position.set(side * 0.190, 1.10, 0);
    skel.add(elbow);

    // Передпліччя: ліктьова (ulna) і променева (radius)
    const ulna = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.007, 0.245, 6), boneMat);
    ulna.position.set(side * 0.188, 0.975, 0.016);
    ulna.rotation.x = -0.12;
    ulna.castShadow = true;
    skel.add(ulna);

    const radiusBone = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.009, 0.245, 6), boneShadeMat);
    radiusBone.position.set(side * 0.205, 0.975, 0.024);
    radiusBone.rotation.x = -0.12;
    radiusBone.castShadow = true;
    skel.add(radiusBone);

    // Зап'ястя та 5 пальців
    const wrist = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.016), boneMat);
    wrist.position.set(side * 0.198, 0.842, 0.036);
    wrist.rotation.y = side * 0.35;
    skel.add(wrist);

    for (let f = 0; f < 5; f++) {
      const fLen = f === 0 ? 0.034 : (0.048 - Math.abs(f - 2.5) * 0.006);
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0028, fLen, 5), boneShadeMat);
      finger.position.set(
        side * (0.196 + (f - 2) * 0.0065),
        0.805 - (f === 0 ? -0.008 : 0),
        0.038 + (f === 0 ? 0.010 : 0)
      );
      finger.rotation.z = side * (f === 0 ? 0.35 : (f - 2) * 0.06);
      finger.rotation.x = -0.18;
      skel.add(finger);
    }
  }

  // --- Деталізований череп (черепна коробка, вилиці, щелепи з проміжком і зубами) ---
  const skullGroup = new THREE.Group();
  skullGroup.position.set(0, 1.545, 0.008);
  skel.add(skullGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 9), boneMat);
  cranium.scale.set(0.88, 1.04, 1.06);
  cranium.castShadow = true;
  skullGroup.add(cranium);

  // Надбрівна дуга та вилиці
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.014, 0.028), boneMat);
  brow.position.set(0, 0.024, 0.076);
  skullGroup.add(brow);

  for (const ex of [-0.046, 0.046]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.048), boneShadeMat);
    cheek.position.set(ex, -0.018, 0.056);
    skullGroup.add(cheek);
  }

  // Верхня щелепа (maxilla) та нижня щелепа (mandible) з лінією зубів
  const maxilla = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.034, 0.065), boneMat);
  maxilla.position.set(0, -0.040, 0.042);
  skullGroup.add(maxilla);

  const mandible = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.028, 0.066), boneMat);
  mandible.position.set(0, -0.084, 0.034);
  skullGroup.add(mandible);

  for (const ex of [-0.028, 0.028]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), darkVoidMat);
    socket.scale.set(1.05, 0.92, 0.52);
    socket.position.set(ex, 0.002, 0.084);
    skullGroup.add(socket);
  }

  const noseHole = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.026, 4), darkVoidMat);
  noseHole.position.set(0, -0.024, 0.090);
  skullGroup.add(noseHole);

  const mouthGap = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.006, 0.020), darkVoidMat);
  mouthGap.position.set(0, -0.064, 0.068);
  skullGroup.add(mouthGap);

  const upperTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.010, 0.016), boneMat);
  upperTeeth.position.set(0, -0.056, 0.072);
  skullGroup.add(upperTeeth);

  const lowerTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.009, 0.016), boneMat);
  lowerTeeth.position.set(0, -0.071, 0.068);
  skullGroup.add(lowerTeeth);

  tagDecor(group, 'skeleton', '🦴 Скелет людини (навчальний макет)', decorMeshes);
  return { group };
}

/**
 * Створює тумбу з кліткою хом'яка за референсом (червоний піддон, сині защіпки,
 * жовті платформи з драбинкою, білий будиночок із червоним дахом на 2-му поверсі, червоне колесо).
 */
function createHamsterCage(mats, decorMeshes) {
  const group = new THREE.Group();

  const cabH = 0.76;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.58, cabH, 0.40), mats.deskTop);
  cab.position.y = cabH / 2;
  cab.castShadow = true;
  cab.receiveShadow = true;
  group.add(cab);

  const cabDoor = new THREE.Mesh(new THREE.BoxGeometry(0.52, cabH - 0.08, 0.02), mats.deskEdge);
  cabDoor.position.set(0, cabH / 2, 0.20);
  group.add(cabDoor);

  const cageY = cabH;
  const redTrayMat = new THREE.MeshStandardMaterial({ color: 0xb8332a, roughness: 0.45 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xf2d63d, roughness: 0.48 });
  const blueLatchMat = new THREE.MeshStandardMaterial({ color: 0x2665b8, roughness: 0.45 });
  const wireMat = new THREE.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.3, metalness: 0.78 });
  const whiteHouseMat = new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.55 });
  const darkVoidMat = new THREE.MeshBasicMaterial({ color: 0x1b1612 });

  // Червоний пластиковий піддон + сині бокові защіпки
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.085, 0.35), redTrayMat);
  tray.position.set(0, cageY + 0.042, 0);
  tray.castShadow = true;
  group.add(tray);

  for (const lx of [-0.265, 0.265]) {
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.055, 0.05), blueLatchMat);
    latch.position.set(lx, cageY + 0.075, 0.02);
    group.add(latch);
  }

  // Жовті платформи (нижня праворуч + верхній ярус ліворуч + драбинка)
  const lowerDeck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.014, 0.30), yellowMat);
  lowerDeck.position.set(0.11, cageY + 0.095, 0);
  group.add(lowerDeck);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.30), yellowMat);
  upperDeck.position.set(-0.10, cageY + 0.21, 0);
  group.add(upperDeck);

  const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.010, 0.08), yellowMat);
  ramp.position.set(0.05, cageY + 0.15, 0.04);
  ramp.rotation.z = -0.68;
  group.add(ramp);

  // Білий будиночок із червоним дахом на 2-му ярусі (як на референсі!)
  const houseX = -0.14;
  const houseY = cageY + 0.217;
  const houseZ = -0.04;
  const houseBase = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.11), whiteHouseMat);
  houseBase.position.set(houseX, houseY + 0.037, houseZ);
  group.add(houseBase);

  const houseRoof = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.045, 4), redTrayMat);
  houseRoof.rotation.y = Math.PI / 4;
  houseRoof.position.set(houseX, houseY + 0.095, houseZ);
  group.add(houseRoof);

  const doorHole = new THREE.Mesh(new THREE.CircleGeometry(0.030, 10), darkVoidMat);
  doorHole.position.set(houseX + 0.015, houseY + 0.028, houseZ + 0.056);
  group.add(doorHole);

  // Червоне бігове колесо праворуч
  const wheelGroup = new THREE.Group();
  const wheelX = 0.165;
  const wheelY = cageY + 0.195;
  const wheelZ = -0.01;
  wheelGroup.position.set(wheelX, wheelY, wheelZ);
  group.add(wheelGroup);

  const wheelDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.082, 0.055, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xb8332a, roughness: 0.45, side: THREE.DoubleSide })
  );
  wheelDrum.rotation.x = Math.PI / 2;
  wheelGroup.add(wheelDrum);

  const wheelBack = new THREE.Mesh(new THREE.CircleGeometry(0.082, 16), redTrayMat);
  wheelBack.position.z = -0.027;
  wheelGroup.add(wheelBack);

  for (let s = 0; s < 4; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.158, 0.005, 0.005), redTrayMat);
    spoke.rotation.z = (s * Math.PI) / 4;
    spoke.position.z = 0.026;
    wheelGroup.add(spoke);
  }

  // Металева сітка клітки (периметр + вертикальні перепендикулярні прути + решітка зверху)
  const cageH = 0.28;
  const cageBottomY = cageY + 0.085;
  const cageTopY = cageBottomY + cageH;
  for (const cx of [-0.25, 0.25]) {
    for (const cz of [-0.165, 0.165]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, cageH, 6), wireMat);
      post.position.set(cx, cageBottomY + cageH / 2, cz);
      group.add(post);
    }
  }
  for (const wy of [cageY + 0.14, cageY + 0.20, cageY + 0.26, cageY + 0.32, cageTopY]) {
    for (const wz of [-0.165, 0.165]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.0035, 0.0035), wireMat);
      bar.position.set(0, wy, wz);
      group.add(bar);
    }
    for (const wx of [-0.25, 0.25]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.0035, 0.33), wireMat);
      bar.position.set(wx, wy, 0);
      group.add(bar);
    }
  }

  // Вертикальні (перпендикулярні) прути по всьому периметру
  const vX = [];
  for (let x = -0.22; x <= 0.221; x += 0.04) vX.push(Number(x.toFixed(3)));
  const vZ = [];
  for (let z = -0.13; z <= 0.131; z += 0.043) vZ.push(Number(z.toFixed(3)));

  const vBarGeo = new THREE.BoxGeometry(0.0028, cageH, 0.0028);
  const vBars = new THREE.InstancedMesh(vBarGeo, wireMat, vX.length * 2 + vZ.length * 2);
  const dummy = new THREE.Object3D();
  let vIdx = 0;
  for (const x of vX) {
    for (const z of [-0.165, 0.165]) {
      dummy.position.set(x, cageBottomY + cageH / 2, z);
      dummy.updateMatrix();
      vBars.setMatrixAt(vIdx++, dummy.matrix);
    }
  }
  for (const z of vZ) {
    for (const x of [-0.25, 0.25]) {
      dummy.position.set(x, cageBottomY + cageH / 2, z);
      dummy.updateMatrix();
      vBars.setMatrixAt(vIdx++, dummy.matrix);
    }
  }
  vBars.instanceMatrix.needsUpdate = true;
  group.add(vBars);

  // Решітка зверху (поперечні та поздовжні прути на даху клітки)
  const topZBars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0028, 0.0028, 0.33), wireMat, vX.length);
  vX.forEach((x, i) => {
    dummy.position.set(x, cageTopY, 0);
    dummy.updateMatrix();
    topZBars.setMatrixAt(i, dummy.matrix);
  });
  topZBars.instanceMatrix.needsUpdate = true;
  group.add(topZBars);

  const topXBars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.50, 0.0028, 0.0028), wireMat, vZ.length);
  vZ.forEach((z, i) => {
    dummy.position.set(0, cageTopY, z);
    dummy.updateMatrix();
    topXBars.setMatrixAt(i, dummy.matrix);
  });
  topXBars.instanceMatrix.needsUpdate = true;
  group.add(topXBars);

  // Невидимий легкий об'єм клітки для зручного hover/кліку
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.50, cageH, 0.33),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
  );
  hitBox.position.set(0, cageY + 0.085 + cageH / 2, 0);
  group.add(hitBox);

  // Живий хом'як
  const hamsterGroup = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xd68942, roughness: 0.85 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf6ead7, roughness: 0.85 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x151515 });

  const hBody = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 7), furMat);
  hBody.scale.set(0.95, 0.88, 1.32);
  hamsterGroup.add(hBody);

  const hBelly = new THREE.Mesh(new THREE.SphereGeometry(0.021, 7, 6), bellyMat);
  hBelly.position.set(0, -0.006, 0.004);
  hamsterGroup.add(hBelly);

  for (const ex of [-0.014, 0.014]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 5), furMat);
    ear.position.set(ex, 0.020, 0.015);
    hamsterGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 5, 5), eyeMat);
    eye.position.set(ex * 0.72, 0.008, 0.030);
    hamsterGroup.add(eye);
  }
  group.add(hamsterGroup);

  // Індикатор сну «Zzz» над будиночком
  const sleepCanvas = document.createElement('canvas');
  sleepCanvas.width = 128;
  sleepCanvas.height = 64;
  const sCtx = sleepCanvas.getContext('2d');
  sCtx.fillStyle = 'rgba(20, 34, 48, 0.78)';
  sCtx.beginPath();
  sCtx.roundRect(10, 10, 108, 44, 18);
  sCtx.fill();
  sCtx.strokeStyle = 'rgba(180, 220, 255, 0.75)';
  sCtx.lineWidth = 2.5;
  sCtx.stroke();
  sCtx.fillStyle = '#ffffff';
  sCtx.font = 'bold 26px system-ui, sans-serif';
  sCtx.textAlign = 'center';
  sCtx.textBaseline = 'middle';
  sCtx.fillText('💤 Zzz', 64, 33);

  const sleepTex = new THREE.CanvasTexture(sleepCanvas);
  sleepTex.colorSpace = THREE.SRGBColorSpace;
  const sleepSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: sleepTex, transparent: true, depthWrite: false })
  );
  sleepSprite.scale.set(0.16, 0.08, 1);
  sleepSprite.position.set(houseX, houseY + 0.16, houseZ);
  group.add(sleepSprite);

  let state = 'house';
  let stateTimer = 15.0;
  let runPhase = 0;

  function update(dt) {
    stateTimer -= dt;
    if (stateTimer <= 0) {
      state = state === 'wheel' ? 'house' : 'wheel';
      stateTimer = 15.0;
    }

    if (state === 'wheel') {
      sleepSprite.visible = false;
      runPhase += dt * 11;
      wheelGroup.rotation.z -= dt * 7.5;
      hamsterGroup.position.set(
        wheelX,
        wheelY - 0.052 + Math.abs(Math.sin(runPhase)) * 0.006,
        wheelZ
      );
      hamsterGroup.rotation.y = Math.PI / 2;
      hamsterGroup.scale.setScalar(1.0);
    } else {
      sleepSprite.visible = true;
      runPhase += dt * 2.4;
      hamsterGroup.position.set(houseX + 0.015, houseY + 0.022, houseZ + 0.034);
      hamsterGroup.rotation.y = 0;
      const breath = 1 + Math.sin(runPhase) * 0.05;
      hamsterGroup.scale.set(breath, 0.90, breath);
      sleepSprite.position.y = houseY + 0.16 + Math.sin(runPhase * 0.8) * 0.012;
    }
  }

  tagDecor(group, 'hamster-cage', '🐹 Клітка з хом’яком', decorMeshes);
  return { group, update };
}

/**
 * Створює реалістичний акваріум на тумбі за референсом (чорна кришка зі скосом,
 * гравійне дно, камінці, пишні водорості, 7 рибок-мечоносців/барбусів та бульбашки).
 */
function createAquarium(mats, decorMeshes) {
  const group = new THREE.Group();

  const cabH = 0.76;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.84, cabH, 0.40), mats.deskTop);
  cab.position.y = cabH / 2;
  cab.castShadow = true;
  cab.receiveShadow = true;
  group.add(cab);

  const cabPanel = new THREE.Mesh(new THREE.BoxGeometry(0.78, cabH - 0.08, 0.02), mats.deskEdge);
  cabPanel.position.set(0, cabH / 2, 0.20);
  group.add(cabPanel);

  const aqW = 0.78;
  const aqH = 0.40;
  const aqD = 0.34;
  const aqY = cabH;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1b1f23, roughness: 0.42, metalness: 0.15 });
  const backdropMat = new THREE.MeshStandardMaterial({ color: 0x2c6e7a, roughness: 0.85 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x76d6f0,
    transparent: true,
    opacity: 0.22,
    roughness: 0.1,
    depthWrite: false
  });
  const gravelMat = new THREE.MeshStandardMaterial({ color: 0xc2a878, roughness: 0.94 });
  const weedMat = new THREE.MeshStandardMaterial({ color: 0x3b9444, roughness: 0.55, side: THREE.DoubleSide });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8b9296, roughness: 0.82 });

  // Нижня рамка + гравій + задній фон
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(aqW + 0.015, 0.025, aqD + 0.015), frameMat);
  baseFrame.position.set(0, aqY + 0.012, 0);
  group.add(baseFrame);

  const gravel = new THREE.Mesh(new THREE.BoxGeometry(aqW - 0.02, 0.042, aqD - 0.02), gravelMat);
  gravel.position.set(0, aqY + 0.042, 0);
  group.add(gravel);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(aqW - 0.02, aqH - 0.05), backdropMat);
  backWall.position.set(0, aqY + aqH / 2 + 0.01, -aqD / 2 + 0.012);
  group.add(backWall);

  // Скошена чорна кришка акваріума (як на референсі)
  const hoodRim = new THREE.Mesh(new THREE.BoxGeometry(aqW + 0.02, 0.032, aqD + 0.02), frameMat);
  hoodRim.position.set(0, aqY + aqH, 0);
  group.add(hoodRim);

  const hoodTop = new THREE.Mesh(new THREE.BoxGeometry(aqW - 0.04, 0.042, aqD - 0.04), frameMat);
  hoodTop.position.set(0, aqY + aqH + 0.032, 0);
  group.add(hoodTop);

  const water = new THREE.Mesh(new THREE.BoxGeometry(aqW - 0.015, aqH - 0.05, aqD - 0.015), waterMat);
  water.position.set(0, aqY + aqH / 2 + 0.01, 0);
  group.add(water);

  // Світлі річкові камінці по центру та краях
  for (const [sx, sz, sr] of [[-0.08, 0.06, 0.034], [0.02, 0.05, 0.04], [0.10, 0.07, 0.03], [-0.22, -0.02, 0.045]]) {
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 1), stoneMat);
    stone.scale.set(1.25, 0.65, 1.0);
    stone.position.set(sx, aqY + 0.068, sz);
    group.add(stone);
  }

  // Пишні групи водоростей зліва, по центру і справа
  const weeds = [];
  const weedSpots = [
    [-0.29, -0.06, 0.25], [-0.25, 0.02, 0.21], [-0.21, -0.08, 0.18],
    [0.16, -0.07, 0.23], [0.22, 0.01, 0.26], [0.28, -0.05, 0.22], [0.26, 0.06, 0.17]
  ];
  for (const [wx, wz, wh] of weedSpots) {
    const weed = new THREE.Mesh(new THREE.ConeGeometry(0.024, wh, 5), weedMat);
    weed.position.set(wx, aqY + 0.055 + wh / 2, wz);
    group.add(weed);
    weeds.push({ mesh: weed, phase: wx * 5 });
  }

  // 7 рибок (помаранчеві мечоносці + золотисті смугасті барбуси)
  const fishConfigs = [
    { color: 0xff5722, stripe: false, y: aqY + 0.24, rx: 0.25, rz: 0.08, speed: 0.72, phase: 0.0, size: 1.0 },
    { color: 0xff7043, stripe: false, y: aqY + 0.17, rx: 0.21, rz: 0.07, speed: -0.85, phase: 1.2, size: 0.88 },
    { color: 0xffca28, stripe: true, y: aqY + 0.27, rx: 0.22, rz: 0.06, speed: 0.90, phase: 2.4, size: 0.92 },
    { color: 0xffb300, stripe: true, y: aqY + 0.20, rx: 0.19, rz: 0.07, speed: -0.76, phase: 3.5, size: 0.85 },
    { color: 0xff6d00, stripe: false, y: aqY + 0.14, rx: 0.17, rz: 0.06, speed: 1.02, phase: 4.4, size: 0.82 },
    { color: 0xffe082, stripe: true, y: aqY + 0.25, rx: 0.15, rz: 0.05, speed: -0.95, phase: 5.1, size: 0.78 },
    { color: 0xef5350, stripe: false, y: aqY + 0.29, rx: 0.23, rz: 0.07, speed: 0.65, phase: 5.9, size: 0.95 }
  ];

  const stripeMat = new THREE.MeshBasicMaterial({ color: 0x22201d });
  const fishes = fishConfigs.map((cfg) => {
    const fGroup = new THREE.Group();
    const fMat = new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.021 * cfg.size, 8, 6), fMat);
    body.scale.set(0.62, 0.85, 1.55);
    fGroup.add(body);

    if (cfg.stripe) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.028 * cfg.size, 0.032 * cfg.size, 0.008 * cfg.size), stripeMat);
      fGroup.add(band);
    }

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.016 * cfg.size, 0.028 * cfg.size, 3), fMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.set(0, 0, -0.035 * cfg.size);
    fGroup.add(tail);

    group.add(fGroup);
    return { group: fGroup, tail, cfg, t: cfg.phase };
  });

  // Бульбашки повітря
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.75 });
  const bubbles = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.006, 5, 5), bubbleMat);
    b.position.set(0.28 + (i % 3) * 0.015, aqY + 0.07 + i * 0.05, -0.06);
    group.add(b);
    bubbles.push({ mesh: b, speed: 0.12 + (i % 3) * 0.03 });
  }

  let time = 0;
  function update(dt) {
    time += dt;
    for (const w of weeds) {
      w.mesh.rotation.z = Math.sin(time * 1.6 + w.phase) * 0.08;
    }
    for (const f of fishes) {
      f.t += dt * f.cfg.speed;
      const x = Math.sin(f.t) * f.cfg.rx;
      const z = Math.sin(f.t * 2) * f.cfg.rz;
      const y = f.cfg.y + Math.sin(f.t * 1.7) * 0.022;
      const dx = Math.cos(f.t) * f.cfg.rx * f.cfg.speed;
      const dz = Math.cos(f.t * 2) * 2 * f.cfg.rz * f.cfg.speed;
      f.group.position.set(x, y, z);
      f.group.rotation.y = Math.atan2(dx, dz);
      f.tail.rotation.y = Math.sin(time * 14 + f.cfg.phase) * 0.35;
    }
    for (const b of bubbles) {
      b.mesh.position.y += b.speed * dt;
      if (b.mesh.position.y > aqY + aqH - 0.04) {
        b.mesh.position.y = aqY + 0.07;
      }
    }
  }

  tagDecor(group, 'aquarium', '🐠 Акваріум із рибками', decorMeshes);
  return { group, update };
}

/**
 * Додає атрибути кабінету біології (скелет обличчям у клас, клітка з хом'яком, акваріум).
 */
export function buildBiologyDecor(scene, mats, colliders = []) {
  const updaters = [];
  const decorMeshes = [];

  // 1. Скелет людини у кутку біля вхідних дверей — розвернутий обличчям до аудиторії
  const skeleton = createHumanSkeleton(decorMeshes);
  skeleton.group.position.set(2.74, 0, -3.35);
  skeleton.group.rotation.y = -Math.PI * 0.22;
  scene.add(skeleton.group);
  colliders.push({ minX: 2.48, maxX: 3.05, minZ: -3.62, maxZ: -3.08 });

  // 2. Акваріум із рибками біля задньої стіни у вільному просторі центрального проходу
  const aquarium = createAquarium(mats, decorMeshes);
  aquarium.group.position.set(-0.55, 0, 3.88);
  aquarium.group.rotation.y = Math.PI;
  scene.add(aquarium.group);
  updaters.push(aquarium.update);
  colliders.push({ minX: -1.00, maxX: -0.10, minZ: 3.64, maxZ: 4.15 });

  // 3. Клітка з живим хом'яком у задньому правому кутку
  const hamsterCage = createHamsterCage(mats, decorMeshes);
  hamsterCage.group.position.set(2.68, 0, 3.82);
  hamsterCage.group.rotation.y = -Math.PI * 0.82;
  scene.add(hamsterCage.group);
  updaters.push(hamsterCage.update);
  colliders.push({ minX: 2.34, maxX: 3.05, minZ: 3.54, maxZ: 4.15 });

  return {
    decorMeshes,
    update(dt) {
      for (const fn of updaters) {
        fn(dt);
      }
    }
  };
}
