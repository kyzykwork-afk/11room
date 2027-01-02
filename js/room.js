import * as THREE from 'three';
import { createMaterials, createStandMaterial } from './materials.js?v=58';
import { buildBiologyDecor, createMicroscope, createWindowPlant } from './decor.js?v=58';

/**
 * Додає м'яку контактну тінь на підлогу (Y = 0.002) під меблями.
 */
function addContactShadow(parent, material, x, z, width, depth) {
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, 0.005, z);
  parent.add(shadow);
}

/**
 * Створює подвійну учнівську парту та два стільці.
 */
function createStudentDeskUnit(mats, x, z, row, colStart, deskId, seats, chairMeshes) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const deskW = 1.16;
  const deskD = 0.50;
  const deskH = 0.74;

  // Контактна тінь під партою
  addContactShadow(group, mats.contactShadow, 0, 0.14, deskW + 0.25, deskD + 0.65);

  // Стільниця + окрема крайка (фаска)
  const top = new THREE.Mesh(new THREE.BoxGeometry(deskW, 0.025, deskD), mats.deskTop);
  top.position.set(0, deskH - 0.0125, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const edge = new THREE.Mesh(new THREE.BoxGeometry(deskW + 0.012, 0.014, deskD + 0.012), mats.deskEdge);
  edge.position.set(0, deskH - 0.014, 0);
  group.add(edge);

  // Передня царга (екран)
  const modesty = new THREE.Mesh(new THREE.BoxGeometry(deskW - 0.12, 0.22, 0.018), mats.deskTop);
  modesty.position.set(0, deskH - 0.14, -deskD / 2 + 0.04);
  modesty.castShadow = true;
  group.add(modesty);

  // Металевий каркас (4 ніжки + перекладини)
  const legGeo = new THREE.BoxGeometry(0.032, deskH - 0.025, 0.032);
  const legX = deskW / 2 - 0.06;
  const legZ = deskD / 2 - 0.06;
  for (const lx of [-legX, legX]) {
    for (const lz of [-legZ, legZ]) {
      const leg = new THREE.Mesh(legGeo, mats.deskMetal);
      leg.position.set(lx, (deskH - 0.025) / 2, lz);
      leg.castShadow = true;
      group.add(leg);
    }
    const footBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.025, deskD - 0.06), mats.deskMetal);
    footBar.position.set(lx, 0.0125, 0);
    group.add(footBar);
  }

  // Два учнівські стільці
  const chairOffsets = [-0.29, 0.29];
  chairOffsets.forEach((cx, idx) => {
    const col = colStart + idx;
    const seatId = `seat-r${row}-c${col}`;

    const chairGroup = new THREE.Group();
    const chairZ = 0.45;
    chairGroup.position.set(cx, 0, chairZ);

    const seatH = 0.44;
    const seatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.022, 0.36), mats.chairTop);
    seatMesh.position.set(0, seatH, 0);
    seatMesh.castShadow = true;
    seatMesh.receiveShadow = true;
    seatMesh.userData.seatId = seatId;
    chairGroup.add(seatMesh);

    const backMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.20, 0.022), mats.chairTop);
    backMesh.position.set(0, seatH + 0.24, 0.17);
    backMesh.castShadow = true;
    backMesh.userData.seatId = seatId;
    chairGroup.add(backMesh);

    const cLegGeo = new THREE.BoxGeometry(0.022, seatH, 0.022);
    for (const clx of [-0.16, 0.16]) {
      for (const clz of [-0.14, 0.14]) {
        const cLeg = new THREE.Mesh(cLegGeo, mats.chairMetal);
        cLeg.position.set(clx, seatH / 2, clz);
        cLeg.castShadow = true;
        chairGroup.add(cLeg);
      }
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.02), mats.chairMetal);
      post.position.set(clx, seatH + 0.17, 0.17);
      chairGroup.add(post);
    }

    chairMeshes.push(seatMesh, backMesh);
    group.add(chairGroup);

    seats.push({
      id: seatId,
      label: `Ряд ${row}, місце ${col}`,
      role: 'student',
      row,
      col,
      deskId,
      deskTopY: deskH,
      position: { x: x + cx, y: seatH, z: z + chairZ },
      lookAt: { x: -0.35, y: 1.45, z: -3.5 }
    });
  });

  return group;
}

/**
 * Створює стіл учителя, стілець, монітор і клавіатуру.
 */
