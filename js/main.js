import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRoom } from './room.js?v=51';
import { initControls } from './controls.js?v=51';
import { initBoard } from './board.js?v=51';
import { initJournal } from './journal.js?v=51';
import { initAvatars, loadSavedProfile } from './avatars.js?v=51';
import { initNetwork } from './network.js?v=51';
import { initProjector } from './projector.js?v=51';
import {
  RESOURCE_TYPE_MAP,
  SESSION_MODE_META,
  formatDateTimeUk,
  getActiveSession,
  getSessionById,
  getTeacherRoomPresence,
  normalizeSessionMode,
  setSessionMode,
  setSessionStatus,
  setTeacherRoomPresence,
  subscribeSync,
  updateSession
} from './sessions.js?v=51';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbe7e4);

const camera = new THREE.PerspectiveCamera(
  62,
  window.innerWidth / window.innerHeight,
  0.15,
  60
);

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setClearColor(0xdbe7e4, 1);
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
const requestedRole = urlParams.get('role') === 'teacher' ? 'teacher' : 'student';

let activeSession = requestedSessionId
  ? getSessionById(requestedSessionId)
  : (!requestedMode ? getActiveSession() : null);
const sessionNotFoundNotice = Boolean(requestedSessionId && !activeSession);
const isStandaloneBreakMode = requestedMode === 'break' && !activeSession;

// Перевіряємо збережений у Консолі профіль — у кімнаті конструктор не відкривається
const savedConsoleProfile = loadSavedProfile(requestedRole);
if (!savedConsoleProfile || (requestedRole === 'student' && !(savedConsoleProfile.displayName || '').trim())) {
  const targetConsole =
    requestedRole === 'teacher'
      ? './teacher.html?open=1&setupAvatar=1'
      : `./index.html?setup=1${requestedSessionId ? `&session=${encodeURIComponent(requestedSessionId)}` : ''}`;
  window.location.replace(targetConsole);
}

// Ініціалізація модулів проєкту
let roomData = {};
let boardState = null;
let controlsState = null;
let avatarsState = null;
let networkState = null;
let journalState = null;
let projectorState = null;
let refreshBoardLinksModal = null;

const SESSION_MODES = SESSION_MODE_META;

