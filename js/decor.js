import * as THREE from 'three';

/**
 * Створює Low-Poly скелет людини у повний зріст на медичній підставці.
 */
function createHumanSkeleton() {
  const group = new THREE.Group();

  const boneMat = new THREE.MeshStandardMaterial({ color: 0xede6d4, roughness: 0.62, metalness: 0.04 });
  const darkVoidMat = new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.9 });
  const standMat = new THREE.MeshStandardMaterial({ color: 0xc2c9d0, roughness: 0.35, metalness: 0.72 });

  // Підставка на хрестовині з ніжками
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.06, 10), standMat);
  hub.position.y = 0.04;
  group.add(hub);

  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.024), standMat);
    leg.position.y = 0.025;
    leg.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    group.add(leg);
  }

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 1.05, 8), standMat);
  pole.position.set(0, 0.56, -0.05);
  group.add(pole);

  const tagDecor = (mesh, label) => {
    mesh.userData.decorLabel = label;
    return mesh;
  };

  const skel = new THREE.Group();
  group.add(skel);

  // Стопи та ноги
  for (const sx of [-0.085, 0.085]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.14), boneMat);
    foot.position.set(sx, 0.065, 0.035);
    foot.castShadow = true;
    skel.add(foot);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.38, 7), boneMat);
    shin.position.set(sx, 0.27, 0);
    shin.castShadow = true;
    skel.add(shin);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.024, 7, 6), boneMat);
    knee.position.set(sx, 0.47, 0.005);
    skel.add(knee);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.017, 0.40, 7), boneMat);
    thigh.position.set(sx, 0.68, 0);
    thigh.castShadow = true;
    skel.add(thigh);
  }

  // Таз
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.10, 10), boneMat);
  pelvis.scale.set(1.15, 1, 0.65);
  pelvis.position.set(0, 0.90, 0);
  pelvis.castShadow = true;
  tagDecor(pelvis, '🦴 Скелет людини (навчальний макет)');
  skel.add(pelvis);

  // Хребет
  for (let i = 0; i < 8; i++) {
    const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.038, 7), boneMat);
    vert.position.set(0, 0.97 + i * 0.055, -0.02);
    skel.add(vert);
  }

  // Грудна клітка (ребра + грудина)
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.018), boneMat);
  sternum.position.set(0, 1.24, 0.075);
  skel.add(sternum);

  for (let r = 0; r < 5; r++) {
    const ry = 1.13 + r * 0.052;
    const radius = 0.095 + Math.sin((r / 4) * Math.PI) * 0.028;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.010, 5, 14), boneMat);
    rib.rotation.x = Math.PI / 2 + 0.08;
    rib.scale.set(1.12, 0.72, 1);
    rib.position.set(0, ry, 0.015);
    rib.castShadow = true;
    tagDecor(rib, '🦴 Скелет людини (навчальний макет)');
    skel.add(rib);
  }

  // Ключиці та руки
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.022), boneMat);
  collar.position.set(0, 1.38, 0.01);
  skel.add(collar);

  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.026, 7, 6), boneMat);
    shoulder.position.set(sx * 0.17, 1.37, 0);
    skel.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.27, 7), boneMat);
    upperArm.position.set(sx * 0.18, 1.22, 0);
    upperArm.rotation.z = sx * 0.05;
    upperArm.castShadow = true;
    skel.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.25, 7), boneMat);
    forearm.position.set(sx * 0.19, 0.97, 0.02);
    forearm.rotation.x = -0.15;
    forearm.castShadow = true;
    skel.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.075, 0.045), boneMat);
    hand.position.set(sx * 0.19, 0.82, 0.04);
    skel.add(hand);
  }

  // Череп
  const skullGroup = new THREE.Group();
  skullGroup.position.set(0, 1.54, 0.01);
  skel.add(skullGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), boneMat);
  cranium.scale.set(0.92, 1.05, 1.02);
  cranium.castShadow = true;
  tagDecor(cranium, '🦴 Скелет людини (навчальний макет)');
  skullGroup.add(cranium);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.065, 0.085), boneMat);
  jaw.position.set(0, -0.068, 0.032);
  skullGroup.add(jaw);

  for (const ex of [-0.032, 0.032]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.020, 7, 6), darkVoidMat);
    socket.scale.set(1, 1, 0.5);
    socket.position.set(ex, 0.005, 0.085);
    skullGroup.add(socket);
  }

  const noseHole = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.024, 4), darkVoidMat);
  noseHole.position.set(0, -0.022, 0.094);
  skullGroup.add(noseHole);

  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.016, 0.02), boneMat);
  teeth.position.set(0, -0.055, 0.078);
  skullGroup.add(teeth);

  return { group };
}