function createTeacherArea(mats, seats, chairMeshes, decorMeshes) {
  const group = new THREE.Group();
  const tx = -2.15;
  const tz = -2.15; // Впритул до першої парти лівого ряду (Z = -1.55 - 0.25 = -1.80)
  group.position.set(tx, 0, tz);

  const w = 1.35;
  const d = 0.68;
  const h = 0.76;

  addContactShadow(group, mats.contactShadow, 0, -0.1, w + 0.3, d + 0.6);

  // Сіра стільниця
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.032, d), mats.deskTop);
  top.position.set(0, h - 0.016, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  // Бордові передня і бічні панелі (#963632)
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.025), mats.teacherBurgundy);
  frontPanel.position.set(0, (h - 0.04) / 2, d / 2 - 0.04);
  frontPanel.castShadow = true;
  frontPanel.receiveShadow = true;
  group.add(frontPanel);

  for (const sx of [-w / 2 + 0.03, w / 2 - 0.03]) {
    const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.025, h - 0.04, d - 0.06), mats.teacherBurgundy);
    sidePanel.position.set(sx, (h - 0.04) / 2, 0);
    sidePanel.castShadow = true;
    sidePanel.receiveShadow = true;
    group.add(sidePanel);
  }

  // Тумба праворуч
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.42, h - 0.06, d - 0.1), mats.teacherBurgundy);
  pedestal.position.set(w / 2 - 0.25, (h - 0.06) / 2, 0);
  pedestal.castShadow = true;
  group.add(pedestal);

  // Монітор + 2 квадратні динаміки (розвернуті під кутом ДО вчителя, не перекривають огляд кабінету)
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-0.34, h, 0.16);
  monitorGroup.rotation.y = Math.PI - 0.44;

  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.14), mats.monitorBody);
  standBase.position.set(0, 0.007, 0);
  monitorGroup.add(standBase);

  const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.028), mats.monitorBody);
  standNeck.position.set(0, 0.065, -0.035);
  monitorGroup.add(standNeck);

  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.30, 0.024), mats.monitorBody);
  monitor.position.set(0, 0.23, -0.018);
  monitor.castShadow = true;
  monitorGroup.add(monitor);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.27), mats.monitorScreen);
  screen.position.set(0, 0.23, -0.005);
  monitorGroup.add(screen);

  // Два маленьких квадратних динаміки по боках від монітора
  const speakerGeo = new THREE.BoxGeometry(0.08, 0.09, 0.08);
  const speakerGrillGeo = new THREE.CircleGeometry(0.026, 12);
  for (const sx of [-0.29, 0.29]) {
    const speaker = new THREE.Mesh(speakerGeo, mats.monitorBody);
    speaker.position.set(sx, 0.045, 0.01);
    speaker.castShadow = true;
    monitorGroup.add(speaker);

    const grill = new THREE.Mesh(speakerGrillGeo, mats.deskMetal);
    grill.position.set(sx, 0.05, 0.051);
    monitorGroup.add(grill);
  }

  group.add(monitorGroup);

  // Клавіатура з деталізованими клавішами та комп'ютерна миша під правою рукою вчителя
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.10, h, -0.17);
  kbGroup.rotation.y = Math.PI - 0.15;

  const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.14), mats.monitorBody);
  kbBody.position.set(0, 0.006, 0);
  kbBody.castShadow = true;
  kbGroup.add(kbBody);

  const kbFace = new THREE.Mesh(new THREE.PlaneGeometry(0.365, 0.128), mats.keyboardTop);
  kbFace.rotation.x = -Math.PI / 2;
  kbFace.position.set(0, 0.0126, 0);
  kbGroup.add(kbFace);
  group.add(kbGroup);

  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(-0.37, h, -0.16);
  mouseGroup.rotation.y = Math.PI - 0.15;
  const mouseBody = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.022, 0.095), mats.monitorBody);
  mouseBody.position.set(0, 0.011, 0);
  mouseBody.castShadow = true;
  mouseGroup.add(mouseBody);
  const mouseSeam = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.002, 0.003), mats.deskMetal);
  mouseSeam.position.set(0, 0.0225, -0.012);
  mouseGroup.add(mouseSeam);
  const mouseWheel = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.018), mats.deskMetal);
  mouseWheel.position.set(0, 0.022, -0.024);
  mouseGroup.add(mouseWheel);
  group.add(mouseGroup);

  // Класний журнал та ручка праворуч на столі вчителя
  const journalCoverMat = new THREE.MeshStandardMaterial({ color: 0x265b73, roughness: 0.52 });
  const journal = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.020, 0.30), journalCoverMat);
  journal.position.set(0.36, h + 0.010, -0.06);
  journal.rotation.y = 0.08;
  journal.castShadow = true;
  journal.userData.isJournal = true;
  group.add(journal);

  const journalLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.06), mats.standFrame);
  journalLabel.rotation.x = -Math.PI / 2;
  journalLabel.rotation.z = 0.08;
  journalLabel.position.set(0.36, h + 0.021, -0.08);
  journalLabel.userData.isJournal = true;
  group.add(journalLabel);

  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), mats.aluminum);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.35;
  pen.position.set(0.22, h + 0.005, -0.14);
  group.add(pen);

  // Стопка підручників / зошитів з біології
  const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.018, 0.25), mats.notebookGreen);
  book1.position.set(0.38, h + 0.009, 0.18);
  book1.rotation.y = -0.14;
  book1.castShadow = true;
  group.add(book1);

  const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.014, 0.23), mats.notebookBlue);
  book2.position.set(0.39, h + 0.025, 0.18);
  book2.rotation.y = 0.08;
  book2.castShadow = true;
  group.add(book2);

  // Реалістичний шкільний мікроскоп за референсом (біля правого кута стола вчителя)
  const scopeGroup = createMicroscope(mats, decorMeshes);
  scopeGroup.position.set(0.54, h, 0.16);
  scopeGroup.rotation.y = -0.45;
  group.add(scopeGroup);

  // Стілець вчителя (обличчям до учнів, +Z)
  const chairZ = -0.54;
  const seatH = 0.46;
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-0.08, 0, chairZ);

  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.42), mats.chairTop);
  cSeat.position.set(0, seatH, 0);
  cSeat.castShadow = true;
  cSeat.userData.seatId = 'seat-teacher';
  chairGroup.add(cSeat);

  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.32, 0.03), mats.chairTop);
  cBack.position.set(0, seatH + 0.26, -0.20);
  cBack.castShadow = true;
  cBack.userData.seatId = 'seat-teacher';
  chairGroup.add(cBack);

  for (const clx of [-0.18, 0.18]) {
    for (const clz of [-0.17, 0.17]) {
      const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.024, seatH, 0.024), mats.chairMetal);
      cLeg.position.set(clx, seatH / 2, clz);
      chairGroup.add(cLeg);
    }
  }
  chairMeshes.push(cSeat, cBack);
  group.add(chairGroup);

  seats.push({
    id: 'seat-teacher',
    label: 'Стіл учителя',
    role: 'teacher',
    row: 0,
    col: 0,
    deskId: 'desk-teacher',
    deskTopY: h,
    position: { x: tx - 0.08, y: seatH, z: tz + chairZ },
    lookAt: { x: 0.4, y: 1.0, z: 1.2 }
  });

  return { group, teacherMonitorScreenMesh: screen, journalMeshes: [journal, journalLabel] };
}

