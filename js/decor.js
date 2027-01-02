import * as THREE from 'three';
import { TEXTBOOKS } from './books.js?v=67';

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
function makeBoneBetween(pTop, pBot, rTop, rBot, mat, segs = 7) {
  const dir = new THREE.Vector3().subVectors(pTop, pBot);
  const len = dir.length();
  if (len < 0.0001) return null;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, segs), mat);
  mesh.position.addVectors(pTop, pBot).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  return mesh;
}

/**
 * Створює деталізований анатомічний скелет людини на підставці, розвернутий обличчям у клас.
 */
function createHumanSkeleton(decorMeshes) {
  const group = new THREE.Group();

  const boneMat = new THREE.MeshStandardMaterial({ color: 0xe3d1ae, roughness: 0.58, metalness: 0.04 });
  const boneShadeMat = new THREE.MeshStandardMaterial({ color: 0xc8b087, roughness: 0.66, metalness: 0.04 });
  const darkVoidMat = new THREE.MeshStandardMaterial({ color: 0x241d16, roughness: 0.92 });
  const standMat = new THREE.MeshStandardMaterial({ color: 0xc2c9d0, roughness: 0.35, metalness: 0.72 });

  // Підставка на хрестовині
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.06, 10), standMat);
  hub.position.y = 0.04;
  group.add(hub);

  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.022, 0.026), standMat);
    leg.position.y = 0.025;
    leg.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    group.add(leg);
  }

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 1.06, 8), standMat);
  pole.position.set(0, 0.57, -0.056);
  group.add(pole);

  const skel = new THREE.Group();
  group.add(skel);

  // --- Таз: крижі з куприком, анатомічні крила клубових кісток (ExtrudeGeometry) та лобково-сідничні дуги ---
  const sacrumShape = new THREE.Shape();
  sacrumShape.moveTo(-0.040, 0.055);
  sacrumShape.quadraticCurveTo(0, 0.064, 0.040, 0.055);
  sacrumShape.quadraticCurveTo(0.034, 0.005, 0.009, -0.052);
  sacrumShape.lineTo(0, -0.072);
  sacrumShape.lineTo(-0.009, -0.052);
  sacrumShape.quadraticCurveTo(-0.034, 0.005, -0.040, 0.055);

  const sacrumGeo = new THREE.ExtrudeGeometry(sacrumShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 8
  });
  sacrumGeo.center();
  const sacrum = new THREE.Mesh(sacrumGeo, boneShadeMat);
  sacrum.position.set(0, 0.910, -0.032);
  sacrum.rotation.x = 0.14;
  sacrum.castShadow = true;
  skel.add(sacrum);

  // Форма крила клубової кістки (від крижів назовні-вперед, плавно переходить у кульшову западину)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.0, 0.018);
  wingShape.quadraticCurveTo(0.014, 0.072, 0.052, 0.102);   // гребінь клубової кістки
  wingShape.quadraticCurveTo(0.094, 0.112, 0.108, 0.068);   // верхній передній виступ (ASIS)
  wingShape.quadraticCurveTo(0.096, 0.026, 0.066, -0.002);  // передній край до кульшової западини
  wingShape.quadraticCurveTo(0.054, -0.026, 0.032, -0.022); // опора над кульшовою западиною
  wingShape.quadraticCurveTo(0.016, -0.002, 0.0, 0.018);    // велика сіднична вирізка

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 10
  });
  wingGeo.translate(0, 0, -0.007);

  // Лобковий симфіз (зрощення спереду по центру)
  const symphysis = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.032, 0.022), boneShadeMat);
  symphysis.position.set(0, 0.842, 0.044);
  skel.add(symphysis);

  for (const side of [-1, 1]) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.022, 0.888, -0.024);
    wingPivot.rotation.order = 'YXZ';
    wingPivot.rotation.y = -side * 0.42;
    wingPivot.rotation.x = 0.16;
    wingPivot.rotation.z = -side * 0.12;

    const wingMesh = new THREE.Mesh(wingGeo, boneMat);
    if (side === -1) {
      wingMesh.rotation.y = Math.PI;
    }
    wingMesh.castShadow = true;
    wingPivot.add(wingMesh);
    skel.add(wingPivot);

    // Кульшова западина (суглобова сумка тазу)
    const acetabulumPos = new THREE.Vector3(side * 0.068, 0.872, 0.008);
    const acetabulum = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 7), boneShadeMat);
    acetabulum.scale.set(0.88, 1.0, 1.0);
    acetabulum.position.copy(acetabulumPos);
    skel.add(acetabulum);

    // Плавне анатомічне лобково-сідничне кільце (TubeGeometry) навколо затульного отвору
    const pelvicLoopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.064, 0.874, 0.010), // кульшова западина
      new THREE.Vector3(side * 0.038, 0.860, 0.032), // верхня гілка лобкової кістки
      new THREE.Vector3(side * 0.011, 0.850, 0.044), // верх симфізу
      new THREE.Vector3(side * 0.011, 0.830, 0.040), // низ симфізу
      new THREE.Vector3(side * 0.034, 0.814, 0.018), // нижня гілка лобкової кістки
      new THREE.Vector3(side * 0.058, 0.816, -0.006), // сідничний горб
      new THREE.Vector3(side * 0.066, 0.848, -0.002)  // тіло сідничної кістки до суглоба
    ], true);
    const pelvicLoop = new THREE.Mesh(new THREE.TubeGeometry(pelvicLoopCurve, 18, 0.0105, 6, true), boneMat);
    pelvicLoop.castShadow = true;
    skel.add(pelvicLoop);
  }

  // --- Ноги: правильний кут шийки стегна, звуження до колін, великогомілкова + малогомілкова, стопа з 5 пальцями ---
  for (const side of [-1, 1]) {
    const hipHeadPos = new THREE.Vector3(side * 0.074, 0.872, 0.009);
    const trochanterPos = new THREE.Vector3(side * 0.114, 0.860, -0.002);
    const kneePos = new THREE.Vector3(side * 0.072, 0.478, 0.006);

    // Головка стегнової кістки в кульшовій западині + шийка назовні до великого вертлюга
    const femoralHead = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 7), boneMat);
    femoralHead.position.copy(hipHeadPos);
    skel.add(femoralHead);

    skel.add(makeBoneBetween(hipHeadPos, trochanterPos, 0.011, 0.013, boneShadeMat));

    const trochanter = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), boneMat);
    trochanter.scale.set(0.95, 1.15, 0.9);
    trochanter.position.copy(trochanterPos);
    skel.add(trochanter);

    // Стегнова кістка: від широкого вертлюга (0.114) сходиться всередину до коліна (0.072)
    skel.add(makeBoneBetween(trochanterPos, kneePos, 0.018, 0.015, boneMat));

    // Коліно: виростки стегнової/великогомілкової + надколінок (patella)
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), boneMat);
    knee.scale.set(1.18, 0.85, 0.96);
    knee.position.copy(kneePos);
    skel.add(knee);

    const patella = new THREE.Mesh(new THREE.SphereGeometry(0.014, 7, 6), boneShadeMat);
    patella.scale.set(0.95, 1.12, 0.52);
    patella.position.set(kneePos.x, kneePos.y + 0.004, kneePos.z + 0.022);
    skel.add(patella);

    // Гомілка: великогомілкова (внутрішня) + малогомілкова (зовнішня)
    const tibiaTop = new THREE.Vector3(side * 0.066, 0.466, 0.004);
    const tibiaBot = new THREE.Vector3(side * 0.064, 0.088, 0.002);
    skel.add(makeBoneBetween(tibiaTop, tibiaBot, 0.016, 0.012, boneMat));

    const fibulaTop = new THREE.Vector3(side * 0.088, 0.454, -0.008);
    const fibulaBot = new THREE.Vector3(side * 0.084, 0.084, -0.006);
    skel.add(makeBoneBetween(fibulaTop, fibulaBot, 0.007, 0.006, boneShadeMat));

    // Стопа (тарзальний суглоб, п'ята, передплюсно та 5 плеснових кісток із 5 пальцями)
    const footGroup = new THREE.Group();
    footGroup.position.set(side * 0.072, 0.086, 0.0);
    footGroup.rotation.y = side * 0.08;
    skel.add(footGroup);

    const ankleJoint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 7, 6), boneShadeMat);
    ankleJoint.scale.set(1.15, 0.85, 1.0);
    ankleJoint.position.set(0, -0.006, 0);
    footGroup.add(ankleJoint);

    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.048), boneMat);
    heel.position.set(0, -0.034, -0.018);
    heel.castShadow = true;
    footGroup.add(heel);

    const tarsus = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.022, 0.046), boneMat);
    tarsus.position.set(0, -0.026, 0.018);
    tarsus.rotation.x = 0.22;
    tarsus.castShadow = true;
    footGroup.add(tarsus);

    // 5 плеснових кісток та 5 пальців (t=0 великий палець всередині, t=4 мізинець зовні)
    for (let t = 0; t < 5; t++) {
      const u = t / 4;
      const isBig = t === 0;
      const xStart = side * (-0.016 + u * 0.034);
      const xBall = side * (-0.022 + u * 0.046);
      const zBall = 0.076 + (1 - u) * 0.010;
      const zTip = zBall + (isBig ? 0.032 : 0.028 - u * 0.008);

      const pStart = new THREE.Vector3(xStart, -0.032, 0.032);
      const pBall = new THREE.Vector3(xBall, -0.045, zBall);
      const pTip = new THREE.Vector3(xBall * 1.04, -0.047, zTip);

      footGroup.add(makeBoneBetween(pStart, pBall, isBig ? 0.0065 : 0.0048, isBig ? 0.006 : 0.0042, boneMat, 5));

      const mtpJoint = new THREE.Mesh(new THREE.SphereGeometry(isBig ? 0.0062 : 0.0046, 5, 5), boneShadeMat);
      mtpJoint.position.copy(pBall);
      footGroup.add(mtpJoint);

      footGroup.add(makeBoneBetween(pBall, pTip, isBig ? 0.0058 : 0.004, isBig ? 0.0045 : 0.003, boneShadeMat, 5));
    }
  }

  // --- Хребет: шийний, грудний та поперековий відділи з відростками ---
  for (let i = 0; i < 15; i++) {
    const vy = 0.96 + i * 0.036;
    const isNeck = i >= 12;
    const radius = isNeck ? 0.0125 : (0.021 - i * 0.00045);
    const vz = isNeck ? -0.010 : (-0.026 + Math.sin((i / 11) * Math.PI) * -0.014);

    const vert = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.06, 0.024, 7), boneMat);
    vert.position.set(0, vy, vz);
    skel.add(vert);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.0085, 7), darkVoidMat);
    disc.position.set(0, vy + 0.016, vz);
    skel.add(disc);

    if (!isNeck) {
      const proc = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.6, 0.0085, 0.010), boneShadeMat);
      proc.position.set(0, vy, vz - 0.014);
      skel.add(proc);
    }
  }

  // --- Грудна клітка: грудина + 8 пар відкритих спереду вигнутих ребер + лопатки ---
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.19, 0.015), boneMat);
  sternum.position.set(0, 1.30, 0.072);
  sternum.rotation.x = -0.10;
  skel.add(sternum);

  for (const side of [-1, 1]) {
    const scapula = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.11, 3), boneShadeMat);
    scapula.rotation.set(Math.PI, side * 0.25, side * 0.12);
    scapula.scale.set(1.0, 1.0, 0.22);
    scapula.position.set(side * 0.095, 1.32, -0.068);
    skel.add(scapula);
  }

  for (let r = 0; r < 8; r++) {
    const t = r / 7;
    const ry = 1.12 + r * 0.036;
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

  // --- Ключиці, руки (плече + ліктьова/променева) та повністю з'єднана кисть з 5 пальцями ---
  for (const side of [-1, 1]) {
    const sternoClav = new THREE.Vector3(side * 0.016, 1.392, 0.066);
    const midClav = new THREE.Vector3(side * 0.092, 1.402, 0.044);
    const acromion = new THREE.Vector3(side * 0.168, 1.394, -0.004);
    skel.add(makeBoneBetween(sternoClav, midClav, 0.008, 0.0075, boneMat, 6));
    skel.add(makeBoneBetween(midClav, acromion, 0.0075, 0.0085, boneMat, 6));

    const shoulderPos = new THREE.Vector3(side * 0.172, 1.375, -0.004);
    const elbowPos = new THREE.Vector3(side * 0.194, 1.104, -0.002);
    const wristPos = new THREE.Vector3(side * 0.212, 0.846, 0.028);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), boneMat);
    shoulder.position.copy(shoulderPos);
    skel.add(shoulder);

    skel.add(makeBoneBetween(shoulderPos, elbowPos, 0.014, 0.012, boneMat));

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.017, 7, 6), boneShadeMat);
    elbow.scale.set(1.22, 0.85, 0.9);
    elbow.position.copy(elbowPos);
    skel.add(elbow);

    // Передпліччя: ліктьова (внутрішня) і променева (зовнішня)
    const ulnaTop = new THREE.Vector3(side * 0.184, 1.102, -0.004);
    const ulnaBot = new THREE.Vector3(side * 0.200, 0.848, 0.025);
    skel.add(makeBoneBetween(ulnaTop, ulnaBot, 0.0095, 0.0065, boneMat, 6));

    const radiusTop = new THREE.Vector3(side * 0.203, 1.100, 0.002);
    const radiusBot = new THREE.Vector3(side * 0.222, 0.846, 0.030);
    skel.add(makeBoneBetween(radiusTop, radiusBot, 0.007, 0.0095, boneShadeMat, 6));

    // Єдина група кисті, закріплена на зап'ясті (жодна фаланга не висить окремо!)
    const handGroup = new THREE.Group();
    handGroup.position.copy(wristPos);
    handGroup.rotation.order = 'YXZ';
    handGroup.rotation.y = side * -1.05; // долоня дивиться всередину та трохи вперед (як на референсі)
    handGroup.rotation.x = -0.10;
    handGroup.rotation.z = side * 0.06;
    skel.add(handGroup);

    const carpals = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.016, 0.014), boneMat);
    carpals.position.set(0, -0.008, 0);
    handGroup.add(carpals);

    // 5 пальців (f=0 великий спереду/вправо у локальній системі, f=1..4 вказівний..мізинець)
    for (let f = 0; f < 5; f++) {
      const isThumb = f === 0;
      const rootX = isThumb ? side * 0.012 : side * (0.012 - (f - 1) * 0.008);
      const knuckleX = isThumb ? side * 0.024 : side * (0.015 - (f - 1) * 0.010);
      const knuckleY = isThumb ? -0.030 : -0.044;
      const knuckleZ = isThumb ? 0.006 : 0.002;

      const pRoot = new THREE.Vector3(rootX, -0.012, 0);
      const pKnuckle = new THREE.Vector3(knuckleX, knuckleY, knuckleZ);

      // П'ясткова кістка (від зап'ястка до суглоба пальця)
      handGroup.add(makeBoneBetween(pRoot, pKnuckle, 0.0042, 0.0038, boneMat, 5));

      const kJoint = new THREE.Mesh(new THREE.SphereGeometry(0.0040, 5, 5), boneShadeMat);
      kJoint.position.copy(pKnuckle);
      handGroup.add(kJoint);

      // Проксимальна фаланга (з'єднана безпосередньо з суглобом)
      const p1Len = isThumb ? 0.022 : (0.030 - Math.abs(f - 2.3) * 0.004);
      const pMid = new THREE.Vector3(
        knuckleX + (isThumb ? side * 0.008 : side * (2.5 - f) * 0.0015),
        knuckleY - p1Len * 0.94,
        knuckleZ + (isThumb ? 0.006 : 0.005)
      );
      handGroup.add(makeBoneBetween(pKnuckle, pMid, 0.0036, 0.0032, boneShadeMat, 5));

      const mJoint = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 5, 5), boneMat);
      mJoint.position.copy(pMid);
      handGroup.add(mJoint);

      // Дистальна фаланга (кінцева, з'єднана з середньою)
      const p2Len = isThumb ? 0.016 : (0.024 - Math.abs(f - 2.3) * 0.003);
      const pTip = new THREE.Vector3(
        pMid.x + (isThumb ? side * 0.004 : side * (2.5 - f) * 0.001),
        pMid.y - p2Len * 0.88,
        pMid.z + (isThumb ? 0.005 : 0.009)
      );
      handGroup.add(makeBoneBetween(pMid, pTip, 0.0030, 0.0022, boneMat, 5));
    }
  }

  // --- Деталізований анатомічний череп (максимально наближений до референсу) ---
  const toothMat = new THREE.MeshStandardMaterial({ color: 0xf4edd8, roughness: 0.35, metalness: 0.02 });
  const skullGroup = new THREE.Group();
  skullGroup.position.set(0, 1.562, 0.006);
  skel.add(skullGroup);

  // 1. Мозковий відділ (лобова, тім'яні, скроневі та потилична кістки з впадинами у скронях)
  const craniumGeo = new THREE.SphereGeometry(0.084, 20, 14);
  const posAttr = craniumGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;

    // Подовжений спереду назад овал черепа
    x *= 0.86;
    y *= 0.98;
    z *= 1.14;

    // Легкий вигин лобової кістки спереду
    if (nz > 0.25 && ny > 0.24) {
      z += 0.005 * nz;
    }
    // Плоска/заглиблена передня стінка під очницями та носом (щоб темні очниці не ховались усередину черепа)
    if (nz > 0.15 && ny < 0.26) {
      const fMask = Math.min(1, (nz - 0.15) / 0.45) * Math.min(1, (0.26 - ny) / 0.35);
      z *= 1 - fMask * 0.42;
    }
    // Скроневі ямки (звуження за орбітами)
    if (nz > -0.05 && nz < 0.55 && Math.abs(nx) > 0.45 && ny > -0.35 && ny < 0.42) {
      const pinch = Math.sin(((nz + 0.05) / 0.60) * Math.PI) * 0.0085;
      x -= Math.sign(x) * pinch;
    }
    // Звуження основи потилиці до шиї
    if (ny < -0.32) {
      const tBase = Math.min(1, (-ny - 0.32) / 0.68);
      x *= 1 - tBase * 0.24;
      y += tBase * 0.014;
    }

    posAttr.setXYZ(i, x, y, z - 0.012);
  }
  craniumGeo.computeVertexNormals();
  const cranium = new THREE.Mesh(craniumGeo, boneMat);
  cranium.castShadow = true;
  skullGroup.add(cranium);

  // Надперенісся (glabella)
  const glabella = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), boneMat);
  glabella.scale.set(1.0, 0.9, 0.75);
  glabella.position.set(0, 0.018, 0.072);
  skullGroup.add(glabella);

  // Порожнина носа (грушоподібний отвір) + носові кістки + леміш (перегородка)
  const nasalCavity = new THREE.Mesh(new THREE.ConeGeometry(0.0135, 0.032, 6), darkVoidMat);
  nasalCavity.scale.set(1.0, 1.0, 0.75);
  nasalCavity.position.set(0, -0.028, 0.068);
  skullGroup.add(nasalCavity);

  const nasalBridge = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.028, 0.016), boneMat);
  nasalBridge.position.set(0, 0.002, 0.079);
  nasalBridge.rotation.x = -0.46;
  skullGroup.add(nasalBridge);

  const vomer = new THREE.Mesh(new THREE.BoxGeometry(0.0028, 0.024, 0.016), boneShadeMat);
  vomer.position.set(0, -0.029, 0.073);
  skullGroup.add(vomer);

  // Передня частина верхньої щелепи (maxilla) у вигляді підкови
  const maxillaBodyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.038, -0.052, 0.040),
    new THREE.Vector3(-0.030, -0.054, 0.064),
    new THREE.Vector3(0, -0.055, 0.075),
    new THREE.Vector3(0.030, -0.054, 0.064),
    new THREE.Vector3(0.038, -0.052, 0.040)
  ]);
  const maxillaArch = new THREE.Mesh(new THREE.TubeGeometry(maxillaBodyCurve, 14, 0.0125, 7, false), boneMat);
  skullGroup.add(maxillaArch);

  const maxillaCore = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.032, 0.044), boneShadeMat);
  maxillaCore.position.set(0, -0.038, 0.044);
  skullGroup.add(maxillaCore);

  // Очниці, виличні кістки та виличні дуги (ліва/права)
  for (const side of [-1, 1]) {
    // Темна заглиблена очниця (тепер чітко відкрита спереду і в обрамленні кісткових країв!)
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), darkVoidMat);
    socket.scale.set(1.06, 0.92, 0.55);
    socket.position.set(side * 0.027, -0.002, 0.062);
    skullGroup.add(socket);

    // Верхній надбрівний край очниці
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.010, 0.017, 0.075),
      new THREE.Vector3(side * 0.028, 0.021, 0.076),
      new THREE.Vector3(side * 0.046, 0.011, 0.066)
    ]);
    skullGroup.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.0058, 6, false), boneMat));

    // Лобовий відросток верхньої щелепи (між оком і носом)
    skullGroup.add(
      makeBoneBetween(
        new THREE.Vector3(side * 0.010, 0.012, 0.075),
        new THREE.Vector3(side * 0.015, -0.036, 0.072),
        0.0052,
        0.0065,
        boneMat,
        6
      )
    );

    // Вилична кістка (os zygomaticum) + нижньо-зовнішній край очниці
    const malar = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 7), boneMat);
    malar.scale.set(0.95, 1.05, 0.85);
    malar.position.set(side * 0.045, -0.021, 0.058);
    skullGroup.add(malar);

    const lowerRimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.014, -0.023, 0.071),
      new THREE.Vector3(side * 0.032, -0.024, 0.070),
      new THREE.Vector3(side * 0.047, -0.015, 0.062),
      new THREE.Vector3(side * 0.047, 0.009, 0.064)
    ]);
    skullGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lowerRimCurve, 10, 0.0052, 6, false), boneMat));

    // Вилична дуга (arcus zygomaticus — місток від щоки до скроні)
    const zygomaticArchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.049, -0.022, 0.050),
      new THREE.Vector3(side * 0.065, -0.021, 0.022),
      new THREE.Vector3(side * 0.066, -0.020, -0.012)
    ]);
    skullGroup.add(new THREE.Mesh(new THREE.TubeGeometry(zygomaticArchCurve, 8, 0.0048, 6, false), boneShadeMat));

    // Слуховий отвір та соскоподібний відросток за вухом
    const earPit = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 6, 6), darkVoidMat);
    earPit.position.set(side * 0.062, -0.032, -0.018);
    skullGroup.add(earPit);

    const mastoid = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.024, 6), boneShadeMat);
    mastoid.rotation.x = Math.PI;
    mastoid.position.set(side * 0.056, -0.050, -0.030);
    skullGroup.add(mastoid);
  }

  // Нижня щелепа (mandibula): підковоподібне тіло, підборіддя, кути та висхідні гілки до СНЩС
  const mandibleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.055, -0.030, -0.004), // лівий виростковий відросток (у суглобі)
    new THREE.Vector3(-0.050, -0.078, 0.004),  // лівий кут щелепи (gonion)
    new THREE.Vector3(-0.034, -0.092, 0.042),  // ліве тіло щелепи
    new THREE.Vector3(0, -0.098, 0.067),       // підборіддя (mentum)
    new THREE.Vector3(0.034, -0.092, 0.042),   // праве тіло щелепи
    new THREE.Vector3(0.050, -0.078, 0.004),   // правий кут щелепи
    new THREE.Vector3(0.055, -0.030, -0.004)   // правий виростковий відросток
  ]);
  const mandible = new THREE.Mesh(new THREE.TubeGeometry(mandibleCurve, 22, 0.0095, 7, false), boneMat);
  mandible.castShadow = true;
  skullGroup.add(mandible);

  // Підборідний виступ (chin prominence) та суцільні пластини гілок нижньої щелепи
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), boneMat);
  chin.scale.set(1.25, 0.88, 0.72);
  chin.position.set(0, -0.096, 0.068);
  skullGroup.add(chin);

  for (const side of [-1, 1]) {
    const ramus = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.046, 0.024), boneShadeMat);
    ramus.position.set(side * 0.052, -0.054, 0.004);
    ramus.rotation.x = 0.14;
    ramus.rotation.z = side * 0.08;
    skullGroup.add(ramus);

    // Вінцевий відросток (під виличну дугу)
    skullGroup.add(
      makeBoneBetween(
        new THREE.Vector3(side * 0.051, -0.030, 0.018),
        new THREE.Vector3(side * 0.050, -0.064, 0.012),
        0.0055,
        0.0085,
        boneShadeMat,
        5
      )
    );
  }

  // Темний проміжок рота всередині зубної дуги
  const mouthVoid = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 10), darkVoidMat);
  mouthVoid.position.set(0, -0.070, 0.042);
  skullGroup.add(mouthVoid);

  // Верхня та нижня зубні дуги (по 10 скульптурних зубів)
  for (let ti = 0; ti < 10; ti++) {
    const a = ((ti - 4.5) / 4.5) * 1.12;
    const tx = Math.sin(a) * 0.033;
    const tz = 0.046 + Math.cos(a) * 0.027;
    const isFront = Math.abs(ti - 4.5) < 2.2;
    const tW = isFront ? 0.0056 : 0.0062;

    const uTooth = new THREE.Mesh(new THREE.BoxGeometry(tW, 0.010, 0.0055), toothMat);
    uTooth.position.set(tx, -0.064, tz);
    uTooth.rotation.y = a;
    skullGroup.add(uTooth);

    const lTooth = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.90, 0.009, 0.0050), toothMat);
    lTooth.position.set(tx * 0.95, -0.077, tz - 0.002);
    lTooth.rotation.y = a;
    skullGroup.add(lTooth);
  }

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
 * Створює настінну полицю на металевих L-подібних кронштейнах точно під стендом
 * на передньому лівому виступі стіни за спиною вчителя.
 * Повертає групу та точні координати верхньої площини (shelfTopY, shelfBounds)
 * для подальшого розміщення декору.
 */