/**
 * Створює тумбу з кліткою та живим анімованим хом'яком (бігає в колесі або спить у будиночку).
 */
function createHamsterCage(mats) {
  const group = new THREE.Group();

  // Тумба (0.54 × 0.76 × 0.38 м)
  const cabH = 0.76;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.56, cabH, 0.38), mats.deskTop);
  cab.position.y = cabH / 2;
  cab.castShadow = true;
  cab.receiveShadow = true;
  group.add(cab);

  const cabDoor = new THREE.Mesh(new THREE.BoxGeometry(0.50, cabH - 0.08, 0.02), mats.deskEdge);
  cabDoor.position.set(0, cabH / 2, 0.19);
  group.add(cabDoor);

  // Піддон клітки з тирсою
  const cageY = cabH;
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x3a7ca5, roughness: 0.5 });
  const beddingMat = new THREE.MeshStandardMaterial({ color: 0xd9be8c, roughness: 0.92 });
  const wireMat = new THREE.MeshStandardMaterial({ color: 0xdbe2e8, roughness: 0.35, metalness: 0.7 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xa67346, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xc24f3e, roughness: 0.7 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x4caf7d, roughness: 0.45 });

  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.065, 0.32), trayMat);
  tray.position.set(0, cageY + 0.032, 0);
  tray.castShadow = true;
  tray.userData.decorLabel = '🐹 Клітка з хом’яком';
  group.add(tray);

  const bedding = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.015, 0.29), beddingMat);
  bedding.position.set(0, cageY + 0.062, 0);
  group.add(bedding);

  // Решітка клітки (кутові стійки + верхній каркас + тонкі прути)
  const cageH = 0.26;
  for (const cx of [-0.23, 0.23]) {
    for (const cz of [-0.15, 0.15]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, cageH, 6), wireMat);
      post.position.set(cx, cageY + 0.065 + cageH / 2, cz);
      group.add(post);
    }
  }

  // Тонкі прозорі стінки клітки для легкого кліку та вигляду решітки
  const glassWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.12,
    roughness: 0.15
  });
  const cageBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, cageH, 0.30), glassWallMat);
  cageBox.position.set(0, cageY + 0.065 + cageH / 2, 0);
  cageBox.userData.decorLabel = '🐹 Клітка з хом’яком';
  group.add(cageBox);

  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.012, 0.31), trayMat);
  topFrame.position.set(0, cageY + 0.065 + cageH, 0);
  group.add(topFrame);

  // Горизонтальні прути по периметру
  for (const wy of [cageY + 0.13, cageY + 0.20, cageY + 0.27]) {
    for (const wz of [-0.15, 0.15]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.004, 0.004), wireMat);
      bar.position.set(0, wy, wz);
      group.add(bar);
    }
    for (const wx of [-0.23, 0.23]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.30), wireMat);
      bar.position.set(wx, wy, 0);
      group.add(bar);
    }
  }

  // Будиночок для хом'яка (ліворуч)
  const houseX = -0.135;
  const houseZ = -0.04;
  const houseBase = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.095, 0.13), woodMat);
  houseBase.position.set(houseX, cageY + 0.07 + 0.047, houseZ);
  group.add(houseBase);

  const houseRoof = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.06, 4), roofMat);
  houseRoof.rotation.y = Math.PI / 4;
  houseRoof.position.set(houseX, cageY + 0.07 + 0.125, houseZ);
  group.add(houseRoof);

  const doorHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.028, 8),
    new THREE.MeshBasicMaterial({ color: 0x1b1612 })
  );
  doorHole.position.set(houseX, cageY + 0.07 + 0.032, houseZ + 0.066);
  group.add(doorHole);

  // Бігове колесо (праворуч)
  const wheelGroup = new THREE.Group();
  const wheelX = 0.125;
  const wheelY = cageY + 0.07 + 0.095;
  const wheelZ = -0.02;
  wheelGroup.position.set(wheelX, wheelY, wheelZ);
  group.add(wheelGroup);

  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 16), wheelMat);
  wheelGroup.add(wheelRim);

  for (let s = 0; s < 4; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.006, 0.006), wheelMat);
    spoke.rotation.z = (s * Math.PI) / 4;
    wheelGroup.add(spoke);
  }

  // Хом'як
  const hamsterGroup = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xd68942, roughness: 0.85 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf6ead7, roughness: 0.85 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x151515 });

  const hBody = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 7), furMat);
  hBody.scale.set(0.95, 0.88, 1.32);
  hamsterGroup.add(hBody);

  const hBelly = new THREE.Mesh(new THREE.SphereGeometry(0.023, 7, 6), bellyMat);
  hBelly.position.set(0, -0.007, 0.004);
  hamsterGroup.add(hBelly);

  for (const ex of [-0.015, 0.015]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), furMat);
    ear.position.set(ex, 0.022, 0.016);
    hamsterGroup.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 5, 5), eyeMat);
    eye.position.set(ex * 0.72, 0.009, 0.032);
    hamsterGroup.add(eye);
  }
  group.add(hamsterGroup);

  // Логіка поведінки хом'яка: біг у колесі ↔ сон у будиночку
  let state = 'wheel'; // 'wheel' | 'house'
  let stateTimer = 7.0;
  let runPhase = 0;

  function update(dt) {
    stateTimer -= dt;
    if (stateTimer <= 0) {
      if (state === 'wheel') {
        state = 'house';
        stateTimer = 5.5 + Math.random() * 3.5;
      } else {
        state = 'wheel';
        stateTimer = 6.5 + Math.random() * 4.5;
      }
    }

    if (state === 'wheel') {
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
      // Спить у будиночку (легке дихання)
      runPhase += dt * 2.4;
      hamsterGroup.position.set(houseX, cageY + 0.07 + 0.022, houseZ + 0.01);
      hamsterGroup.rotation.y = 0;
      const breath = 1 + Math.sin(runPhase) * 0.05;
      hamsterGroup.scale.set(breath, 0.92, breath);
    }
  }

  return { group, update };
}