/**
 * Створює білі фільончасті двері з коробкою та ручкою.
 */
function createDoor(mats, width = 0.88, height = 2.06) {
  const group = new THREE.Group();

  // Коробка (лиштва)
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.06, 0.07), mats.doorWhite);
  frameTop.position.set(0, height + 0.02, 0);
  group.add(frameTop);

  for (const sx of [-width / 2 - 0.02, width / 2 + 0.02]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.05, height, 0.07), mats.doorWhite);
    jamb.position.set(sx, height / 2, 0);
    group.add(jamb);
  }

  // Полотно дверей
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.04), mats.doorWhite);
  leaf.position.set(0, height / 2, 0);
  leaf.receiveShadow = true;
  group.add(leaf);

  // Рельєфні фільонки
  const pTop = new THREE.Mesh(new THREE.BoxGeometry(width - 0.22, 0.78, 0.052), mats.doorWhite);
  pTop.position.set(0, 1.48, 0);
  group.add(pTop);

  const pBot = new THREE.Mesh(new THREE.BoxGeometry(width - 0.22, 0.68, 0.052), mats.doorWhite);
  pBot.position.set(0, 0.56, 0);
  group.add(pBot);

  // Ручка
  const handlePlate = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.06), mats.aluminum);
  handlePlate.position.set(width / 2 - 0.09, 0.98, 0);
  group.add(handlePlate);

  const handleLever = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.08), mats.aluminum);
  handleLever.position.set(width / 2 - 0.13, 1.0, 0.02);
  group.add(handleLever);

  return group;
}

/**
 * Створює вікно з вертикальними жалюзі та радіатором опалення під ним.
 */
function createWindowAssembly(mats, width = 1.8, height = 1.6) {
  const group = new THREE.Group();

  // Світиться денне скло за жалюзі
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mats.windowGlass);
  glass.position.set(0, 1.65, 0.015);
  group.add(glass);

  // Вертикальні жалюзі
  const blinds = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.04, height - 0.04), mats.blinds);
  blinds.position.set(0, 1.65, 0.045);
  group.add(blinds);

  // Рама та підвіконня
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.035, 0.18), mats.doorWhite);
  sill.position.set(0, 0.85, 0.08);
  sill.receiveShadow = true;
  group.add(sill);

  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.05, 0.08), mats.doorWhite);
  topFrame.position.set(0, 1.65 + height / 2, 0.04);
  group.add(topFrame);

  // Радіатор опалення під вікном
  const radW = width * 0.68;
  const radGroup = new THREE.Group();
  radGroup.position.set(0, 0.44, 0.07);
  const sections = 10;
  const secW = radW / sections;
  for (let i = 0; i < sections; i++) {
    const sec = new THREE.Mesh(new THREE.BoxGeometry(secW * 0.72, 0.52, 0.08), mats.enamelWhite);
    sec.position.set(-radW / 2 + secW * (i + 0.5), 0, 0);
    sec.castShadow = true;
    radGroup.add(sec);
  }
  group.add(radGroup);

  return group;
}

/**
 * Створює легку Low-Poly кімнатну рослину в теракотовому горщику.
 */
function createPottedPlant(mats, scale = 1.0) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.14, 10), mats.terracottaPot);
  pot.position.set(0, 0.07, 0);
  pot.castShadow = true;
  group.add(pot);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.090, 0.022, 10), mats.terracottaPot);
  rim.position.set(0, 0.135, 0);
  group.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.012, 8), mats.soil);
  soil.position.set(0, 0.136, 0);
  group.add(soil);

  const leafGeo = new THREE.ConeGeometry(0.032, 0.18, 5);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    const leaf = new THREE.Mesh(leafGeo, isOuter ? mats.plantLeaf : mats.plantLeafDark);
    leaf.position.set(Math.cos(angle) * 0.035, 0.21, Math.sin(angle) * 0.035);
    leaf.rotation.z = -Math.cos(angle) * (isOuter ? 0.52 : 0.28);
    leaf.rotation.x = Math.sin(angle) * (isOuter ? 0.52 : 0.28);
    leaf.castShadow = true;
    group.add(leaf);
  }

  return group;
}

/**
 * Створює стенд-заглушку з об'ємною білою рамкою та процедурною CanvasTexture.
 */
function createStand(mats, { id, title, width, height, isPortrait = false }) {
  const group = new THREE.Group();

  // Легкий відступ від стіни (0.015 м) для об'єму
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.04, height + 0.04, 0.025),
    mats.standFrame
  );
  backing.position.set(0, 0, 0.015);
  backing.castShadow = true;
  backing.receiveShadow = true;
  group.add(backing);

  const posterMat = createStandMaterial(id, title, isPortrait, mats.anisotropy);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(width, height), posterMat);
  poster.position.set(0, 0, 0.032);

  const standMeta = {
    standId: id,
    standTitle: title,
    standMaterial: posterMat,
    standImageUrl: posterMat.userData.textureUrl || null,
    standFallbackCanvas: posterMat.userData.fallbackCanvas || null
  };
  Object.assign(backing.userData, standMeta);
  Object.assign(poster.userData, standMeta);

  group.add(poster);

  return { group, poster, backing };
}