export function createWallShelf(mats, options = {}, decorMeshes = []) {
  const {
    targetStand = null,
    wallObject = null,
    gapBelowStand = 0.24,
    depth = 0.18,
    thickness = 0.028
  } = options;

  let standBox;
  if (targetStand) {
    targetStand.updateWorldMatrix(true, true);
    standBox = new THREE.Box3().setFromObject(targetStand);
  } else {
    standBox = new THREE.Box3(
      new THREE.Vector3(-2.45, 1.56, -3.85),
      new THREE.Vector3(-1.55, 2.24, -3.82)
    );
  }

  let wallBox = null;
  if (wallObject) {
    wallObject.updateWorldMatrix(true, true);
    wallBox = new THREE.Box3().setFromObject(wallObject);
  }

  const standCenterX = (standBox.min.x + standBox.max.x) * 0.5;
  const standWidth = standBox.max.x - standBox.min.x;

  // Гарантуємо, що полиця не виходить за межі виступу стіни
  const wallEdgePad = 0.03;
  const maxHalfW = wallBox
    ? Math.max(
        0.22,
        Math.min(
          standCenterX - (wallBox.min.x + wallEdgePad),
          (wallBox.max.x - wallEdgePad) - standCenterX
        )
      )
    : 0.44;
  const shelfWidth = Math.min(Math.max(0.50, standWidth - 0.02), maxHalfW * 2);
  const shelfDepth = THREE.MathUtils.clamp(depth, 0.16, 0.20);
  const plankThickness = THREE.MathUtils.clamp(thickness, 0.024, 0.032);

  // Верхня площина полиці нижче нижнього краю стенда на gapBelowStand (~0.10 м)
  const shelfTopY = standBox.min.y - gapBelowStand;
  // Лицьова площина виступу стіни (+0.0005 м від Z-fighting)
  const wallFrontZ = (wallBox ? wallBox.max.z : standBox.min.z) + 0.0005;

  const group = new THREE.Group();
  group.name = 'teacherWallShelf';
  group.position.set(standCenterX, shelfTopY, wallFrontZ);

  const plankMat = mats.deskTop || new THREE.MeshStandardMaterial({ color: 0x858c92, roughness: 0.65 });
  const edgeMat = mats.deskEdge || new THREE.MeshStandardMaterial({ color: 0x5b6168, roughness: 0.5 });
  const bracketMat = mats.chairMetal || mats.deskMetal || new THREE.MeshStandardMaterial({
    color: 0x373c42,
    metalness: 0.55,
    roughness: 0.42
  });

  const trimT = 0.004;
  const coreW = shelfWidth - trimT * 2;
  const coreD = shelfDepth - trimT;

  // Основна полиця (локально Y = 0 — верхня площина, Z = 0 — прилягання до стіни)
  const plankCore = new THREE.Mesh(
    new THREE.BoxGeometry(coreW, plankThickness, coreD),
    plankMat
  );
  plankCore.position.set(0, -plankThickness * 0.5, coreD * 0.5);
  plankCore.castShadow = true;
  plankCore.receiveShadow = true;
  group.add(plankCore);

  // Охайна передня та бокові кромки (без перекриття граней)
  const frontTrim = new THREE.Mesh(
    new THREE.BoxGeometry(shelfWidth, plankThickness, trimT),
    edgeMat
  );
  frontTrim.position.set(0, -plankThickness * 0.5, shelfDepth - trimT * 0.5);
  frontTrim.castShadow = true;
  frontTrim.receiveShadow = true;
  group.add(frontTrim);

  for (const side of [-1, 1]) {
    const sideTrim = new THREE.Mesh(
      new THREE.BoxGeometry(trimT, plankThickness, coreD),
      edgeMat
    );
    sideTrim.position.set(side * (shelfWidth * 0.5 - trimT * 0.5), -plankThickness * 0.5, coreD * 0.5);
    sideTrim.castShadow = true;
    sideTrim.receiveShadow = true;
    group.add(sideTrim);
  }

  // 2 матові темно-сірі металеві L-подібні кронштейни знизу (~17% відступ від країв)
  const bracketOffset = shelfWidth * 0.33;
  const bracketW = 0.022;
  const vWallH = 0.115;
  const vWallD = 0.012;
  const hArmH = 0.012;
  const hArmD = Math.max(0.08, shelfDepth - 0.026);

  const strutStart = new THREE.Vector3(0, -plankThickness - 0.095, vWallD);
  const strutEnd = new THREE.Vector3(0, -plankThickness - hArmH, vWallD + hArmD - 0.024);
  const strutVec = strutEnd.clone().sub(strutStart);
  const strutLen = strutVec.length();
  const strutMid = strutStart.clone().addScaledVector(strutVec, 0.5);
  const strutAngle = Math.atan2(strutVec.y, strutVec.z);

  for (const bx of [-bracketOffset, bracketOffset]) {
    const vArm = new THREE.Mesh(
      new THREE.BoxGeometry(bracketW, vWallH, vWallD),
      bracketMat
    );
    vArm.position.set(bx, -plankThickness - vWallH * 0.5, vWallD * 0.5);
    vArm.castShadow = true;
    vArm.receiveShadow = true;
    group.add(vArm);

    const hArm = new THREE.Mesh(
      new THREE.BoxGeometry(bracketW, hArmH, hArmD),
      bracketMat
    );
    hArm.position.set(bx, -plankThickness - hArmH * 0.5, vWallD + hArmD * 0.5);
    hArm.castShadow = true;
    hArm.receiveShadow = true;
    group.add(hArm);

    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.010, strutLen),
      bracketMat
    );
    strut.position.set(bx, strutMid.y, strutMid.z);
    strut.rotation.x = -strutAngle;
    strut.castShadow = true;
    strut.receiveShadow = true;
    group.add(strut);
  }

  tagDecor(group, 'teacher-wall-shelf', '🪵 Настінна полиця', decorMeshes);
  group.updateWorldMatrix(true, true);
  const shelfBox = new THREE.Box3().setFromObject(group);

  return {
    group,
    shelfTopY,
    shelfBounds: {
      minX: shelfBox.min.x,
      maxX: shelfBox.max.x,
      minY: shelfBox.min.y,
      maxY: shelfBox.max.y,
      minZ: shelfBox.min.z,
      maxZ: shelfBox.max.z,
      width: shelfWidth,
      depth: shelfDepth,
      topY: shelfTopY,
      centerX: standCenterX,
      centerZ: wallFrontZ + shelfDepth * 0.5
    }
  };
}