/**
 * Створює тумбу з акваріумом та плаваючими рибками і бульбашками.
 */
function createAquarium(mats) {
  const group = new THREE.Group();

  // Тумба (0.80 × 0.76 × 0.38 м)
  const cabH = 0.76;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.82, cabH, 0.38), mats.deskTop);
  cab.position.y = cabH / 2;
  cab.castShadow = true;
  cab.receiveShadow = true;
  group.add(cab);

  const cabPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, cabH - 0.08, 0.02), mats.deskEdge);
  cabPanel.position.set(0, cabH / 2, 0.19);
  group.add(cabPanel);

  // Акваріум
  const aqW = 0.76;
  const aqH = 0.38;
  const aqD = 0.32;
  const aqY = cabH;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e2428, roughness: 0.45 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x5cc8ea,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.05,
    depthWrite: false
  });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd9c28f, roughness: 0.92 });
  const weedMat = new THREE.MeshStandardMaterial({ color: 0x2f854d, roughness: 0.6, side: THREE.DoubleSide });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6f757a, roughness: 0.85 });

  // Дно + пісок
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(aqW, 0.02, aqD), frameMat);
  baseFrame.position.set(0, aqY + 0.01, 0);
  group.add(baseFrame);

  const sand = new THREE.Mesh(new THREE.BoxGeometry(aqW - 0.03, 0.035, aqD - 0.03), sandMat);
  sand.position.set(0, aqY + 0.035, 0);
  group.add(sand);

  // Вода + кришка з підсвіткою
  const water = new THREE.Mesh(new THREE.BoxGeometry(aqW - 0.015, aqH - 0.04, aqD - 0.015), waterMat);
  water.position.set(0, aqY + aqH / 2 + 0.01, 0);
  water.userData.decorLabel = '🐠 Акваріум із рибками';
  group.add(water);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(aqW + 0.01, 0.035, aqD + 0.01), frameMat);
  hood.position.set(0, aqY + aqH + 0.015, 0);
  hood.userData.decorLabel = '🐠 Акваріум із рибками';
  group.add(hood);

  // Камінці та водорості
  for (const [sx, sz, sr] of [[-0.22, 0.04, 0.04], [0.18, -0.05, 0.045], [0.02, 0.06, 0.03]]) {
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 0), stoneMat);
    stone.scale.set(1.2, 0.7, 1.0);
    stone.position.set(sx, aqY + 0.055, sz);
    group.add(stone);
  }

  const weeds = [];
  for (const [wx, wz, wh] of [[-0.28, -0.06, 0.22], [-0.24, 0.03, 0.18], [0.26, -0.04, 0.24], [0.21, 0.05, 0.17]]) {
    const weed = new THREE.Mesh(new THREE.ConeGeometry(0.022, wh, 5), weedMat);
    weed.position.set(wx, aqY + 0.05 + wh / 2, wz);
    group.add(weed);
    weeds.push({ mesh: weed, phase: wx * 5 });
  }

  // 5 різнокольорових рибок
  const fishConfigs = [
    { color: 0xff7043, y: aqY + 0.22, rx: 0.24, rz: 0.08, speed: 0.75, phase: 0.0, size: 1.0 },
    { color: 0xffca28, y: aqY + 0.16, rx: 0.20, rz: 0.07, speed: -0.92, phase: 1.4, size: 0.85 },
    { color: 0x29b6f6, y: aqY + 0.26, rx: 0.22, rz: 0.06, speed: 0.85, phase: 2.8, size: 0.9 },
    { color: 0xec407a, y: aqY + 0.14, rx: 0.18, rz: 0.07, speed: -0.70, phase: 4.1, size: 0.82 },
    { color: 0x66bb6a, y: aqY + 0.24, rx: 0.16, rz: 0.05, speed: 1.05, phase: 5.2, size: 0.75 }
  ];

  const fishes = fishConfigs.map((cfg) => {
    const fGroup = new THREE.Group();
    const fMat = new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.022 * cfg.size, 7, 6), fMat);
    body.scale.set(0.65, 0.85, 1.55);
    fGroup.add(body);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.016 * cfg.size, 0.028 * cfg.size, 3), fMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.set(0, 0, -0.036 * cfg.size);
    fGroup.add(tail);

    group.add(fGroup);
    return { group: fGroup, tail, cfg, t: cfg.phase };
  });

  // Бульбашки повітря
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.75 });
  const bubbles = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.007, 5, 5), bubbleMat);
    b.position.set(-0.26 + (i % 3) * 0.02, aqY + 0.06 + (i * 0.05), -0.04);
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
        b.mesh.position.y = aqY + 0.06;
      }
    }
  }

  return { group, update };
}