/**
 * Будує повну 3D-геометрію кабінету біології та екології №11.
 *
 * @param {THREE.Scene} scene
 * @param {number} maxAnisotropy
 * @returns {{
 *   seats: Array,
 *   stands: Array,
 *   chalkboardMesh: THREE.Mesh,
 *   projectionScreenMesh: THREE.Mesh,
 *   materials: object
 * }}
 */
export function buildRoom(scene, maxAnisotropy = 4) {
  const mats = createMaterials(maxAnisotropy);
  const roomW = 6.2; // X: -3.1 .. +3.1
  const roomL = 8.4; // Z: -4.2 .. +4.2
  const roomH = 2.9; // Y: 0 .. 2.9

  // --- 1. Підлога, плінтуси, стеля, стіни ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomL), mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomL), mats.ceiling);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = roomH;
  scene.add(ceiling);

  // Стіни
  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), mats.wall);
  frontWall.position.set(0, roomH / 2, -roomL / 2);
  frontWall.receiveShadow = true;
  scene.add(frontWall);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), mats.wall);
  backWall.position.set(0, roomH / 2, roomL / 2);
  backWall.rotation.y = Math.PI;
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(roomL, roomH), mats.wall);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(roomL, roomH), mats.wall);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  // Коричневі плінтуси
  const pbH = 0.08;
  const pbT = 0.025;
  const pbFront = new THREE.Mesh(new THREE.BoxGeometry(roomW, pbH, pbT), mats.baseboard);
  pbFront.position.set(0, pbH / 2, -roomL / 2 + pbT / 2);
  scene.add(pbFront);

  const pbBack = new THREE.Mesh(new THREE.BoxGeometry(roomW, pbH, pbT), mats.baseboard);
  pbBack.position.set(0, pbH / 2, roomL / 2 - pbT / 2);
  scene.add(pbBack);

  const pbLeft = new THREE.Mesh(new THREE.BoxGeometry(pbT, pbH, roomL), mats.baseboard);
  pbLeft.position.set(-roomW / 2 + pbT / 2, pbH / 2, 0);
  scene.add(pbLeft);

  const pbRight = new THREE.Mesh(new THREE.BoxGeometry(pbT, pbH, roomL), mats.baseboard);
  pbRight.position.set(roomW / 2 - pbT / 2, pbH / 2, 0);
  scene.add(pbRight);

  // Білий стельовий карниз (багет) по периметру
  const cmH = 0.04;
  const cmT = 0.025;
  const cmFront = new THREE.Mesh(new THREE.BoxGeometry(roomW, cmH, cmT), mats.doorWhite);
  cmFront.position.set(0, roomH - cmH / 2, -roomL / 2 + cmT / 2);
  scene.add(cmFront);

  const cmBack = new THREE.Mesh(new THREE.BoxGeometry(roomW, cmH, cmT), mats.doorWhite);
  cmBack.position.set(0, roomH - cmH / 2, roomL / 2 - cmT / 2);
  scene.add(cmBack);

  const cmLeft = new THREE.Mesh(new THREE.BoxGeometry(cmT, cmH, roomL), mats.doorWhite);
  cmLeft.position.set(-roomW / 2 + cmT / 2, roomH - cmH / 2, 0);
  scene.add(cmLeft);

  const cmRight = new THREE.Mesh(new THREE.BoxGeometry(cmT, cmH, roomL), mats.doorWhite);
  cmRight.position.set(roomW / 2 - cmT / 2, roomH - cmH / 2, 0);
  scene.add(cmRight);

  // Датчик / купольна камера на стелі (як на фото кабінету)
  const sensorBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.025, 12), mats.doorWhite);
  sensorBase.position.set(0.35, roomH - 0.012, -0.35);
  scene.add(sensorBase);
  const sensorDome = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 8), mats.monitorBody);
  sensorDome.position.set(0.35, roomH - 0.032, -0.35);
  scene.add(sensorDome);

  // Виступ стіни (передній лівий кут: 1.6 м × 0.35 м)
  const protW = 1.6;
  const protD = 0.35;
  const protrusion = new THREE.Mesh(new THREE.BoxGeometry(protW, roomH, protD), mats.wall);
  protrusion.position.set(-roomW / 2 + protW / 2, roomH / 2, -roomL / 2 + protD / 2);
  protrusion.receiveShadow = true;
  protrusion.castShadow = true;
  scene.add(protrusion);

  const pbProt = new THREE.Mesh(new THREE.BoxGeometry(protW + pbT, pbH, protD + pbT), mats.baseboard);
  pbProt.position.set(-roomW / 2 + protW / 2, pbH / 2, -roomL / 2 + protD / 2);
  scene.add(pbProt);

  // --- 2. Двері ---
  // Двері в лаборантську (фронтальна стіна праворуч від дошки)
  const labDoor = createDoor(mats, 0.85, 2.05);
  labDoor.position.set(2.45, 0, -4.18);
  scene.add(labDoor);

  // Вхідні двері (права стіна, після таблиці Менделєєва)
  const entryDoor = createDoor(mats, 0.92, 2.05);
  entryDoor.position.set(3.08, 0, -2.45);
  entryDoor.rotation.y = -Math.PI / 2;
  scene.add(entryDoor);

  // --- 3. Вікна, радіатори, 4 різні рослини на підвіконнях та вертикальні труби ---
  const roomDecorMeshes = [];

  const frontWindow = createWindowAssembly(mats, 1.8, 1.6);
  frontWindow.position.set(-3.09, 0, -2.45);
  frontWindow.rotation.y = Math.PI / 2;
  const frontLeftPlant = createWindowPlant('pelargonium', roomDecorMeshes);
  frontLeftPlant.position.set(-0.56, 0.868, 0.09);
  frontWindow.add(frontLeftPlant);
  const frontRightPlant = createWindowPlant('ficus', roomDecorMeshes);
  frontRightPlant.position.set(0.54, 0.868, 0.09);
  frontWindow.add(frontRightPlant);
  scene.add(frontWindow);

  const backWindow = createWindowAssembly(mats, 1.8, 1.6);
  backWindow.position.set(-3.09, 0, 2.45);
  backWindow.rotation.y = Math.PI / 2;
  const backLeftPlant = createWindowPlant('chlorophytum', roomDecorMeshes);
  backLeftPlant.position.set(-0.52, 0.868, 0.09);
  backWindow.add(backLeftPlant);
  const backRightPlant = createWindowPlant('orchid', roomDecorMeshes);
  backRightPlant.position.set(0.56, 0.868, 0.09);
  backWindow.add(backRightPlant);
  scene.add(backWindow);

  // Підлоговий фікус у задньому лівому кутку
  const cornerPlant = createWindowPlant('ficus', roomDecorMeshes);
  cornerPlant.scale.setScalar(1.65);
  cornerPlant.position.set(-2.76, 0, 3.74);
  scene.add(cornerPlant);

  // Вертикальна біла труба у задньому лівому кутку
  const pipeGeo = new THREE.CylinderGeometry(0.032, 0.032, roomH, 12);
  const backLeftPipe = new THREE.Mesh(pipeGeo, mats.enamelWhite);
  backLeftPipe.position.set(-3.04, roomH / 2, 4.14);
  scene.add(backLeftPipe);

  // Вертикальна біла труба на правій стіні (між хімічними стендами)
  const rightPipe = new THREE.Mesh(pipeGeo, mats.enamelWhite);
  rightPipe.position.set(3.05, roomH / 2, 1.65);
  scene.add(rightPipe);

  // --- 4. Зелена класна дошка (X = -1.25 .. +1.75) ---
  const boardW = 3.0;
  const boardH = 1.15;
  const boardX = 0.25;
  const boardY = 1.55;
  const boardZ = -4.16;

  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(boardW + 0.08, boardH + 0.08, 0.04),
    mats.aluminum
  );
  boardFrame.position.set(boardX, boardY, boardZ);
  scene.add(boardFrame);

  const chalkTray = new THREE.Mesh(
    new THREE.BoxGeometry(boardW + 0.08, 0.03, 0.09),
    mats.aluminum
  );
  chalkTray.position.set(boardX, boardY - boardH / 2 - 0.025, boardZ + 0.035);
  scene.add(chalkTray);

  // Крейда та губка на полиці дошки
  const chalkMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.95 });
  for (const cx of [0.85, 0.94]) {
    const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), chalkMat);
    chalk.rotation.z = Math.PI / 2;
    chalk.position.set(cx, boardY - boardH / 2 - 0.004, boardZ + 0.055);
    scene.add(chalk);
  }
  const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.045), mats.monitorBody);
  eraser.position.set(1.22, boardY - boardH / 2 + 0.002, boardZ + 0.052);
  scene.add(eraser);

  // Кольорові магніти у нижньому правому куті дошки (як у кабінеті №11)
  const magnetColors = [0xd9534f, 0xf0ad4e, 0x337ab7];
  magnetColors.forEach((col, idx) => {
    const magnet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.008, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    magnet.rotation.x = Math.PI / 2;
    magnet.position.set(1.52 + idx * 0.055, boardY - boardH / 2 + 0.14, boardZ + 0.026);
    scene.add(magnet);
  });

  const chalkboardMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.02,
    envMapIntensity: 0.35
  });
  const chalkboardMesh = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), chalkboardMat);
  chalkboardMesh.position.set(boardX, boardY, boardZ + 0.026);
  chalkboardMesh.receiveShadow = true;
  scene.add(chalkboardMesh);

  // --- 5. Проєкційний екран на тринозі (перекриває ліву половину дошки) ---
  const screenW = 1.8;
  const screenH = 1.35;
  const screenX = -0.65;
  const screenY = 1.62;
  const screenZ = -3.62;

  const screenGroup = new THREE.Group();
  screenGroup.position.set(screenX, 0, screenZ);
  addContactShadow(screenGroup, mats.contactShadow, 0, 0, 0.95, 0.95);

  // Стійка і тринога (ніжки дивляться вниз від хомута на стійці до підлоги)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 2.25, 10), mats.aluminum);
  pole.position.set(0, 1.25, -0.03);
  pole.castShadow = true;
  screenGroup.add(pole);

  const collarPos = new THREE.Vector3(0, 0.46, -0.03);
  const upVec = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const footPos = new THREE.Vector3(Math.sin(angle) * 0.42, 0.01, Math.cos(angle) * 0.42 - 0.03);
    const dir = footPos.clone().sub(collarPos);
    const legLen = dir.length();

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, legLen, 8), mats.aluminum);
    leg.position.copy(collarPos).addScaledVector(dir, 0.5);
    leg.quaternion.setFromUnitVectors(upVec, dir.normalize());
    leg.castShadow = true;
    screenGroup.add(leg);
  }

  // Чорна рамка + тубус екрана
  const screenCase = new THREE.Mesh(new THREE.BoxGeometry(screenW + 0.14, 0.06, 0.07), mats.screenBorder);
  screenCase.position.set(0, screenY + screenH / 2 + 0.05, 0);
  screenCase.castShadow = true;
  screenGroup.add(screenCase);

  const screenBacking = new THREE.Mesh(
    new THREE.BoxGeometry(screenW + 0.08, screenH + 0.08, 0.018),
    mats.screenBorder
  );
  screenBacking.position.set(0, screenY, 0);
  screenBacking.castShadow = true;
  screenGroup.add(screenBacking);

  const projectionScreenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    bumpMap: mats.screenFabricBump,
    bumpScale: 0.002,
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.3
  });
  const projectionScreenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW, screenH),
    projectionScreenMat
  );
  projectionScreenMesh.position.set(0, screenY, 0.015);
  screenGroup.add(projectionScreenMesh);

  scene.add(screenGroup);

  // --- 6. Стельові LED-світильники (передня та задня зони) та проєктор ---
  const frontLedMat = mats.ledDiffuser.clone();
  const backLedMat = mats.ledDiffuser.clone();

  for (const lx of [-1.55, 1.55]) {
    for (const lz of [-2.2, 0.0, 2.2]) {
      const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.25), mats.doorWhite);
      fixture.position.set(lx, roomH - 0.02, lz);
      scene.add(fixture);

      const isFront = lz < 0;
      const diffuser = new THREE.Mesh(
        new THREE.PlaneGeometry(0.15, 1.20),
        isFront ? frontLedMat : backLedMat
      );
      diffuser.rotation.x = Math.PI / 2;
      diffuser.position.set(lx, roomH - 0.043, lz);
      scene.add(diffuser);
    }
  }

  // Двоклавішний вимикач світла праворуч від вхідних дверей (X = +3.1, Z = -1.82)
  const switchGroup = new THREE.Group();
  switchGroup.position.set(3.092, 1.18, -1.82);
  switchGroup.rotation.y = -Math.PI / 2;

  const switchFrame = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.105, 0.012), mats.deskEdge);
  switchGroup.add(switchFrame);

  const switchRecess = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.08, 0.014), mats.chairMetal);
  switchGroup.add(switchRecess);

  const switchKeyMat = new THREE.MeshStandardMaterial({
    color: 0xd8dde2,
    roughness: 0.72,
    metalness: 0.05,
    envMapIntensity: 0.35
  });

  const keyGeo = new THREE.BoxGeometry(0.044, 0.068, 0.014);
  const frontSwitchKey = new THREE.Mesh(keyGeo, switchKeyMat);
  frontSwitchKey.position.set(-0.025, 0, 0.008);
  frontSwitchKey.rotation.x = -0.16;
  frontSwitchKey.userData.lightZone = 'front';
  switchGroup.add(frontSwitchKey);

  const backSwitchKey = new THREE.Mesh(keyGeo, switchKeyMat);
  backSwitchKey.position.set(0.025, 0, 0.008);
  backSwitchKey.rotation.x = -0.16;
  backSwitchKey.userData.lightZone = 'back';
  switchGroup.add(backSwitchKey);

  scene.add(switchGroup);
  const switchMeshes = [frontSwitchKey, backSwitchKey];

  // Стельовий проєктор (спрямований на екран на тринозі)
  const projGroup = new THREE.Group();
  projGroup.position.set(screenX, 2.58, -1.25);

  const projMount = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), mats.aluminum);
  projMount.position.set(0, 0.17, 0);
  projGroup.add(projMount);

  const projBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.26), mats.projectorBody);
  projBody.castShadow = true;
  projGroup.add(projBody);

  const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12), mats.projectorLens);
  projLens.rotation.x = Math.PI / 2;
  projLens.position.set(0, -0.01, -0.14);
  projGroup.add(projLens);

  // Дуже легкий напівпрозорий конус світла від об'єктива проєктора точно до центру екрана
  const lensLocal = new THREE.Vector3(0, -0.01, -0.14);
  const screenLocal = new THREE.Vector3(0, screenY - 2.58, (screenZ + 0.015) - (-1.25));
  const beamDir = screenLocal.clone().sub(lensLocal);
  const beamLen = beamDir.length();

  const beamGeo = new THREE.ConeGeometry(0.78, beamLen, 16, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xeef6ff,
    transparent: true,
    opacity: 0.045,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.copy(lensLocal).addScaledVector(beamDir, 0.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), beamDir.normalize());
  projGroup.add(beam);

  scene.add(projGroup);

  // --- 7. Меблі: стіл учителя, 15 учнівських парт (30 місць) та колізії для ходьби ---
  const seats = [];
  const chairMeshes = [];
  const colliders = [
    // Виступ фронтальної стіни + тринога екрана
    { minX: -3.10, maxX: -1.45, minZ: -4.20, maxZ: -3.80 },
    { minX: -1.20, maxX: -0.10, minZ: -3.95, maxZ: -3.28 },
    // Стіл та стілець вчителя
    { minX: -2.86, maxX: -1.44, minZ: -2.54, maxZ: -1.76 },
    { minX: -2.50, maxX: -1.96, minZ: -2.96, maxZ: -2.44 }
  ];
  const teacherArea = createTeacherArea(mats, seats, chairMeshes, roomDecorMeshes);
  scene.add(teacherArea.group);

  const rowZs = [-1.55, -0.45, 0.65, 1.75, 2.85];
  rowZs.forEach((rz, rIdx) => {
    const rowNum = rIdx + 1;
    const deskPositions = [
      { x: -2.15, colStart: 1, id: `desk-r${rowNum}-1` },
      { x: 0.68, colStart: 3, id: `desk-r${rowNum}-2` },
      { x: 1.85, colStart: 5, id: `desk-r${rowNum}-3` }
    ];
    for (const dp of deskPositions) {
      scene.add(createStudentDeskUnit(mats, dp.x, rz, rowNum, dp.colStart, dp.id, seats, chairMeshes));
      colliders.push({
        minX: dp.x - 0.60,
        maxX: dp.x + 0.60,
        minZ: rz - 0.27,
        maxZ: rz + 0.66
      });
    }
  });

  // --- 8. Стенди-заглушки (15 рамок + 1 малий плакат = 16 елементів) ---
  const standDefs = [
    // Фронтальна стіна (на виступі, Z = -3.85)
    { id: 'bio-safety', title: 'Техніка безпеки в кабінеті біології', x: -2.00, y: 1.90, z: -3.85, ry: 0, width: 0.86, height: 0.64 },
    { id: 'front-leaflet', title: 'Куточок з охорони праці, БЖД та ЦЗ', x: -2.76, y: 1.92, z: -3.85, ry: 0, width: 0.46, height: 0.34, isPortrait: false },

    // Права стіна (X = +3.1, від переднього кута до заднього)
    { id: 'chem-periodic', title: 'Періодична система хімічних елементів', x: 3.1, y: 1.92, z: -3.55, ry: -Math.PI / 2, width: 0.95, height: 0.65 },
    { id: 'chem-molar', title: 'Відносні молекулярні і молярні маси сполук', x: 3.1, y: 1.92, z: -1.25, ry: -Math.PI / 2, width: 0.92, height: 0.66 },
    { id: 'chem-solubility', title: 'Розчинність кислот, основ та солей у воді', x: 3.1, y: 1.92, z: -0.10, ry: -Math.PI / 2, width: 0.92, height: 0.66 },
    { id: 'chem-reactions', title: 'Якісні реакції на аніони та катіони', x: 3.1, y: 1.90, z: 0.95, ry: -Math.PI / 2, width: 0.56, height: 0.80, isPortrait: true },
    { id: 'chem-quantities', title: 'Кількісні величини в хімії', x: 3.1, y: 1.90, z: 2.35, ry: -Math.PI / 2, width: 0.56, height: 0.80, isPortrait: true },
    { id: 'chem-safety', title: 'Правила техніки безпеки в кабінеті хімії', x: 3.1, y: 1.90, z: 3.35, ry: -Math.PI / 2, width: 0.56, height: 0.80, isPortrait: true },

    // Задня стіна (Z = +4.2, зліва направо дивлячись від дошки: від +X до -X)
    { id: 'bio-kingdoms', title: 'Царства живої природи', x: 2.20, y: 1.92, z: 4.2, ry: Math.PI, width: 0.88, height: 0.64 },
    { id: 'bio-mitosis', title: 'Утворення клітин. Мітоз. Мейоз', x: 1.10, y: 1.92, z: 4.2, ry: Math.PI, width: 0.88, height: 0.64 },
    { id: 'bio-bacteria', title: 'Основні форми бактерій', x: 0.0, y: 1.92, z: 4.2, ry: Math.PI, width: 0.88, height: 0.64 },
    { id: 'bio-genetics', title: 'Генетика. Закони Г. Менделя', x: -1.10, y: 1.92, z: 4.2, ry: Math.PI, width: 0.88, height: 0.64 },
    { id: 'bio-evolution', title: 'Еволюція органічного світу', x: -2.20, y: 1.92, z: 4.2, ry: Math.PI, width: 0.88, height: 0.64 },

    // Ліва стіна (X = -3.1, між вікнами від заднього до переднього)
    { id: 'bio-animal-cell', title: 'Будова тваринної клітини', x: -3.1, y: 1.90, z: 0.98, ry: Math.PI / 2, width: 0.76, height: 0.64 },
    { id: 'bio-carbon-cycle', title: 'Колообіг карбону у природі', x: -3.1, y: 1.92, z: 0.0, ry: Math.PI / 2, width: 0.96, height: 0.64 },
    { id: 'bio-plant-cell', title: 'Будова рослинної клітини', x: -3.1, y: 1.90, z: -0.98, ry: Math.PI / 2, width: 0.76, height: 0.64 }
  ];

  const standMeshes = [];
  let safetyStandGroup = null;
  const stands = standDefs.map((def) => {
    const { group, poster, backing } = createStand(mats, def);
    group.position.set(def.x, def.y, def.z);
    group.rotation.y = def.ry;
    scene.add(group);
    standMeshes.push(poster, backing);
    if (def.id === 'bio-safety') {
      safetyStandGroup = group;
    }
    return { id: def.id, title: def.title, mesh: poster, group };
  });

  // --- 9. Освітлення сцени ---
  const hemiLight = new THREE.HemisphereLight(0xf4f8ff, 0x6b5039, 0.42);
  scene.add(hemiLight);

  // Основне світло (зі стелі при ввімкнених лампах або від лівих вікон при вимкнених)
  const mainLight = new THREE.DirectionalLight(0xfff6ea, 1.15);
  mainLight.position.set(1.8, 2.75, 1.5);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.set(1024, 1024);
  mainLight.shadow.camera.near = 0.5;
  mainLight.shadow.camera.far = 12;
  mainLight.shadow.camera.left = -4.5;
  mainLight.shadow.camera.right = 4.5;
  mainLight.shadow.camera.top = 4.5;
  mainLight.shadow.camera.bottom = -4.5;
  mainLight.shadow.bias = -0.0005;
  mainLight.shadow.normalBias = 0.02;
  scene.add(mainLight);

  // Світло передньої та задньої зон стелі (для двоклавішного вимикача)
  const frontZoneLight = new THREE.PointLight(0xfff9f0, 0.85, 7.5, 1.4);
  frontZoneLight.position.set(0, 2.65, -2.2);
  scene.add(frontZoneLight);

  const backZoneLight = new THREE.PointLight(0xfff9f0, 0.95, 8.5, 1.4);
  backZoneLight.position.set(0, 2.65, 1.1);
  scene.add(backZoneLight);

  // Природне денне світло з двох лівих вікон (X = -3.1, Z = -2.45 та +2.45)
  const windowFrontLight = new THREE.PointLight(0xdceeff, 0.55, 8.5, 1.25);
  windowFrontLight.position.set(-2.72, 1.82, -2.45);
  scene.add(windowFrontLight);

  const windowBackLight = new THREE.PointLight(0xdceeff, 0.55, 8.5, 1.25);
  windowBackLight.position.set(-2.72, 1.82, 2.45);
  scene.add(windowBackLight);

  const windowFillLight = new THREE.DirectionalLight(0xdbeeff, 0.35);
  windowFillLight.position.set(-4.5, 2.2, 0);
  scene.add(windowFillLight);

  const lightState = { front: true, back: true };

  function applyLighting() {
    const fOn = lightState.front;
    const bOn = lightState.back;

    frontLedMat.emissiveIntensity = fOn ? 1.15 : 0.0;
    frontLedMat.color.setHex(fOn ? 0xffffff : 0xc2c8ce);

    backLedMat.emissiveIntensity = bOn ? 1.15 : 0.0;
    backLedMat.color.setHex(bOn ? 0xffffff : 0xc2c8ce);

    frontSwitchKey.rotation.x = fOn ? -0.16 : 0.16;
    backSwitchKey.rotation.x = bOn ? -0.16 : 0.16;

    frontZoneLight.intensity = fOn ? 0.85 : 0.0;
    backZoneLight.intensity = bOn ? 0.95 : 0.0;

    if (!fOn && !bOn) {
      // Лише природне денне світло з лівих вікон (м'який градієнт від вікон углиб класу)
      mainLight.color.setHex(0xdceeff);
      mainLight.position.set(-3.4, 2.35, 0.15);
      mainLight.intensity = 0.95;
      hemiLight.color.setHex(0xd8ecff);
      hemiLight.intensity = 0.30;
      windowFrontLight.intensity = 1.9;
      windowBackLight.intensity = 1.9;
      windowFillLight.intensity = 0.32;
      mats.blinds.emissiveIntensity = 0.52;
      mats.windowGlass.emissiveIntensity = 0.90;
    } else if (fOn && bOn) {
      mainLight.color.setHex(0xfff6ea);
      mainLight.position.set(1.8, 2.75, 1.5);
      mainLight.intensity = 1.15;
      hemiLight.color.setHex(0xf4f8ff);
      hemiLight.intensity = 0.42;
      windowFrontLight.intensity = 0.55;
      windowBackLight.intensity = 0.55;
      windowFillLight.intensity = 0.35;
      mats.blinds.emissiveIntensity = 0.36;
      mats.windowGlass.emissiveIntensity = 0.72;
    } else {
      mainLight.color.setHex(0xf2f6ff);
      mainLight.position.set(-1.5, 2.6, fOn ? -1.4 : 1.4);
      mainLight.intensity = 0.78;
      hemiLight.color.setHex(0xe6f1ff);
      hemiLight.intensity = 0.35;
      windowFrontLight.intensity = 1.3;
      windowBackLight.intensity = 1.3;
      windowFillLight.intensity = 0.34;
      mats.blinds.emissiveIntensity = 0.44;
      mats.windowGlass.emissiveIntensity = 0.80;
    }
  }

  function toggleLightZone(zone) {
    if (zone !== 'front' && zone !== 'back') return null;
    lightState[zone] = !lightState[zone];
    applyLighting();
    return { ...lightState };
  }

  function setLightZones(nextState) {
    if (!nextState || typeof nextState !== 'object') return { ...lightState };
    if (typeof nextState.front === 'boolean') lightState.front = nextState.front;
    if (typeof nextState.back === 'boolean') lightState.back = nextState.back;
    applyLighting();
    return { ...lightState };
  }

  // Маркер цілі ходьби викладача на підлозі
  const walkMarkerMat = new THREE.MeshBasicMaterial({
    color: 0x34f5c5,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const walkMarkerMesh = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.21, 24), walkMarkerMat);
  walkMarkerMesh.rotation.x = -Math.PI / 2;
  walkMarkerMesh.position.set(0, 0.014, 0);
  walkMarkerMesh.visible = false;
  scene.add(walkMarkerMesh);

  const biologyDecor = buildBiologyDecor(scene, mats, colliders, {
    wallShelfTarget: {
      targetStand: safetyStandGroup,
      wallObject: protrusion
    }
  });

  return {
    seats,
    chairMeshes,
    standMeshes,
    switchMeshes,
    journalMeshes: teacherArea.journalMeshes,
    decorMeshes: [...roomDecorMeshes, ...biologyDecor.decorMeshes],
    bookMeshes: biologyDecor.bookMeshes || [],
    wallShelf: biologyDecor.wallShelf,
    updateDecor: biologyDecor.update,
    floorMesh: floor,
    walkMarkerMesh,
    colliders,
    teacherStandSpot: {
      x: -1.12,
      y: 0,
      z: -2.15,
      lookAt: { x: 0.4, y: 1.4, z: 0.6 }
    },
    toggleLightZone,
    setLightZones,
    lightState,
    stands,
    chalkboardMesh,
    projectionScreenMesh,
    teacherMonitorScreenMesh: teacherArea.teacherMonitorScreenMesh,
    materials: mats
  };
}
