import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRoom } from './room.js?v=42';
import { initControls } from './controls.js?v=42';
import { initBoard } from './board.js?v=42';
import { initJournal } from './journal.js?v=42';
import { initAvatars, initAvatarEditor } from './avatars.js?v=42';
import { initNetwork } from './network.js?v=42';
import { initProjector } from './projector.js?v=42';
import {
  formatDateTimeUk,
  getSessionById,
  setSessionMode,
  setSessionStatus,
  subscribeSync,
  updateSession
} from './sessions.js?v=42';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbe7e4);

const camera = new THREE.PerspectiveCamera(
  62,
  window.innerWidth / window.innerHeight,
  0.15,
  60
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Image-Based Lighting (IBL) через вбудований RoomEnvironment
try {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
  roomEnv.dispose();
  pmremGenerator.dispose();
} catch (err) {
  console.warn('IBL initialization skipped:', err);
}

const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

const urlParams = new URLSearchParams(window.location.search);
const requestedSessionId = urlParams.get('session');
const requestedMode = urlParams.get('mode');
const requestedRole = urlParams.get('role');

let activeSession = requestedSessionId ? getSessionById(requestedSessionId) : null;
const sessionNotFoundNotice = Boolean(requestedSessionId && !activeSession);
const isStandaloneBreakMode = requestedMode === 'break' && !activeSession;

// Ініціалізація модулів проєкту
let roomData = {};
let boardState = null;
let controlsState = null;
let avatarsState = null;
let networkState = null;
let journalState = null;
let projectorState = null;

const SESSION_MODES = {
  lesson: { label: '📚 Урок' },
  break: { label: '☕ Перерва' }
};

let userProfile = null;
let userSeat = null;
let lastStudentSeat = null;
let sessionMode = requestedMode === 'break'
  ? 'break'
  : activeSession?.mode === 'break'
    ? 'break'
    : 'lesson'; // 'lesson' | 'break'
let gateBypassed = false;
let lastBlockedMoveToastAt = 0;
let userHandRaised = false;
let demoEnabled = false;
let speakingUid = null;
const occupiedSeats = new Map(); // seatId -> uid
const demoStudents = []; // { profile, seatId, handRaised }

const DEMO_STUDENT_PRESETS = [
  {
    seatId: 'seat-r1-c2',
    handRaised: false,
    profile: {
      uid: 'demo-student-1',
      displayName: 'Коваленко Анна',
      accountName: 'Коваленко Анна',
      role: 'student',
      gender: 'female',
      ageGroup: 'teen',
      outfitStyle: 'cozy_sweater',
      bottomStyle: 'pleated_skirt',
      shoeStyle: 'flats',
      skinColor: '#f5cba7',
      topColor: '#b85364',
      pantsColor: '#2f3e4e',
      hairStyle: 'long_wavy',
      hairColor: '#3b261d',
      eyeColor: '#2f7d4e',
      glasses: 'classic',
      hat: 'none',
      extraAccessory: 'stud_earrings'
    }
  },
  {
    seatId: 'seat-r2-c4',
    handRaised: true,
    profile: {
      uid: 'demo-student-2',
      displayName: 'Мельник Максим',
      accountName: 'Мельник Максим',
      role: 'student',
      gender: 'male',
      ageGroup: 'teen',
      outfitStyle: 'hoodie',
      bottomStyle: 'joggers',
      shoeStyle: 'sneakers',
      skinColor: '#e5b288',
      topColor: '#2e7d57',
      pantsColor: '#22262c',
      hairStyle: 'short_fade',
      hairColor: '#1c1917',
      facialHair: 'none',
      glasses: 'none',
      hat: 'none',
      extraAccessory: 'watch'
    }
  },
  {
    seatId: 'seat-r2-c5',
    handRaised: false,
    profile: {
      uid: 'demo-student-3',
      displayName: 'Шевченко Софія',
      accountName: 'Шевченко Софія',
      role: 'student',
      gender: 'female',
      ageGroup: 'youth',
      outfitStyle: 'blouse',
      bottomStyle: 'jeans',
      shoeStyle: 'sneakers',
      skinColor: '#fde2c8',
      topColor: '#4f5d95',
      pantsColor: '#3d4854',
      hairStyle: 'bun',
      hairColor: '#8b5e3c',
      glasses: 'none',
      hat: 'none',
      extraAccessory: 'headphones_ear'
    }
  },
  {
    seatId: 'seat-r3-c1',
    handRaised: true,
    profile: {
      uid: 'demo-student-4',
      displayName: 'Бондаренко Ілля',
      accountName: 'Бондаренко Ілля',
      role: 'student',
      gender: 'male',
      ageGroup: 'teen',
      outfitStyle: 'shirt_tie',
      bottomStyle: 'trousers',
      shoeStyle: 'dress_shoes',
      skinColor: '#e5b288',
      topColor: '#d8dee2',
      pantsColor: '#1f3050',
      hairStyle: 'side_part',
      hairColor: '#633c24',
      facialHair: 'stubble',
      glasses: 'none',
      hat: 'cap',
      extraAccessory: 'none'
    }
  },
  {
    seatId: 'seat-r3-c6',
    handRaised: false,
    profile: {
      uid: 'demo-student-5',
      displayName: 'Ткаченко Діана',
      accountName: 'Ткаченко Діана',
      role: 'student',
      gender: 'female',
      ageGroup: 'teen',
      outfitStyle: 'blazer',
      bottomStyle: 'a_line_skirt',
      shoeStyle: 'loafers',
      skinColor: '#f5cba7',
      topColor: '#6e588a',
      pantsColor: '#22262c',
      hairStyle: 'bob',
      hairColor: '#1c1917',
      glasses: 'none',
      hat: 'headband',
      extraAccessory: 'necklace'
    }
  },
  {
    seatId: 'seat-r4-c3',
    handRaised: false,
    profile: {
      uid: 'demo-student-6',
      displayName: 'Кравчук Артем',
      accountName: 'Кравчук Артем',
      role: 'student',
      gender: 'male',
      ageGroup: 'youth',
      outfitStyle: 'tshirt',
      bottomStyle: 'jeans',
      shoeStyle: 'canvas',
      skinColor: '#c88c5c',
      topColor: '#3a6b8c',
      pantsColor: '#2f3e4e',
      hairStyle: 'curly_short',
      hairColor: '#3b261d',
      facialHair: 'short_beard',
      glasses: 'rect',
      hat: 'none',
      extraAccessory: 'none'
    }
  }
];

const btnSessionMode = document.getElementById('btn-session-mode');
const btnClassroomLink = document.getElementById('btn-classroom-link');
const btnProjector = document.getElementById('btn-projector');
const btnTeacherConsole = document.getElementById('btn-teacher-console');
const btnAvatarEditor = document.getElementById('btn-avatar-editor');
const btnDemoStudents = document.getElementById('btn-demo-students');
const btnHelp = document.getElementById('btn-help');
const helpModal = document.getElementById('help-modal');
const helpModalClose = document.getElementById('help-modal-close');
const btnDeskPreset = document.getElementById('btn-desk-preset');
const btnMySeat = document.getElementById('btn-my-seat');
const btnRaiseHand = document.getElementById('btn-raise-hand');
const btnCameraMenu = document.getElementById('btn-camera-menu');
const cameraPopover = document.getElementById('camera-popover');
const hudReactions = document.getElementById('hud-reactions');
const btnCameraView = document.getElementById('btn-camera-view');
const btnTeacherWalk = document.getElementById('btn-teacher-walk');
const chkShowNames = document.getElementById('chk-show-names');
const speakingBadge = document.getElementById('speaking-badge');
const speakingNameEl = document.getElementById('speaking-name');
const speakingMuteBtn = document.getElementById('speaking-mute-btn');
const raisedHandsPanel = document.getElementById('raised-hands-panel');
const raisedHandsList = document.getElementById('raised-hands-list');

const journalTeacherActions = document.getElementById('journal-teacher-actions');
const journalModeToggle = document.getElementById('journal-mode-toggle');
const journalOpenProjector = document.getElementById('journal-open-projector');
const journalClassroomLink = document.getElementById('journal-classroom-link');
const journalEndLessonBtn = document.getElementById('journal-end-lesson');

const sessionGateModal = document.getElementById('session-gate-modal');
const sessionGateTitle = document.getElementById('session-gate-title');
const sessionGateGroup = document.getElementById('session-gate-group');
const sessionGateTime = document.getElementById('session-gate-time');
const sessionGateTopic = document.getElementById('session-gate-topic');
const sessionGateDesc = document.getElementById('session-gate-desc');
const sessionGateClassroom = document.getElementById('session-gate-classroom');
const sessionGatePreviewBtn = document.getElementById('session-gate-preview-btn');

function toggleSpeakForStudent(uid) {
  if (userProfile?.role !== 'teacher') return;
  if (!uid || uid === userProfile.uid) return;
  const target = avatarsState?.getAvatar(uid);
  if (!target) return;

  if (speakingUid === uid) {
    target.setSpeaking(false);
    speakingUid = null;
  } else {
    if (speakingUid) {
      avatarsState?.getAvatar(speakingUid)?.setSpeaking(false);
    }
    target.setSpeaking(true);
    speakingUid = uid;
  }
  syncBoardAndMonitor();
}

function syncBoardAndMonitor() {
  const raisedHands = [];
  const raisedHandEntries = [];
  if (userProfile && userHandRaised && userProfile.role !== 'teacher') {
    raisedHands.push(userProfile.displayName);
    raisedHandEntries.push({ uid: userProfile.uid, name: userProfile.displayName });
  }
  if (demoEnabled) {
    for (const demo of demoStudents) {
      if (demo.handRaised) {
        raisedHands.push(demo.profile.displayName);
        raisedHandEntries.push({
          uid: demo.profile.uid,
          name: demo.profile.displayName
        });
      }
    }
  }

  const speakingAvatar = speakingUid ? avatarsState?.getAvatar(speakingUid) : null;
  const speakingName = speakingAvatar?.profile?.displayName || null;
  const jState = journalState?.getState?.();

  const boardLinks = (activeSession?.resources || []).filter((r) => r.onBoard);

  boardState?.updateChalkboard({
    date: jState?.date,
    topic: jState?.topic,
    notes: jState?.notes,
    raisedHandsCount: raisedHands.length,
    classroomUrl: activeSession?.classroomUrl || '',
    boardLinks
  });
  boardState?.updateTeacherMonitor({
    visits: journalState?.getVisitsCount?.() || 0,
    raisedHands,
    speakingName
  });

  if (speakingBadge && speakingNameEl) {
    if (speakingName) {
      speakingNameEl.textContent = speakingName;
      speakingBadge.hidden = false;
    } else {
      speakingNameEl.textContent = '';
      speakingBadge.hidden = true;
    }
  }

  // Панель піднятих рук у HUD для швидкого виклику учня вчителем (особливо на смартфоні)
  if (raisedHandsPanel && raisedHandsList) {
    const showPanel = userProfile?.role === 'teacher' && raisedHandEntries.length > 0;
    raisedHandsPanel.hidden = !showPanel;
    if (showPanel) {
      raisedHandsList.innerHTML = '';
      for (const entry of raisedHandEntries) {
        const row = document.createElement('div');
        row.className = 'raised-hand-item';

        const nameSpan = document.createElement('span');
        nameSpan.textContent = `✋ ${entry.name}`;

        const btn = document.createElement('button');
        btn.type = 'button';
        const isSpeaking = speakingUid === entry.uid;
        btn.className = `raised-hand-call${isSpeaking ? ' is-speaking' : ''}`;
        btn.textContent = isSpeaking ? 'В ефірі' : 'Слово';
        btn.addEventListener('click', () => toggleSpeakForStudent(entry.uid));

        row.append(nameSpan, btn);
        raisedHandsList.appendChild(row);
      }
    }
  }
}

function closeCameraPopover() {
  if (cameraPopover) cameraPopover.hidden = true;
  if (btnCameraMenu) btnCameraMenu.setAttribute('aria-expanded', 'false');
}

function syncClassroomLinks() {
  const url = activeSession?.classroomUrl || '';
  if (btnClassroomLink) {
    btnClassroomLink.hidden = !url;
    if (url) btnClassroomLink.href = url;
  }
  if (journalClassroomLink) {
    journalClassroomLink.hidden = !url;
    if (url) journalClassroomLink.href = url;
  }
}

function updateSessionGate() {
  if (!sessionGateModal) return;
  const isTeacher = userProfile?.role === 'teacher' || (!userProfile && requestedRole === 'teacher');
  if (!activeSession || isTeacher || gateBypassed || activeSession.status === 'active') {
    sessionGateModal.hidden = true;
    return;
  }

  const isEnded = activeSession.status === 'ended';
  if (sessionGateTitle) {
    sessionGateTitle.textContent = isEnded ? 'Урок завершено' : 'Очікування початку уроку';
  }
  if (sessionGateGroup) {
    sessionGateGroup.textContent = `Група: ${activeSession.group}`;
  }
  if (sessionGateTime) {
    sessionGateTime.textContent = `Час: ${formatDateTimeUk(activeSession.scheduledAt)}`;
  }
  if (sessionGateTopic) {
    sessionGateTopic.textContent = activeSession.topic;
  }
  if (sessionGateDesc) {
    sessionGateDesc.textContent = isEnded
      ? 'Викладач завершив це заняття. За потреби перегляньте завдання в Google Classroom або огляньте кабінет.'
      : 'Викладач ще не розпочав урок. Щойно урок стане активним, кабінет відкриється автоматично.';
  }
  if (sessionGateClassroom) {
    sessionGateClassroom.hidden = !activeSession.classroomUrl;
    if (activeSession.classroomUrl) sessionGateClassroom.href = activeSession.classroomUrl;
  }
  sessionGateModal.hidden = false;
}

function updateHudControls() {
  const hasAvatar = Boolean(userProfile);
  const isTeacher = userProfile?.role === 'teacher';
  const isBreak = sessionMode === 'break';
  const canWalk = isTeacher || (isBreak && userProfile?.role === 'student');
  const isWalking = Boolean(controlsState?.isWalkingMode?.());
  const showMySeat = Boolean(userSeat && !isTeacher);

  if (btnSessionMode) {
    btnSessionMode.textContent = SESSION_MODES[sessionMode].label;
    btnSessionMode.classList.toggle('is-active', isBreak);
  }

  if (btnProjector) {
    btnProjector.hidden = !isTeacher;
  }

  if (btnTeacherConsole) {
    btnTeacherConsole.hidden = !isTeacher;
  }

  if (journalTeacherActions) {
    journalTeacherActions.hidden = !isTeacher;
  }
  if (journalModeToggle) {
    journalModeToggle.textContent = isBreak ? '📚 Повернутися до уроку' : '☕ Оголосити перерву';
    journalModeToggle.classList.toggle('is-active', isBreak);
  }
  if (journalEndLessonBtn) {
    journalEndLessonBtn.hidden = !activeSession || activeSession.status === 'ended';
  }

  syncClassroomLinks();

  if (btnMySeat) {
    btnMySeat.hidden = !showMySeat;
  }

  if (btnDeskPreset) {
    btnDeskPreset.hidden = showMySeat;
  }

  if (btnRaiseHand) {
    btnRaiseHand.hidden = !hasAvatar || isTeacher;
    btnRaiseHand.classList.toggle('is-active', userHandRaised);
    btnRaiseHand.setAttribute('aria-pressed', String(userHandRaised));
    btnRaiseHand.textContent = userHandRaised ? '👇 Опустити' : '✋ Рука';
  }

  if (hudReactions) {
    hudReactions.hidden = !hasAvatar;
  }

  if (btnCameraView) {
    btnCameraView.hidden = !hasAvatar;
    const mode = controlsState?.getViewMode?.() || 'first';
    btnCameraView.textContent = mode === 'first' ? '👁️ Від 1-ї особи' : '🎥 Від 3-ї особи';
    btnCameraView.classList.toggle('is-active', mode === 'third');
  }

  if (btnTeacherWalk) {
    btnTeacherWalk.hidden = !canWalk;
    btnTeacherWalk.classList.toggle('is-active', isWalking);
    btnTeacherWalk.textContent = isWalking
      ? (isTeacher ? '🪑 Сісти за стіл' : '🪑 Сісти за парту')
      : '🚶 Ходити по кабінету';
  }
}

function applyUserSeat(seat) {
  if (userSeat && userProfile && occupiedSeats.get(userSeat.id) === userProfile.uid) {
    occupiedSeats.delete(userSeat.id);
  }
  userSeat = seat || null;
  if (userSeat && userProfile) {
    occupiedSeats.set(userSeat.id, userProfile.uid);
  }

  if (userProfile) {
    const avatar = avatarsState?.getAvatar(userProfile.uid);
    if (avatar) {
      avatar.setSeated(Boolean(userSeat), userSeat);
      const viewMode = controlsState?.getViewMode?.() || 'first';
      avatar.setVisible(viewMode !== 'first');
    }
  }
}

function clearSpeaking() {
  if (speakingUid) {
    avatarsState?.getAvatar(speakingUid)?.setSpeaking(false);
    speakingUid = null;
  }
  syncBoardAndMonitor();
}

function toggleDemoStudents() {
  demoEnabled = !demoEnabled;
  btnDemoStudents?.classList.toggle('is-active', demoEnabled);
  btnDemoStudents?.setAttribute('aria-pressed', String(demoEnabled));

  if (demoEnabled) {
    const allStudentSeats = (roomData.seats || []).filter((s) => s.role === 'student');
    for (const preset of DEMO_STUDENT_PRESETS) {
      let seat = allStudentSeats.find((s) => s.id === preset.seatId && !occupiedSeats.has(s.id));
      if (!seat) {
        seat = allStudentSeats.find((s) => !occupiedSeats.has(s.id));
      }
      if (!seat) continue;

      occupiedSeats.set(seat.id, preset.profile.uid);
      const avatar = avatarsState.spawnAvatar(preset.profile);
      avatar.setSeated(true, seat);
      avatar.setHandRaised(preset.handRaised);
      demoStudents.push({
        profile: preset.profile,
        seatId: seat.id,
        handRaised: preset.handRaised
      });
    }
  } else {
    if (speakingUid && demoStudents.some((d) => d.profile.uid === speakingUid)) {
      speakingUid = null;
    }
    for (const demo of demoStudents) {
      avatarsState.removeAvatar(demo.profile.uid);
      if (occupiedSeats.get(demo.seatId) === demo.profile.uid) {
        occupiedSeats.delete(demo.seatId);
      }
    }
    demoStudents.length = 0;
  }

  syncBoardAndMonitor();
}

function toggleHandRaise() {
  if (!userProfile || userProfile.role === 'teacher') return;
  userHandRaised = !userHandRaised;
  avatarsState?.getAvatar(userProfile.uid)?.setHandRaised(userHandRaised);
  updateHudControls();
  syncBoardAndMonitor();
}

try {
  roomData = buildRoom(scene, maxAnisotropy);
  boardState = initBoard(
    {
      chalkboardMesh: roomData.chalkboardMesh,
      projectionScreenMesh: roomData.projectionScreenMesh,
      teacherMonitorScreenMesh: roomData.teacherMonitorScreenMesh
    },
    maxAnisotropy
  );
  journalState = initJournal({
    boardState,
    onBoardSync: () => syncBoardAndMonitor(),
    onSessionFieldsChange: ({ sessionId, group, topic, boardNotes }) => {
      if (!sessionId) return;
      const updated = updateSession(sessionId, { group, topic, boardNotes });
      if (updated) activeSession = updated;
    }
  });

  const boardLinksModal = document.getElementById('board-links-modal');
  const boardLinksClose = document.getElementById('board-links-close');
  const boardLinksList = document.getElementById('board-links-list');

  function openResourceFromBoardOrModal(res) {
    if (!res) return;
    if (res.type === 'test') {
      projectorState?.openLocalResource(res);
      return;
    }
    const isTeacher = userProfile?.role === 'teacher' || (!userProfile && requestedRole === 'teacher');
    if (isTeacher) {
      projectorState?.showSessionResource(res);
      controlsState?.showToast?.(`Показано на екрані класу: ${res.title}`);
    } else {
      projectorState?.openLocalResource(res);
    }
  }

  function openBoardLinksModal() {
    if (!boardLinksModal || !boardLinksList) return;
    const links = (activeSession?.resources || []).filter((r) => r.onBoard);
    boardLinksList.innerHTML = '';

    if (activeSession?.classroomUrl) {
      const crRow = document.createElement('div');
      crRow.className = 'projector-res-row';
      const crInfo = document.createElement('div');
      crInfo.className = 'projector-res-info';
      const crTitle = document.createElement('div');
      crTitle.className = 'projector-res-title';
      crTitle.textContent = '📘 Домашнє завдання в Classroom';
      crInfo.appendChild(crTitle);
      const crBtn = document.createElement('a');
      crBtn.className = 'hud-btn is-active';
      crBtn.href = activeSession.classroomUrl;
      crBtn.target = '_blank';
      crBtn.rel = 'noopener noreferrer';
      crBtn.style.textDecoration = 'none';
      crBtn.textContent = 'Відкрити ↗';
      crRow.append(crInfo, crBtn);
      boardLinksList.appendChild(crRow);
    }

    if (!links.length) {
      const empty = document.createElement('div');
      empty.className = 'projector-empty';
      empty.textContent = 'Учитель ще не вивів додаткові посилання на дошку.';
      boardLinksList.appendChild(empty);
    } else {
      for (const res of links) {
        const row = document.createElement('div');
        row.className = 'projector-res-row';
        const info = document.createElement('div');
        info.className = 'projector-res-info';
        const titleEl = document.createElement('div');
        titleEl.className = 'projector-res-title';
        titleEl.textContent = `${res.type === 'test' ? '📝' : '📎'} ${res.title}`;
        info.appendChild(titleEl);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hud-btn is-active';
        btn.textContent = res.type === 'test' ? 'Відкрити тест' : 'Відкрити';
        btn.addEventListener('click', () => {
          boardLinksModal.hidden = true;
          openResourceFromBoardOrModal(res);
        });
        row.append(info, btn);
        boardLinksList.appendChild(row);
      }
    }
    boardLinksModal.hidden = false;
  }

  boardLinksClose?.addEventListener('click', () => {
    if (boardLinksModal) boardLinksModal.hidden = true;
  });
  boardLinksModal?.addEventListener('click', (e) => {
    if (e.target === boardLinksModal) boardLinksModal.hidden = true;
  });

  projectorState = initProjector({
    projectionScreenMesh: roomData.projectionScreenMesh,
    maxAnisotropy,
    getSession: () => activeSession,
    getRole: () => userProfile?.role || (requestedRole === 'teacher' ? 'teacher' : 'student'),
    onSessionChange: (updated) => {
      activeSession = updated;
      syncBoardAndMonitor();
    },
    onStudentFocusScreen: (res) => {
      if (userProfile?.role === 'student' && sessionMode === 'lesson') {
        const turned = controlsState?.focusProjectionScreen?.();
        if (turned) {
          controlsState?.showToast?.(`📽️ Увага на екран: ${res?.title || 'новий матеріал'}`);
        }
      }
    },
    showToast: (msg) => controlsState?.showToast?.(msg)
  });

  avatarsState = initAvatars(scene, {
    onLabelClick: toggleSpeakForStudent,
    isTeacherViewer: () => userProfile?.role === 'teacher'
  });

  controlsState = initControls(camera, renderer.domElement, {
    seats: roomData.seats,
    chairMeshes: roomData.chairMeshes,
    standMeshes: roomData.standMeshes,
    switchMeshes: roomData.switchMeshes,
    journalMeshes: roomData.journalMeshes,
    decorMeshes: roomData.decorMeshes,
    floorMesh: roomData.floorMesh,
    walkMarkerMesh: roomData.walkMarkerMesh,
    colliders: roomData.colliders,
    canFreeRoam: () => !userProfile || userProfile?.role === 'teacher' || sessionMode === 'break',
    onBlockedMove: () => {
      const now = performance.now();
      if (now - lastBlockedMoveToastAt > 2200) {
        lastBlockedMoveToastAt = now;
        controlsState?.showToast?.('Під час уроку потрібно залишатися на своєму місці');
      }
    },
    getAvatarHitMeshes: () => avatarsState?.getHitMeshes?.() || [],
    getSeatHoverLabel: (seat) => {
      if (!seat) return '';
      if (seat.role === 'teacher' && userProfile?.role !== 'teacher') {
        return '🔒 Місце викладача недоступне';
      }
      if (sessionMode === 'lesson' && userProfile?.role === 'student' && userSeat && userSeat.id !== seat.id) {
        return '🔒 Під час уроку потрібно залишатися на своєму місці';
      }
      const occupantUid = occupiedSeats.get(seat.id);
      if (occupantUid && occupantUid !== userProfile?.uid) {
        return '⛔ Це місце вже зайняте';
      }
      return `🪑 Сісти: ${seat.label}`;
    },
    getAvatarHoverLabel: (uid) => {
      if (userProfile?.role !== 'teacher' || uid === userProfile?.uid) return '';
      const av = avatarsState?.getAvatar(uid);
      if (!av) return '';
      return av.isSpeaking() ? `🔇 Вимкнути мікрофон: ${av.profile.displayName}` : `🎤 Надати слово: ${av.profile.displayName}`;
    },
    onOpenJournal: () => {
      updateHudControls();
      journalState.openModal();
    },
    onProjectionScreenClick: () => projectorState?.toggleOverlayFrom3DScreen?.() || false,
    hasActiveProjection: () => projectorState?.hasActiveProjection?.() || false,
    hitTestChalkboard: (uv) => boardState?.hitTestChalkboard?.(uv) || null,
    onChalkboardLinkClick: (region) => {
      if (!region) return;
      if (region.kind === 'classroom') {
        if (activeSession?.classroomUrl) {
          window.open(activeSession.classroomUrl, '_blank', 'noopener,noreferrer');
        } else {
          controlsState?.showToast?.('Посилання на Google Classroom для цього уроку ще не додано');
        }
        return;
      }
      if (region.kind === 'all_resources') {
        openBoardLinksModal();
        return;
      }
      if (region.kind === 'resource' && region.resource) {
        openResourceFromBoardOrModal(region.resource);
      }
    },
    onSeatSelect: (seat) => {
      if (seat.role === 'teacher' && userProfile?.role !== 'teacher') {
        return { ok: false, reason: 'Місце викладача недоступне' };
      }
      if (sessionMode === 'lesson' && userProfile?.role === 'student' && userSeat && userSeat.id !== seat.id) {
        return { ok: false, reason: 'Під час уроку потрібно залишатися на своєму місці' };
      }
      const occupantUid = occupiedSeats.get(seat.id);
      if (occupantUid && occupantUid !== userProfile?.uid) {
        return { ok: false, reason: 'Це місце вже зайняте' };
      }
      if (seat.role === 'student') lastStudentSeat = seat;
      applyUserSeat(seat);
      if (userProfile) {
        journalState.recordSeatVisit(seat, userProfile);
      }
      updateHudControls();
      syncBoardAndMonitor();
      return { ok: true };
    },
    onStandUp: () => {
      applyUserSeat(null);
      updateHudControls();
    },
    onWalkMove: (x, z, yaw, isMoving) => {
      if (!userProfile) return;
      const avatar = avatarsState?.getAvatar(userProfile.uid);
      if (!avatar) return;
      avatar.setPosition(x, 0, z, yaw);
      avatar.setWalking(isMoving);
    },
    onCameraLook: (camYaw, camPitch, state) => {
      if (!userProfile) return;
      const avatar = avatarsState?.getAvatar(userProfile.uid);
      if (!avatar) return;
      if (state.isThirdPerson && state.isSeated) {
        let relYaw = camYaw - avatar.group.rotation.y;
        while (relYaw > Math.PI) relYaw -= Math.PI * 2;
        while (relYaw < -Math.PI) relYaw += Math.PI * 2;
        avatar.setLookAngles(relYaw, camPitch);
      } else if (state.isThirdPerson && state.isWalking) {
        avatar.setLookAngles(0, camPitch * 0.6);
      } else {
        avatar.setLookAngles(0, 0);
      }
    },
    onPresetSelect: (name) => {
      if (name === 'teacher' && userProfile?.role === 'teacher') {
        const teacherSeat = (roomData.seats || []).find((s) => s.role === 'teacher');
        if (teacherSeat) {
          applyUserSeat(teacherSeat);
          controlsState.sitAtSeat(teacherSeat);
          updateHudControls();
          return true;
        }
      }
      updateHudControls();
      return false;
    },
    onViewModeChange: (viewMode) => {
      if (userProfile) {
        const avatar = avatarsState?.getAvatar(userProfile.uid);
        avatar?.setVisible(viewMode !== 'first');
      }
      updateHudControls();
    },
    onAvatarClick: (uid) => toggleSpeakForStudent(uid),
    toggleLightZone: (zone) => {
      const next = roomData.toggleLightZone?.(zone);
      renderer.shadowMap.needsUpdate = true;
      return next;
    },
    chalkboardMesh: roomData.chalkboardMesh,
    projectionScreenMesh: roomData.projectionScreenMesh
  });

  networkState = initNetwork();

  function enterTeacherWalking() {
    applyUserSeat(null);
    const spot = roomData.teacherStandSpot || { x: -1.12, z: -2.15, lookAt: { x: 0.4, y: 1.4, z: 0.6 } };
    const avatar = userProfile ? avatarsState?.getAvatar(userProfile.uid) : null;
    if (avatar) {
      avatar.setSeated(false);
      avatar.setPosition(spot.x, 0, spot.z, Math.atan2(spot.lookAt.x - spot.x, spot.lookAt.z - spot.z));
      avatar.setVisible((controlsState?.getViewMode?.() || 'first') !== 'first');
    }
    controlsState.startWalking(spot);
    controlsState.showToast('Ходьба по кабінету: WASD або клік по підлозі');
    updateHudControls();
  }

  const editor = initAvatarEditor({
    onEnter: (profile) => {
      if (userProfile && userProfile.uid !== profile.uid) {
        avatarsState.removeAvatar(userProfile.uid);
        if (userSeat && occupiedSeats.get(userSeat.id) === userProfile.uid) {
          occupiedSeats.delete(userSeat.id);
          userSeat = null;
        }
      }

      userProfile = profile;
      if (profile.role === 'teacher') {
        userHandRaised = false;
      }
      const avatar = avatarsState.spawnAvatar(profile);
      avatar.setHandRaised(userHandRaised);
      avatar.setNameplateVisible(false);

      journalState.upsertAttendee({
        uid: profile.uid,
        fullName: profile.displayName,
        role: profile.role,
        recordEvent: true
      });

      if (profile.role === 'teacher') {
        if (profile.teacherEntryMode === 'stand') {
          enterTeacherWalking();
          journalState.recordSeatVisit({ id: 'stand-teacher', label: 'Біля столу учителя', role: 'teacher' }, profile);
        } else {
          const teacherSeat = (roomData.seats || []).find((s) => s.role === 'teacher');
          if (teacherSeat) {
            applyUserSeat(teacherSeat);
            controlsState.sitAtSeat(teacherSeat);
            journalState.recordSeatVisit(teacherSeat, profile);
          }
        }
      } else {
        controlsState.stopWalking();
        if (userSeat && userSeat.role === 'teacher') {
          applyUserSeat(null);
        }
        if (!userSeat) {
          const freeStudentSeat = (roomData.seats || []).find(
            (s) => s.role === 'student' && !occupiedSeats.has(s.id)
          );
          if (freeStudentSeat) {
            lastStudentSeat = freeStudentSeat;
            applyUserSeat(freeStudentSeat);
            controlsState.sitAtSeat(freeStudentSeat);
            journalState.recordSeatVisit(freeStudentSeat, profile);
          }
        } else {
          applyUserSeat(userSeat);
          controlsState.sitAtSeat(userSeat);
        }
      }

      if (profile.role !== 'teacher' && speakingUid) {
        clearSpeaking();
      }

      updateSessionGate();
      if (activeSession) {
        projectorState?.syncFromSession(activeSession);
      }
      updateHudControls();
      syncBoardAndMonitor();
    },
    onInspectWithoutAvatar: () => {
      controlsState.stopWalking();
      if (userProfile) {
        avatarsState.removeAvatar(userProfile.uid);
        applyUserSeat(null);
        userProfile = null;
      }
      userHandRaised = false;
      clearSpeaking();
      updateHudControls();
      controlsState.setPreset('overview');
    }
  });

  btnAvatarEditor?.addEventListener('click', () => editor.open());
  btnDemoStudents?.addEventListener('click', () => toggleDemoStudents());
  btnRaiseHand?.addEventListener('click', () => toggleHandRaise());
  btnCameraMenu?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!cameraPopover) return;
    const nextHidden = !cameraPopover.hidden;
    cameraPopover.hidden = nextHidden;
    btnCameraMenu.setAttribute('aria-expanded', String(!nextHidden));
  });
  cameraPopover?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('button[data-preset], #btn-camera-view, #btn-teacher-walk, [data-react]')) {
      closeCameraPopover();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (cameraPopover && !cameraPopover.hidden && !e.target.closest('#camera-popover, #btn-camera-menu')) {
      closeCameraPopover();
    }
  });
  btnCameraView?.addEventListener('click', () => {
    const next = controlsState.getViewMode() === 'first' ? 'third' : 'first';
    controlsState.setViewMode(next);
  });
  function setClassroomMode(nextMode, { persistToSession = true, notify = true } = {}) {
    const prev = sessionMode;
    sessionMode = nextMode === 'break' ? 'break' : 'lesson';

    if (persistToSession && activeSession) {
      const updated = setSessionMode(activeSession.id, sessionMode);
      if (updated) activeSession = updated;
    }

    if (sessionMode === 'lesson' && userProfile?.role === 'student' && (controlsState.isWalkingMode() || !userSeat)) {
      const seat = lastStudentSeat || (roomData.seats || []).find((s) => s.role === 'student' && !occupiedSeats.has(s.id));
      if (seat) {
        lastStudentSeat = seat;
        applyUserSeat(seat);
        controlsState.sitAtSeat(seat);
      }
    }

    if (notify && prev !== sessionMode) {
      controlsState.showToast(
        sessionMode === 'break'
          ? 'Оголошено перерву — можна вільно рухатися кабінетом'
          : 'Урок продовжується — повертаємось на місця'
      );
    }
    updateHudControls();
  }

  function toggleLessonBreakFromTeacher() {
    if (userProfile?.role === 'student') {
      controlsState.showToast('Режим «Урок» / «Перерва» перемикає викладач');
      return;
    }
    setClassroomMode(sessionMode === 'lesson' ? 'break' : 'lesson', {
      persistToSession: true,
      notify: true
    });
  }

  function formatSessionDateForBoard(scheduledAt) {
    if (!scheduledAt) return undefined;
    const d = new Date(scheduledAt);
    if (Number.isNaN(d.getTime())) return undefined;
    return d.toLocaleDateString('uk-UA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function applySessionToClassroom(session, { isInitial = false } = {}) {
    const prevStatus = activeSession?.status;
    activeSession = session;

    if (session) {
      journalState.applySessionConfig({
        sessionId: session.id,
        group: session.group,
        date: formatSessionDateForBoard(session.scheduledAt),
        topic: session.topic,
        notes: session.boardNotes || ''
      });

      const targetMode = session.mode === 'break' ? 'break' : 'lesson';
      if (!isInitial && targetMode !== sessionMode) {
        setClassroomMode(targetMode, { persistToSession: false, notify: true });
      } else {
        sessionMode = targetMode;
      }

      projectorState?.syncFromSession(session, { isInitial });
    }

    const wasGateOpen = sessionGateModal && !sessionGateModal.hidden;
    updateSessionGate();
    if (!isInitial && wasGateOpen && sessionGateModal?.hidden && prevStatus !== 'active' && session?.status === 'active') {
      controlsState.showToast('Урок розпочався!');
      if (!userProfile) editor.open();
    }

    updateHudControls();
    syncBoardAndMonitor();
  }

  btnSessionMode?.addEventListener('click', toggleLessonBreakFromTeacher);
  journalModeToggle?.addEventListener('click', toggleLessonBreakFromTeacher);

  btnProjector?.addEventListener('click', () => {
    if (userProfile?.role !== 'teacher') return;
    projectorState?.openModal();
  });

  journalOpenProjector?.addEventListener('click', () => {
    journalState?.closeModal();
    projectorState?.openModal();
  });

  journalEndLessonBtn?.addEventListener('click', () => {
    if (!activeSession || userProfile?.role !== 'teacher') return;
    const updated = setSessionStatus(activeSession.id, 'ended');
    if (updated) activeSession = updated;
    projectorState?.stopAllForClass();
    updateHudControls();
    controlsState.showToast('Урок завершено');
  });

  sessionGatePreviewBtn?.addEventListener('click', () => {
    gateBypassed = true;
    if (sessionGateModal) sessionGateModal.hidden = true;
    if (!userProfile) editor.open();
  });

  btnTeacherWalk?.addEventListener('click', () => {
    const isTeacher = userProfile?.role === 'teacher';
    const canWalk = isTeacher || (sessionMode === 'break' && userProfile?.role === 'student');
    if (!canWalk) {
      controlsState.showToast('Під час уроку потрібно залишатися на своєму місці');
      return;
    }

    if (controlsState.isWalkingMode()) {
      const targetSeat = isTeacher
        ? (roomData.seats || []).find((s) => s.role === 'teacher')
        : (lastStudentSeat || (roomData.seats || []).find((s) => s.role === 'student' && !occupiedSeats.has(s.id)));
      if (targetSeat) {
        applyUserSeat(targetSeat);
        controlsState.sitAtSeat(targetSeat);
        journalState.recordSeatVisit(targetSeat, userProfile);
      }
    } else {
      if (userSeat && userSeat.role === 'student') {
        lastStudentSeat = userSeat;
      }
      enterTeacherWalking();
    }
    updateHudControls();
  });
  btnMySeat?.addEventListener('click', () => {
    if (userSeat) {
      controlsState.sitAtSeat(userSeat);
      updateHudControls();
    }
  });
  document.querySelectorAll('[data-react]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!userProfile) return;
      avatarsState?.getAvatar(userProfile.uid)?.triggerReaction(btn.dataset.react);
    });
  });
  btnHelp?.addEventListener('click', () => {
    if (helpModal) helpModal.hidden = false;
  });
  helpModalClose?.addEventListener('click', () => {
    if (helpModal) helpModal.hidden = true;
  });
  helpModal?.addEventListener('click', (e) => {
    if (e.target === helpModal) helpModal.hidden = true;
  });
  speakingMuteBtn?.addEventListener('click', () => clearSpeaking());

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCameraPopover();
      if (boardLinksModal && !boardLinksModal.hidden) {
        boardLinksModal.hidden = true;
        return;
      }
      if (helpModal && !helpModal.hidden) {
        helpModal.hidden = true;
        return;
      }
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const avatarModal = document.getElementById('avatar-modal');
    if (avatarModal && !avatarModal.hidden) return;
    if (e.code === 'KeyH') toggleHandRaise();
    if (e.code === 'KeyM' && userSeat) {
      controlsState.sitAtSeat(userSeat);
      updateHudControls();
    }
  });

  if (isStandaloneBreakMode) {
    journalState.setBreakOnlyMode(true);
  }
  if (activeSession) {
    applySessionToClassroom(activeSession, { isInitial: true });
  } else {
    updateHudControls();
    syncBoardAndMonitor();
  }

  if (sessionNotFoundNotice) {
    controlsState.showToast('Урок не знайдено локально — відкрито звичайний режим');
  }

  if (!sessionGateModal || sessionGateModal.hidden) {
    editor.open();
  }

  subscribeSync(() => {
    if (!requestedSessionId) return;
    const fresh = getSessionById(requestedSessionId);
    if (fresh) {
      applySessionToClassroom(fresh, { isInitial: false });
    }
  });

  // Заморожуємо карту тіней після першого рендера (0 витрат FPS при русі камери)
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
} catch (err) {
  console.error('11room init error:', err);
  const badge = document.querySelector('.hud-badge');
  if (badge) badge.textContent = `Помилка: ${err?.message || err}`;
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  projectorState?.resize?.(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  controlsState?.update?.(delta);
  boardState?.update?.(delta);
  avatarsState?.update?.(delta, camera, {
    showNameplates: chkShowNames ? chkShowNames.checked : true,
    hideNameplates: controlsState?.getActivePreset?.() === 'board'
  });
  roomData?.updateDecor?.(delta);
  networkState?.update?.(delta);

  renderer.render(scene, camera);
  projectorState?.render3D?.(camera);
}

animate();