const bookCoverLoader = new THREE.TextureLoader();

/**
 * Створює 6 об'ємних підручників біології (10 та 11 клас) на настінній полиці
 * із реальними обкладинками за референсами та металевими обмежувачами по краях.
 */
export function createShelfBooks(mats, wallShelf, books = TEXTBOOKS, bookMeshes = []) {
  const group = new THREE.Group();
  group.name = 'shelfTextbooks';
  if (!wallShelf?.shelfBounds || !books.length) return { group, bookMeshes };

  const bounds = wallShelf.shelfBounds;
  const shelfTopY = wallShelf.shelfTopY ?? bounds.topY;
  const centerX = bounds.centerX;
  const wallZ = bounds.minZ;
  const shelfW = bounds.width || 0.88;

  const bookW = 0.134;
  const bookH = 0.200;
  const bookT = 0.024;
  const tiltX = -0.07; // легкий нахил назад до стіни
  const turnY = 0.34;  // плавний розворот обкладинкою в бік класу
  const stepX = Math.min(0.133, (shelfW - 0.14) / Math.max(1, books.length - 1));
  const startOffsetX = -((books.length - 1) * stepX) * 0.5;

  const bottomDrop = (bookH * 0.5) * Math.cos(Math.abs(tiltX)) + (bookT * 0.5) * Math.sin(Math.abs(tiltX));
  const bookCenterY = shelfTopY + bottomDrop;
  const bookCenterZ = wallZ + 0.064;

  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe2,
    roughness: 0.88,
    metalness: 0.0
  });
  const bookendMat = mats.chairMetal || mats.deskMetal || new THREE.MeshStandardMaterial({
    color: 0x373c42,
    metalness: 0.55,
    roughness: 0.42
  });

  // Акуратні L-подібні тримачі зліва і справа на полиці
  const endOffset = Math.min(shelfW * 0.5 - 0.022, Math.abs(startOffsetX) + 0.078);
  for (const side of [-1, 1]) {
    const endGroup = new THREE.Group();
    endGroup.position.set(centerX + side * endOffset, shelfTopY, bookCenterZ);

    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.004, 0.092), bookendMat);
    basePlate.position.set(-side * 0.014, 0.002, 0);
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    endGroup.add(basePlate);

    const uprightPlate = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.132, 0.088), bookendMat);
    uprightPlate.position.set(0, 0.066, 0);
    uprightPlate.castShadow = true;
    uprightPlate.receiveShadow = true;
    endGroup.add(uprightPlate);

    group.add(endGroup);
  }

  const anisotropy = mats.anisotropy || 4;

  books.forEach((book, idx) => {
    const bookGroup = new THREE.Group();
    bookGroup.name = `book_${book.id}`;
    bookGroup.position.set(centerX + startOffsetX + idx * stepX, bookCenterY, bookCenterZ);
    bookGroup.rotation.order = 'YXZ';
    bookGroup.rotation.y = turnY;
    bookGroup.rotation.x = tiltX;

    const spineColor = new THREE.Color(book.spineColor || '#2e6b4e');
    const spineMat = new THREE.MeshStandardMaterial({
      color: spineColor,
      roughness: 0.56,
      metalness: 0.04,
      envMapIntensity: 0.45
    });

    const coverTex = bookCoverLoader.load(book.coverUrl);
    coverTex.colorSpace = THREE.SRGBColorSpace;
    coverTex.generateMipmaps = true;
    coverTex.minFilter = THREE.LinearMipmapLinearFilter;
    coverTex.magFilter = THREE.LinearFilter;
    coverTex.anisotropy = anisotropy;

    const coverFaceMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.46,
      metalness: 0.02,
      envMapIntensity: 0.45
    });

    // Блок сторінок усередині
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(bookW - 0.007, bookH - 0.008, bookT - 0.006),
      paperMat
    );
    pages.position.set(0.0025, 0, 0);
    pages.castShadow = true;
    pages.receiveShadow = true;
    bookGroup.add(pages);

    // Корінець ліворуч
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(0.007, bookH, bookT),
      spineMat
    );
    spine.position.set(-bookW * 0.5 + 0.0035, 0, 0);
    spine.castShadow = true;
    spine.receiveShadow = true;
    bookGroup.add(spine);

    // Задня обкладинка
    const backCover = new THREE.Mesh(
      new THREE.BoxGeometry(bookW, bookH, 0.003),
      spineMat
    );
    backCover.position.set(0, 0, -bookT * 0.5 + 0.0015);
    backCover.castShadow = true;
    backCover.receiveShadow = true;
    bookGroup.add(backCover);

    // Передня обкладинка (текстура суворо на +Z грані)
    const frontCover = new THREE.Mesh(
      new THREE.BoxGeometry(bookW, bookH, 0.003),
      [spineMat, spineMat, spineMat, spineMat, coverFaceMat, spineMat]
    );
    frontCover.position.set(0, 0, bookT * 0.5 - 0.0015);
    frontCover.castShadow = true;
    frontCover.receiveShadow = true;
    bookGroup.add(frontCover);

    bookGroup.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.bookId = book.id;
        obj.userData.bookTitle = book.shortTitle || book.title;
        bookMeshes.push(obj);
      }
    });

    group.add(bookGroup);
  });

  return { group, bookMeshes };
}

/**
 * Додає атрибути кабінету біології (скелет обличчям у клас, клітка з хом'яком, акваріум, настінна полиця та підручники).
 */
export function buildBiologyDecor(scene, mats, colliders = [], options = {}) {
  const updaters = [];
  const decorMeshes = [];
  const bookMeshes = [];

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

  // 4. Настінна полиця під стендом «Техніка безпеки в кабінеті біології» та 6 підручників на ній
  let wallShelf = null;
  if (options?.wallShelfTarget) {
    wallShelf = createWallShelf(mats, options.wallShelfTarget, decorMeshes);
    scene.add(wallShelf.group);
    const shelfBooks = createShelfBooks(mats, wallShelf, TEXTBOOKS, bookMeshes);
    scene.add(shelfBooks.group);
  }

  return {
    decorMeshes,
    bookMeshes,
    wallShelf,
    update(dt) {
      for (const fn of updaters) {
        fn(dt);
      }
    }
  };
}