/**
 * Додає атрибути кабінету біології (скелет, клітка з хом'яком, акваріум) у вільні зони кабінету.
 */
export function buildBiologyDecor(scene, mats, colliders = []) {
  const updaters = [];
  const decorMeshes = [];

  const collectTagged = (root) => {
    root.traverse((obj) => {
      if (obj.isMesh && obj.userData.decorLabel) {
        decorMeshes.push(obj);
      }
    });
  };

  // 1. Скелет людини у повний зріст у кутку біля вхідних дверей
  const skeleton = createHumanSkeleton();
  skeleton.group.position.set(2.74, 0, -3.35);
  skeleton.group.rotation.y = -Math.PI * 0.72;
  scene.add(skeleton.group);
  collectTagged(skeleton.group);
  colliders.push({ minX: 2.48, maxX: 3.05, minZ: -3.62, maxZ: -3.08 });

  // 2. Акваріум з рибками біля задньої стіни у вільному просторі центрального проходу
  const aquarium = createAquarium(mats);
  aquarium.group.position.set(-0.55, 0, 3.88);
  aquarium.group.rotation.y = Math.PI;
  scene.add(aquarium.group);
  collectTagged(aquarium.group);
  updaters.push(aquarium.update);
  colliders.push({ minX: -1.00, maxX: -0.10, minZ: 3.64, maxZ: 4.15 });

  // 3. Клітка з живим хом'яком у задньому правому кутку
  const hamsterCage = createHamsterCage(mats);
  hamsterCage.group.position.set(2.68, 0, 3.82);
  hamsterCage.group.rotation.y = -Math.PI * 0.82;
  scene.add(hamsterCage.group);
  collectTagged(hamsterCage.group);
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