let userProfile = null;
let userSeat = null;
let lastStudentSeat = null;
let sessionMode = normalizeSessionMode(
  requestedMode || activeSession?.mode || 'lesson'
); // 'lesson' | 'independent' | 'break'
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
const sessionModePopover = document.getElementById('session-mode-popover');
const modeOptBtns = document.querySelectorAll('[data-session-mode]');
const btnClassroomLink = document.getElementById('btn-classroom-link');
const btnProjector = document.getElementById('btn-projector');
const btnTeacherConsole = document.getElementById('btn-teacher-console');
const btnStudentConsole = document.getElementById('btn-student-console');
const btnDemoStudents = document.getElementById('btn-demo-students');
const hudTeacherPresence = document.getElementById('hud-teacher-presence');
const stealthBadge = document.getElementById('stealth-badge');
const hudRoot = document.getElementById('hud');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnMoreMenu = document.getElementById('btn-more-menu');
const hudSecondaryActions = document.getElementById('hud-secondary-actions');
const btnHelp = document.getElementById('btn-help');
const helpModal = document.getElementById('help-modal');
const helpModalClose = document.getElementById('help-modal-close');
const btnChalkboardModal = document.getElementById('btn-chalkboard-modal');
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
  const viewerRole = userProfile?.role || requestedRole;

  boardState?.updateChalkboard({
    date: jState?.date,
    topic: jState?.topic,
    notes: jState?.notes,
    raisedHandsCount: raisedHands.length,
    classroomUrl: activeSession?.classroomUrl || '',
    boardLinks,
    mode: sessionMode,
    viewerRole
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
    const showPanel = userProfile?.role === 'teacher' && sessionMode !== 'break' && raisedHandEntries.length > 0;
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

  refreshBoardLinksModal?.();
}

function closeCameraPopover() {
  if (cameraPopover) cameraPopover.hidden = true;
  if (btnCameraMenu) btnCameraMenu.setAttribute('aria-expanded', 'false');
}

function closeSessionModePopover() {
  if (sessionModePopover) sessionModePopover.hidden = true;
}

function closeMoreMenu() {
  if (hudSecondaryActions) hudSecondaryActions.classList.remove('is-open');
  if (btnMoreMenu) btnMoreMenu.setAttribute('aria-expanded', 'false');
}

function isStealthTeacher() {
  const role = userProfile?.role || requestedRole;
  return role === 'teacher' && (sessionMode === 'independent' || sessionMode === 'break');
}

function updateTeacherPresenceIndicator() {
  if (!hudTeacherPresence) return;
  const role = userProfile?.role || requestedRole;
  const showForStudent = role === 'student' && (sessionMode === 'independent' || sessionMode === 'break');
  hudTeacherPresence.hidden = !showForStudent;
  if (!showForStudent) return;

  const presence = getTeacherRoomPresence();
  hudTeacherPresence.classList.toggle('is-online', presence.inRoom);
  hudTeacherPresence.textContent = presence.inRoom
    ? '🟢 Вчитель у кімнаті'
    : '⚪ Вчителя зараз немає';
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
  const isIndependentOpen =
    activeSession?.mode === 'independent' && activeSession?.status !== 'ended';
  if (!activeSession || isTeacher || gateBypassed || activeSession.status === 'active' || isIndependentOpen) {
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
      ? 'Викладач завершив це заняття. Завдання та матеріали перегляньте в Консолі учня або Класрумі.'
      : 'У режимі «Урок» заняття починається після запуску вчителем. Щойно вчитель розпочне урок, кабінет відкриється автоматично.';
  }
  if (sessionGateClassroom) {
    sessionGateClassroom.hidden = !activeSession.classroomUrl;
    if (activeSession.classroomUrl) sessionGateClassroom.href = activeSession.classroomUrl;
  }
  sessionGateModal.hidden = false;
}

function updateHudControls() {
  const hasAvatar = Boolean(userProfile);
  const role = userProfile?.role || requestedRole;
  const isTeacher = role === 'teacher';
  const isBreak = sessionMode === 'break';
  const isFree = sessionMode === 'independent' || isBreak;
  const stealth = isStealthTeacher();
  const canWalk = isTeacher || (isFree && role === 'student');
  const isWalking = Boolean(controlsState?.isWalkingMode?.());
  const showMySeat = Boolean(userSeat && !isTeacher && !stealth);

  if (btnSessionMode) {
    const modeMeta = SESSION_MODES[sessionMode] || SESSION_MODES.lesson;
    btnSessionMode.textContent = isTeacher ? `${modeMeta.label} ▾` : modeMeta.label;
    btnSessionMode.classList.toggle('is-active', sessionMode !== 'lesson');
  }

  modeOptBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.sessionMode === sessionMode);
  });

  if (stealthBadge) {
    stealthBadge.hidden = !stealth;
  }
  updateTeacherPresenceIndicator();

  if (btnProjector) {
    btnProjector.hidden = !isTeacher || isBreak;
  }

  if (btnTeacherConsole) {
    btnTeacherConsole.hidden = !isTeacher;
  }
  if (btnStudentConsole) {
    btnStudentConsole.hidden = isTeacher;
  }
  if (btnDemoStudents) {
    btnDemoStudents.hidden = !isTeacher;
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
    btnRaiseHand.hidden = !hasAvatar || isTeacher || isBreak;
    btnRaiseHand.classList.toggle('is-active', userHandRaised);
    btnRaiseHand.setAttribute('aria-pressed', String(userHandRaised));
    btnRaiseHand.textContent = userHandRaised ? '👇 Опустити' : '✋ Рука';
  }

  if (hudReactions) {
    hudReactions.hidden = !hasAvatar || stealth;
  }

  if (btnCameraView) {
    btnCameraView.hidden = !hasAvatar || stealth;
    const mode = controlsState?.getViewMode?.() || 'first';
    btnCameraView.textContent = mode === 'first' ? '👁️ Від 1-ї особи' : '🎥 Від 3-ї особи';
    btnCameraView.classList.toggle('is-active', mode === 'third');
  }

  if (btnTeacherWalk) {
    btnTeacherWalk.hidden = !canWalk || stealth;
    btnTeacherWalk.classList.toggle('is-active', isWalking);
    btnTeacherWalk.textContent = isWalking
      ? (isTeacher ? '🪑 Сісти за стіл' : '🪑 Сісти за парту')
      : '🚶 Ходити по кабінету';
  }

  const isBoardMode = controlsState?.getActivePreset?.() === 'board';
  hudRoot?.classList.toggle('is-board-mode', isBoardMode);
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
      avatar.setVisible(!isStealthTeacher() && viewMode !== 'first');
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

  function closeBoardLinksModal() {
    if (boardLinksModal) boardLinksModal.hidden = true;
    if (btnChalkboardModal) {
      btnChalkboardModal.classList.remove('is-active');
      btnChalkboardModal.setAttribute('aria-expanded', 'false');
    }
  }

  function renderBoardLinksModal() {
    if (!boardLinksList) return;
    const jState = journalState?.getState?.() || {};
    const viewerRole = userProfile?.role || requestedRole;
    const isTeacher = viewerRole === 'teacher';
    const isBreak = sessionMode === 'break';
    const isIndependent = sessionMode === 'independent';
    const modeMeta = SESSION_MODES[sessionMode] || SESSION_MODES.lesson;
    const dateLabel =
      jState.date ||
      new Date().toLocaleDateString('uk-UA', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    const topicText =
      jState.topic || activeSession?.topic || '11room • Онлайн-кабінет біології та екології';
    const notesText = jState.notes ?? activeSession?.boardNotes ?? '';
    const links = (activeSession?.resources || []).filter((r) => r.onBoard);

    boardLinksList.innerHTML = '';

    // 1. Стилізована панель зеленої дошки (дата, режим, тема, нотатки)
    const sheet = document.createElement('div');
    sheet.className = 'chalkboard-sheet';

    const metaRow = document.createElement('div');
    metaRow.className = 'chalkboard-sheet-meta';

    const dateEl = document.createElement('span');
    dateEl.className = 'chalkboard-sheet-date';
    dateEl.textContent = `📅 ${dateLabel}`;

    const badgesWrap = document.createElement('div');
    badgesWrap.className = 'chalkboard-sheet-badges';

    if (activeSession?.group) {
      const groupPill = document.createElement('span');
      groupPill.className = 'chalkboard-pill';
      groupPill.textContent = activeSession.group;
      badgesWrap.appendChild(groupPill);
    }

    const modePill = document.createElement('span');
    modePill.className = `chalkboard-pill${isIndependent ? ' is-accent' : ''}`;
    modePill.textContent = modeMeta.label;
    badgesWrap.appendChild(modePill);

    metaRow.append(dateEl, badgesWrap);
    sheet.appendChild(metaRow);

    if (isBreak) {
      const breakTitle = document.createElement('div');
      breakTitle.className = 'chalkboard-sheet-topic is-break';
      breakTitle.textContent = '☕ Перерва у класі';

      const breakDesc = document.createElement('div');
      breakDesc.className = 'chalkboard-sheet-notes';
      breakDesc.textContent =
        'Відпочинок і спілкування у кабінеті. Навчальні матеріали та проєкційний екран тимчасово вимкнено.';

      sheet.append(breakTitle, breakDesc);
      boardLinksList.appendChild(sheet);
      return;
    }

    const topicLabel = document.createElement('div');
    topicLabel.className = 'chalkboard-sheet-kicker';
    topicLabel.textContent = isIndependent ? 'САМОСТІЙНА РОБОТА' : 'ТЕМА УРОКУ';

    const topicEl = document.createElement('div');
    topicEl.className = 'chalkboard-sheet-topic';
    topicEl.textContent = topicText;

    const notesEl = document.createElement('div');
    notesEl.className = `chalkboard-sheet-notes${notesText ? '' : ' is-muted'}`;
    notesEl.textContent = notesText
      ? `Нотатки: ${notesText}`
      : 'Нотаток до уроку поки не додано.';

    sheet.append(topicLabel, topicEl, notesEl);
    boardLinksList.appendChild(sheet);

    // 2. Посилання на матеріали, тести та Google Classroom
    const sectionTitle = document.createElement('div');
    sectionTitle.className = 'chalkboard-section-title';
    sectionTitle.textContent =
      isTeacher || isIndependent
        ? 'Матеріали та завдання'
        : 'Матеріали на дошці (основний показ вмикає вчитель)';
    boardLinksList.appendChild(sectionTitle);

    const classroomRow = document.createElement('div');
    classroomRow.className = 'projector-res-row';
    const crInfo = document.createElement('div');
    crInfo.className = 'projector-res-info';
    const crTitle = document.createElement('div');
    crTitle.className = 'projector-res-title';
    crTitle.textContent = '📘 Домашнє завдання в Classroom';
    crInfo.appendChild(crTitle);

    if (activeSession?.classroomUrl) {
      const crBtn = document.createElement('a');
      crBtn.className = 'hud-btn is-active';
      crBtn.href = activeSession.classroomUrl;
      crBtn.target = '_blank';
      crBtn.rel = 'noopener noreferrer';
      crBtn.style.textDecoration = 'none';
      crBtn.textContent = 'Відкрити ↗';
      classroomRow.append(crInfo, crBtn);
    } else {
      const crMuted = document.createElement('span');
      crMuted.className = 'chalkboard-lock-pill';
      crMuted.textContent = 'Не додано';
      classroomRow.append(crInfo, crMuted);
    }
    boardLinksList.appendChild(classroomRow);

    if (!links.length) {
      const empty = document.createElement('div');
      empty.className = 'projector-empty';
      empty.textContent = 'Учитель ще не вивів додаткові посилання на дошку.';
      boardLinksList.appendChild(empty);
    } else {
      for (const res of links) {
        const typeMeta = RESOURCE_TYPE_MAP[res.type] || RESOURCE_TYPE_MAP.link;
        const isTest = res.type === 'test';
        const canOpen = isTeacher || isIndependent || isTest;

        const row = document.createElement('div');
        row.className = 'projector-res-row';

        const info = document.createElement('div');
        info.className = 'projector-res-info';
        const titleEl = document.createElement('div');
        titleEl.className = 'projector-res-title';
        titleEl.textContent = `${typeMeta.icon} ${res.title}`;
        info.appendChild(titleEl);

        if (res.note || typeMeta.label) {
          const subEl = document.createElement('div');
          subEl.className = 'chalkboard-res-sub';
          subEl.textContent = res.note ? `${typeMeta.label} · ${res.note}` : typeMeta.label;
          info.appendChild(subEl);
        }

        if (canOpen) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hud-btn is-active';
          btn.textContent = isTest ? 'Відкрити тест' : isTeacher ? 'На екран' : 'Відкрити';
          btn.addEventListener('click', () => {
            closeBoardLinksModal();
            openResourceFromBoardOrModal(res);
          });
          row.append(info, btn);
        } else {
          const lock = document.createElement('span');
          lock.className = 'chalkboard-lock-pill';
          lock.textContent = '🔒 Вмикає вчитель';
          row.append(info, lock);
        }

        boardLinksList.appendChild(row);
      }
    }
  }

  refreshBoardLinksModal = () => {
    if (boardLinksModal && !boardLinksModal.hidden) {
      renderBoardLinksModal();
    }
  };

  function openBoardLinksModal() {
    if (!boardLinksModal || !boardLinksList) return;
    closeCameraPopover();
    closeSessionModePopover();
    closeMoreMenu();
    renderBoardLinksModal();
    boardLinksModal.hidden = false;
    if (btnChalkboardModal) {
      btnChalkboardModal.classList.add('is-active');
      btnChalkboardModal.setAttribute('aria-expanded', 'true');
    }
  }

  btnChalkboardModal?.addEventListener('click', () => {
    if (boardLinksModal && !boardLinksModal.hidden) {
      closeBoardLinksModal();
    } else {
      openBoardLinksModal();
    }
  });
  boardLinksClose?.addEventListener('click', closeBoardLinksModal);
  boardLinksModal?.addEventListener('click', (e) => {
    if (e.target === boardLinksModal) closeBoardLinksModal();
  });

  projectorState = initProjector({
    projectionScreenMesh: roomData.projectionScreenMesh,
    maxAnisotropy,
    getSession: () => activeSession,
    getRole: () => userProfile?.role || requestedRole,
    isScreenPresetActive: () => controlsState?.getActivePreset?.() === 'board',
    canInteractWithScreen: () =>
      sessionMode !== 'break' &&
      ((userProfile?.role || requestedRole) === 'teacher' || sessionMode === 'independent'),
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
    canFreeRoam: () =>
      !userProfile ||
      userProfile?.role === 'teacher' ||
      sessionMode === 'independent' ||
      sessionMode === 'break',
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
    hasActiveProjection: () => projectorState?.hasActiveProjection?.() || false,
    hitTestChalkboard: (uv) => boardState?.hitTestChalkboard?.(uv) || null,
    onChalkboardLinkClick: (region) => {
      if (!region) return;
      const role = userProfile?.role || requestedRole;
      if (sessionMode === 'break') {
        controlsState?.showToast?.('На перерві посилання на дошці вимкнено');
        return;
      }
      if (sessionMode === 'lesson' && role !== 'teacher') {
        controlsState?.showToast?.('У режимі «Урок» матеріали вмикає вчитель');
        return;
      }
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
    onOpenBoardModal: openBoardLinksModal,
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
      if (name === 'teacher' && userProfile?.role === 'teacher' && !isStealthTeacher()) {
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
    onPresetChange: () => {
      updateHudControls();
      projectorState?.updateCss3dInteractivity?.();
    },
    onViewModeChange: (viewMode) => {
      if (userProfile) {
        const avatar = avatarsState?.getAvatar(userProfile.uid);
        avatar?.setVisible(!isStealthTeacher() && viewMode !== 'first');
      }
      updateHudControls();
    },
    onBoardFocusChange: (focused) => {
      if (!userProfile) return;
      const avatar = avatarsState?.getAvatar(userProfile.uid);
      if (!avatar) return;
      if (focused) {
        avatar.setVisible(false);
      } else {
        const vm = controlsState?.getViewMode?.() || 'first';
        avatar.setVisible(!isStealthTeacher() && vm !== 'first');
      }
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

  function applyTeacherStealthState() {
    if (!userProfile || userProfile.role !== 'teacher') return;
    const avatar = avatarsState?.getAvatar(userProfile.uid);
    if (isStealthTeacher()) {
      applyUserSeat(null);
      controlsState.stopWalking();
      if (avatar) {
        avatar.setVisible(false);
        avatar.setNameplateVisible(false);
      }
      controlsState.setPreset('overview');
    } else {
      if (userProfile.teacherEntryMode === 'stand') {
        enterTeacherWalking();
      } else {
        const teacherSeat = (roomData.seats || []).find((s) => s.role === 'teacher');
        if (teacherSeat) {
          applyUserSeat(teacherSeat);
          controlsState.sitAtSeat(teacherSeat);
        }
      }
    }
    updateHudControls();
  }

  function enterSavedProfile(profile) {
    if (!profile) return;
    if (userProfile && userProfile.uid !== profile.uid) {
      avatarsState.removeAvatar(userProfile.uid);
      if (userSeat && occupiedSeats.get(userSeat.id) === userProfile.uid) {
        occupiedSeats.delete(userSeat.id);
        userSeat = null;
      }
    }

    userProfile = { ...profile, role: requestedRole };
    if (userProfile.role === 'teacher') {
      userHandRaised = false;
    }
    const avatar = avatarsState.spawnAvatar(userProfile);
    avatar.setHandRaised(userHandRaised);
    avatar.setNameplateVisible(false);

    journalState.upsertAttendee({
      uid: userProfile.uid,
      fullName: userProfile.displayName || 'Вчитель',
      role: userProfile.role,
      recordEvent: true
    });

    if (userProfile.role === 'teacher') {
      if (isStealthTeacher()) {
        applyTeacherStealthState();
      } else if (userProfile.teacherEntryMode === 'stand') {
        enterTeacherWalking();
        journalState.recordSeatVisit({ id: 'stand-teacher', label: 'Біля столу учителя', role: 'teacher' }, userProfile);
      } else {
        const teacherSeat = (roomData.seats || []).find((s) => s.role === 'teacher');
        if (teacherSeat) {
          applyUserSeat(teacherSeat);
          controlsState.sitAtSeat(teacherSeat);
          journalState.recordSeatVisit(teacherSeat, userProfile);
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
          journalState.recordSeatVisit(freeStudentSeat, userProfile);
        }
      } else {
        applyUserSeat(userSeat);
        controlsState.sitAtSeat(userSeat);
      }
    }

    if (userProfile.role !== 'teacher' && speakingUid) {
      clearSpeaking();
    }

    updateSessionGate();
    if (activeSession) {
      projectorState?.syncFromSession(activeSession, { isInitial: true });
    }
    updateHudControls();
    syncBoardAndMonitor();
  }

  btnDemoStudents?.addEventListener('click', () => {
    if (userProfile?.role !== 'teacher') return;
    toggleDemoStudents();
  });
  btnRaiseHand?.addEventListener('click', () => toggleHandRaise());
  btnCameraMenu?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeSessionModePopover();
    closeMoreMenu();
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
  btnMoreMenu?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeCameraPopover();
    closeSessionModePopover();
    if (!hudSecondaryActions) return;
    const isOpen = hudSecondaryActions.classList.toggle('is-open');
    btnMoreMenu.setAttribute('aria-expanded', String(isOpen));
  });
  hudSecondaryActions?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('button, a')) {
      closeMoreMenu();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (cameraPopover && !cameraPopover.hidden && !e.target.closest('#camera-popover, #btn-camera-menu')) {
      closeCameraPopover();
    }
    if (
      sessionModePopover &&
      !sessionModePopover.hidden &&
      !e.target.closest('#session-mode-popover, #btn-session-mode')
    ) {
      closeSessionModePopover();
    }
    if (
      hudSecondaryActions?.classList.contains('is-open') &&
      !e.target.closest('#hud-secondary-actions, #btn-more-menu')
    ) {
      closeMoreMenu();
    }
  });
  btnCameraView?.addEventListener('click', () => {
    const next = controlsState.getViewMode() === 'first' ? 'third' : 'first';
    controlsState.setViewMode(next);
  });

  function setClassroomMode(nextMode, { persistToSession = true, notify = true } = {}) {
    const prev = sessionMode;
    sessionMode = normalizeSessionMode(nextMode);

    if (persistToSession && activeSession) {
      const updated = setSessionMode(activeSession.id, sessionMode);
      if (updated) activeSession = updated;
    }

    if (sessionMode === 'break') {
      projectorState?.stopLocalProjection?.();
    }

    if (sessionMode === 'lesson' && userProfile?.role === 'student' && (controlsState.isWalkingMode() || !userSeat)) {
      const seat = lastStudentSeat || (roomData.seats || []).find((s) => s.role === 'student' && !occupiedSeats.has(s.id));
      if (seat) {
        lastStudentSeat = seat;
        applyUserSeat(seat);
        controlsState.sitAtSeat(seat);
      }
    }

    if (prev !== sessionMode && userProfile?.role === 'teacher') {
      applyTeacherStealthState();
      setTeacherRoomPresence(true, { sessionId: activeSession?.id, mode: sessionMode });
    }

    if (notify && prev !== sessionMode) {
      const messages = {
        lesson: 'Увімкнено режим «Урок» — матеріалами й екраном керує вчитель',
        independent: 'Увімкнено «Самостійну роботу» — учні можуть відкривати матеріали на дошці й рухатись',
        break: 'Оголошено «Перерву» — екран і посилання вимкнено, вільне спілкування'
      };
      controlsState.showToast(messages[sessionMode] || 'Режим змінено');
    }

    updateSessionGate();
    updateHudControls();
    syncBoardAndMonitor();
    projectorState?.updateCss3dInteractivity?.();
  }

  function toggleLessonBreakFromTeacher() {
    if ((userProfile?.role || requestedRole) !== 'teacher') {
      controlsState.showToast('Режим роботи кабінету перемикає вчитель');
      return;
    }
    setClassroomMode(sessionMode === 'break' ? 'lesson' : 'break', {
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

      const targetMode = normalizeSessionMode(session.mode);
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
    }

    updateHudControls();
    syncBoardAndMonitor();
    projectorState?.updateCss3dInteractivity?.();
  }

  btnSessionMode?.addEventListener('click', (e) => {
    e.stopPropagation();
    if ((userProfile?.role || requestedRole) !== 'teacher') {
      controlsState.showToast('Режим роботи кабінету перемикає вчитель');
      return;
    }
    closeCameraPopover();
    closeMoreMenu();
    if (sessionModePopover) {
      sessionModePopover.hidden = !sessionModePopover.hidden;
    }
  });

  modeOptBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      closeSessionModePopover();
      if ((userProfile?.role || requestedRole) !== 'teacher') return;
      setClassroomMode(btn.dataset.sessionMode, { persistToSession: true, notify: true });
    });
  });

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
  });

  btnTeacherWalk?.addEventListener('click', () => {
    const isTeacher = userProfile?.role === 'teacher';
    const canWalk = isTeacher || ((sessionMode === 'independent' || sessionMode === 'break') && userProfile?.role === 'student');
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
      if (!userProfile || isStealthTeacher()) return;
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
      closeSessionModePopover();
      closeMoreMenu();
      if (boardLinksModal && !boardLinksModal.hidden) {
        closeBoardLinksModal();
        return;
      }
      if (helpModal && !helpModal.hidden) {
        helpModal.hidden = true;
        return;
      }
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.code === 'KeyH') toggleHandRaise();
    if (e.code === 'KeyM' && userSeat && !isStealthTeacher()) {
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
    controlsState.showToast('Заняття не знайдено локально — відкрито звичайний режим');
  }

  if (savedConsoleProfile) {
    enterSavedProfile(savedConsoleProfile);
  }

  // Пульс присутності вчителя (для підказки учням у «Самостійній роботі» та на «Перерві»)
  if (requestedRole === 'teacher') {
    const pushPresence = () =>
      setTeacherRoomPresence(true, { sessionId: activeSession?.id, mode: sessionMode });
    pushPresence();
    const presenceTimer = setInterval(pushPresence, 8000);
    window.addEventListener('pagehide', () => {
      clearInterval(presenceTimer);
      setTeacherRoomPresence(false);
    });
    window.addEventListener('beforeunload', () => {
      clearInterval(presenceTimer);
      setTeacherRoomPresence(false);
    });
  } else {
    setInterval(updateTeacherPresenceIndicator, 5000);
  }

  subscribeSync((msg) => {
    if (msg?.type === 'teacher_presence' || msg?.key === '11room_teacher_presence') {
      updateTeacherPresenceIndicator();
    }
    const targetId = requestedSessionId || activeSession?.id;
    if (!targetId) return;
    const fresh = getSessionById(targetId);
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

function getFullscreenEl() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

const FS_ENTER_SVG =
  '<svg class="hud-fs-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
const FS_EXIT_SVG =
  '<svg class="hud-fs-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>';

function updateFullscreenBtn() {
  if (!btnFullscreen) return;
  const active = Boolean(getFullscreenEl());
  btnFullscreen.classList.toggle('is-active', active);
  btnFullscreen.setAttribute('aria-pressed', String(active));
  btnFullscreen.innerHTML = `${active ? FS_EXIT_SVG : FS_ENTER_SVG}<span class="hud-fs-text"> ${active ? 'Звичайний' : 'Весь екран'}</span>`;
  btnFullscreen.title = active
    ? 'Вийти з повноекранного режиму'
    : 'Розгорнути на весь екран (сховати панелі браузера)';
}

async function toggleFullscreen() {
  const docEl = document.documentElement;
  const reqFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
  if (!reqFs) {
    controlsState?.showToast?.('Щоб приховати панель на iPhone, додайте сайт «На Початковий екран»');
    return;
  }
  try {
    if (getFullscreenEl()) {
      const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
      await exitFs?.call(document);
    } else if (docEl.requestFullscreen) {
      await docEl.requestFullscreen({ navigationUI: 'hide' });
    } else {
      await docEl.webkitRequestFullscreen();
    }
  } catch {
    controlsState?.showToast?.('Браузер не дозволив повноекранний режим');
  } finally {
    updateFullscreenBtn();
  }
}

btnFullscreen?.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', () => {
  updateFullscreenBtn();
  onWindowResize();
});
document.addEventListener('webkitfullscreenchange', () => {
  updateFullscreenBtn();
  onWindowResize();
});
updateFullscreenBtn();

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  projectorState?.resize?.(window.innerWidth, window.innerHeight);
  controlsState?.handleResize?.();
}

window.addEventListener('resize', onWindowResize);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  controlsState?.update?.(delta);
  boardState?.update?.(delta, !projectorState?.hasActiveProjection?.());
  avatarsState?.update?.(delta, camera, {
    showNameplates: chkShowNames ? chkShowNames.checked : true,
    hideNameplates: controlsState?.getActivePreset?.() === 'board'
  });
  roomData?.updateDecor?.(delta);
  networkState?.update?.(delta);

  projectorState?.prepareRender?.(camera);
  renderer.render(scene, camera);
  projectorState?.render3D?.(camera);
}

animate();
