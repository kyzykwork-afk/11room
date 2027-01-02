import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRoom } from './room.js?v=69';
import { initControls } from './controls.js?v=69';
import { initBoard } from './board.js?v=69';
import { initJournal } from './journal.js?v=69';
import { initAvatars, loadSavedProfile, normalizeProfile, saveProfile } from './avatars.js?v=69';
import {
  deleteCloudSession,
  getAuthIdToken,
  initNetwork,
  isFirebaseEnabled,
  loadCloudUserProfile,
  saveCloudUserProfile,
  subscribeCloudSessions,
  upsertCloudSession,
  waitForAuthReady
} from './network.js?v=69';
import { initProjector } from './projector.js?v=69';
import { initTextbooks } from './books.js?v=69';
import { initWebRtc } from './webrtc.js?v=69';
import { SFU_WORKER_URL, isTeacherEmail } from './firebase-config.js?v=69';
import {
  RESOURCE_TYPE_MAP,
  SESSION_MODE_META,
  applyRemoteSessions,
  forceEndSession,
  formatDateTimeUk,
  getActiveSession,
  getSessionById,
  getSessionRuntime,
  getTeacherRoomPresence,
  normalizeSessionMode,
  saveSessionRuntime,
  setCloudSyncHandlers,
  setSessionMode,
  setSessionStatus,
  setTeacherRoomPresence,
  subscribeSync,
  updateSession
} from './sessions.js?v=69';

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

const isCloudMode = isFirebaseEnabled() && window.location.hostname !== '127.0.0.1';

let activeSession = requestedSessionId
  ? getSessionById(requestedSessionId)
  : (!requestedMode ? getActiveSession() : null);
let sessionNotFoundNotice = !isCloudMode && Boolean(requestedSessionId && !activeSession);
let isStandaloneBreakMode = requestedMode === 'break' && !activeSession;

if (activeSession && !requestedSessionId && !requestedMode) {
  try {
    const pinnedUrl = `./room.html?session=${encodeURIComponent(activeSession.id)}&role=${encodeURIComponent(requestedRole)}`;
    window.history.replaceState(null, '', pinnedUrl);
  } catch {
    // ігноруємо
  }
}

// Перевіряємо збережений у Консолі профіль — у кімнаті конструктор не відкривається
// У хмарному режимі чекаємо перевірки Firebase Auth та профілю в RTDB
const savedConsoleProfile = loadSavedProfile(requestedRole);
if (!isCloudMode && (!savedConsoleProfile || (requestedRole === 'student' && !(savedConsoleProfile.displayName || '').trim()))) {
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
let webrtcState = null;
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
let isRestoringRuntime = false;
const occupiedSeats = new Map(); // seatId -> uid
const demoStudents = []; // { profile, seatId, handRaised }

// Хмарний мультиплеєр (Firebase RTDB)
let cloudAuthUser = null;
let cloudRoomConnectedKey = null;
let unsubCloudSessions = null;
let remotePresenceMap = {};
let remoteSeatsMap = {};
let remoteHandsMap = {};
let remoteTeacherPresence = null;
const remoteAvatarUids = new Set();
const lastReactionTsByUid = new Map();
let lastWalkPublishAt = 0;
let pendingLocalMode = null;
let pendingLocalModeAt = 0;
let pendingLocalResId;
let pendingLocalResAt = 0;
let teacherStealthEnabled = false;
let spectatingUid = null;
let lastViewPublishAt = 0;
let lastKnownSpeakingUid = null;
let awaitingSeatSelection = false;
let screenAudioBlocked = false;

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
const sessionModeDivider = document.getElementById('session-mode-divider');
const btnEndLessonHud = document.getElementById('btn-end-lesson-hud');
const hudLessonTimer = document.getElementById('hud-lesson-timer');
const modeOptBtns = document.querySelectorAll('[data-session-mode]');
const btnClassroomLink = document.getElementById('btn-classroom-link');
const btnProjector = document.getElementById('btn-projector');
const btnTeacherConsole = document.getElementById('btn-teacher-console');
const btnStudentConsole = document.getElementById('btn-student-console');
const btnDemoStudents = document.getElementById('btn-demo-students');
const hudTeacherPresence = document.getElementById('hud-teacher-presence');
const stealthBadge = document.getElementById('stealth-badge');
const btnTeacherStealth = document.getElementById('btn-teacher-stealth');
const teacherClassMenuWrap = document.getElementById('teacher-class-menu-wrap');
const btnClassMenu = document.getElementById('btn-class-menu');
const classPopover = document.getElementById('class-popover');
const btnReactionsMenu = document.getElementById('btn-reactions-menu');
const reactionsPopover = document.getElementById('reactions-popover');
const btnSpectateMenu = document.getElementById('btn-spectate-menu');
const spectatePopover = document.getElementById('spectate-popover');
const spectateBanner = document.getElementById('spectate-banner');
const spectateBannerText = document.getElementById('spectate-banner-text');
const spectateOpenResBtn = document.getElementById('spectate-open-res');
const spectateExitBtn = document.getElementById('spectate-exit-btn');
const voiceActivePill = document.getElementById('voice-active-pill');
const voiceActiveNames = document.getElementById('voice-active-names');
const seatPickerModal = document.getElementById('seat-picker-modal');
const seatPickerGrid = document.getElementById('seat-picker-grid');
const btnOverviewPreset = document.querySelector('button[data-preset="overview"]');
const hudRoot = document.getElementById('hud');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnMoreMenu = document.getElementById('btn-more-menu');
const hudSecondaryActions = document.getElementById('hud-secondary-actions');
const btnHelp = document.getElementById('btn-help');
const helpModal = document.getElementById('help-modal');
const helpModalClose = document.getElementById('help-modal-close');
const btnChalkboardModal = document.getElementById('btn-chalkboard-modal');
const btnTextbooksModal = document.getElementById('btn-textbooks-modal');
const btnDeskPreset = document.getElementById('btn-desk-preset');
const btnMySeat = document.getElementById('btn-my-seat');
const btnRaiseHand = document.getElementById('btn-raise-hand');
const btnMicToggle = document.getElementById('btn-mic-toggle');
const btnUnlockAudio = document.getElementById('btn-unlock-audio');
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
const sessionGateConsole = document.getElementById('session-gate-console');
const sessionGateTeacherConsole = document.getElementById('session-gate-teacher-console');
const sessionGateBreakLink = document.getElementById('session-gate-break-link');
const sessionGatePreviewBtn = document.getElementById('session-gate-preview-btn');

const endLessonModal = document.getElementById('end-lesson-modal');
const endLessonClose = document.getElementById('end-lesson-close');
const endLessonCancel = document.getElementById('end-lesson-cancel');
const endLessonConfirm = document.getElementById('end-lesson-confirm');

function getRuntimeKey() {
  if (activeSession?.id) return activeSession.id;
  if (isStandaloneBreakMode) return 'standalone_break';
  return null;
}

function getTabViewKey(key = getRuntimeKey()) {
  return `11room_tab_view_${key || 'room'}_${requestedRole}`;
}

function getTabJoinedKey(key = getRuntimeKey(), uid = userProfile?.uid) {
  return `11room_tab_joined_${key || 'room'}_${uid || requestedRole}`;
}

function readTabViewSnapshot(key = getRuntimeKey()) {
  try {
    const raw = sessionStorage.getItem(getTabViewKey(key));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistTabViewState() {
  if (isRestoringRuntime) return;
  const key = getRuntimeKey();
  if (!key || (activeSession && activeSession.status === 'ended')) return;
  try {
    sessionStorage.setItem(
      getTabViewKey(key),
      JSON.stringify({
        controls: controlsState?.getViewSnapshot?.() || null,
        projector: projectorState?.getPersistenceSnapshot?.() || null,
        savedAt: Date.now()
      })
    );
  } catch {
    // ігноруємо
  }
}

function clearTabPersistence(key = getRuntimeKey()) {
  try {
    sessionStorage.removeItem(getTabViewKey(key));
    sessionStorage.removeItem(getTabJoinedKey(key));
  } catch {
    // ігноруємо
  }
}

function persistRuntimeState() {
  if (isRestoringRuntime) return;
  const key = getRuntimeKey();
  if (!key || (activeSession && activeSession.status === 'ended')) return;

  const prev = getSessionRuntime(key) || {};
  const seatsByUid = { ...(prev.seatsByUid || {}) };
  const handsByUid = { ...(prev.handsByUid || {}) };
  const walkPosByUid = { ...(prev.walkPosByUid || {}) };

  if (userProfile?.uid) {
    const viewSnap = controlsState?.getViewSnapshot?.();
    if (controlsState?.isWalkingMode?.()) {
      seatsByUid[userProfile.uid] = '__walking__';
      if (viewSnap?.walk) {
        walkPosByUid[userProfile.uid] = viewSnap.walk;
      }
    } else if (userSeat?.id) {
      seatsByUid[userProfile.uid] = userSeat.id;
      delete walkPosByUid[userProfile.uid];
    }
    handsByUid[userProfile.uid] = Boolean(userHandRaised);
  }

  saveSessionRuntime(key, {
    lights: roomData?.lightState ? { ...roomData.lightState } : prev.lights || { front: true, back: true },
    demoEnabled: Boolean(demoEnabled),
    speakingUid: speakingUid || null,
    seatsByUid,
    handsByUid,
    walkPosByUid
  });
}

function formatLessonElapsed(startedAtIso) {
  const ts = startedAtIso ? Date.parse(startedAtIso) : NaN;
  if (!Number.isFinite(ts)) return '00:00';
  const totalSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function updateLessonTimerBadge() {
  if (!hudLessonTimer) return;
  const isLive = !isStandaloneBreakMode && activeSession?.status === 'active' && Boolean(activeSession?.startedAt);
  hudLessonTimer.hidden = !isLive;
  if (isLive) {
    hudLessonTimer.textContent = `🟢 ${formatLessonElapsed(activeSession.startedAt)}`;
  }
}

function syncVoiceAvatarRings() {
  const activeVoiceUids = webrtcState?.getSnapshot?.()?.activeVoiceUids;
  const allAvatars = avatarsState?.getAllAvatars?.() || [];
  for (const av of allAvatars) {
    const uid = av?.profile?.uid;
    if (!uid) continue;
    const isSpeaking = uid === speakingUid || Boolean(activeVoiceUids?.has?.(uid));
    av.setSpeaking?.(isSpeaking);
  }
}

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
  if (networkState?.isConnected?.()) {
    networkState.publishSessionRuntimePatch?.({ speakingUid: speakingUid || null });
  }
  webrtcState?.enforcePolicy?.();
  syncVoiceAvatarRings();
  persistRuntimeState();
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
  for (const [uid, h] of Object.entries(remoteHandsMap || {})) {
    if (!h?.raised || uid === userProfile?.uid) continue;
    const name =
      h.displayName ||
      remotePresenceMap?.[uid]?.displayName ||
      avatarsState?.getAvatar(uid)?.profile?.displayName ||
      'Учень';
    if (!raisedHandEntries.some((entry) => entry.uid === uid)) {
      raisedHands.push(name);
      raisedHandEntries.push({ uid, name });
    }
  }

  const speakingAvatar = speakingUid ? avatarsState?.getAvatar(speakingUid) : null;
  const speakingName =
    speakingAvatar?.profile?.displayName ||
    (speakingUid ? remotePresenceMap?.[speakingUid]?.displayName : null) ||
    null;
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
  return role === 'teacher' && (sessionMode === 'independent' || sessionMode === 'break') && teacherStealthEnabled;
}

function updateTeacherPresenceIndicator() {
  if (!hudTeacherPresence) return;
  const role = userProfile?.role || requestedRole;
  let presence = getTeacherRoomPresence();
  if (networkState?.isConnected?.() && remoteTeacherPresence) {
    const updatedAt = Number(remoteTeacherPresence.updatedAt || 0);
    const isFresh = !updatedAt || Date.now() - updatedAt < 45000;
    presence = {
      inRoom: Boolean(remoteTeacherPresence.inRoom && isFresh),
      stealth: Boolean(remoteTeacherPresence.stealth),
      mode: remoteTeacherPresence.mode || sessionMode
    };
  }
  const isLessonAway =
    role === 'student' &&
    sessionMode === 'lesson' &&
    activeSession?.status === 'active' &&
    !presence.inRoom;
  const showForStudent =
    (role === 'student' && (sessionMode === 'independent' || sessionMode === 'break')) ||
    isLessonAway;
  hudTeacherPresence.hidden = !showForStudent;
  if (!showForStudent) return;

  hudTeacherPresence.classList.toggle('is-online', presence.inRoom);
  if (isLessonAway) {
    hudTeacherPresence.textContent = '🟡 Вчитель поза кабінетом · показ триває';
  } else {
    hudTeacherPresence.textContent = presence.inRoom
      ? '🟢 Вчитель у кімнаті'
      : '⚪ Вчителя зараз немає';
  }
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
  if (isStandaloneBreakMode || gateBypassed) {
    sessionGateModal.hidden = true;
    return;
  }

  const isTeacher = userProfile?.role === 'teacher' || (!userProfile && requestedRole === 'teacher');
  const isIndependentOpen =
    activeSession?.mode === 'independent' && activeSession?.status !== 'ended';

  if (isTeacher) {
    if (activeSession?.status === 'active') {
      sessionGateModal.hidden = true;
      return;
    }

    const isEnded = activeSession?.status === 'ended';
    const isScheduled = activeSession?.status === 'scheduled';
    if (sessionGateTitle) {
      sessionGateTitle.textContent = isEnded
        ? 'Урок завершено'
        : isScheduled
          ? 'Урок ще не розпочато'
          : 'Активний урок не запущено';
    }
    if (sessionGateGroup) {
      sessionGateGroup.textContent = activeSession?.group ? `Група: ${activeSession.group}` : '';
    }
    if (sessionGateTime) {
      sessionGateTime.textContent = activeSession?.scheduledAt
        ? `Час: ${formatDateTimeUk(activeSession.scheduledAt)}`
        : '';
    }
    if (sessionGateTopic) {
      sessionGateTopic.textContent = activeSession?.topic || '';
    }
    if (sessionGateDesc) {
      sessionGateDesc.textContent = isEnded
        ? 'Цю сесію завершено примусово. Щоб провести наступне заняття, запустіть його з Консолі вчителя.'
        : isScheduled
          ? 'Заплановане заняття запускається кнопкою «▶ Почати урок» у Консолі вчителя.'
          : 'Щоб почати урок, створіть або запустіть його у Консолі вчителя. Під час активної сесії оновлення сторінки не скине урок.';
    }
    if (sessionGateClassroom) sessionGateClassroom.hidden = true;
    if (sessionGateConsole) sessionGateConsole.hidden = true;
    if (sessionGateTeacherConsole) sessionGateTeacherConsole.hidden = false;
    if (sessionGateBreakLink) sessionGateBreakLink.hidden = false;
    sessionGateModal.hidden = false;
    return;
  }

  if (activeSession && (activeSession.status === 'active' || isIndependentOpen)) {
    sessionGateModal.hidden = true;
    return;
  }

  const isEnded = activeSession?.status === 'ended';
  if (sessionGateTitle) {
    sessionGateTitle.textContent = !activeSession
      ? 'Активного уроку зараз немає'
      : isEnded
        ? 'Урок завершено'
        : 'Очікування початку уроку';
  }
  if (sessionGateGroup) {
    sessionGateGroup.textContent = activeSession?.group ? `Група: ${activeSession.group}` : '';
  }
  if (sessionGateTime) {
    sessionGateTime.textContent = activeSession?.scheduledAt
      ? `Час: ${formatDateTimeUk(activeSession.scheduledAt)}`
      : '';
  }
  if (sessionGateTopic) {
    sessionGateTopic.textContent = activeSession?.topic || '';
  }
  if (sessionGateDesc) {
    sessionGateDesc.textContent = !activeSession
      ? 'Зараз немає активного уроку. Оберіть заняття або режим «Перерва» у Консолі учня.'
      : isEnded
        ? 'Викладач завершив це заняття. Завдання та матеріали перегляньте в Консолі учня або Класрумі.'
        : 'У режимі «Урок» заняття починається після запуску вчителем. Щойно вчитель розпочне урок, кабінет відкриється автоматично.';
  }
  if (sessionGateClassroom) {
    sessionGateClassroom.hidden = !activeSession?.classroomUrl;
    if (activeSession?.classroomUrl) sessionGateClassroom.href = activeSession.classroomUrl;
  }
  if (sessionGateConsole) sessionGateConsole.hidden = false;
  if (sessionGateTeacherConsole) sessionGateTeacherConsole.hidden = true;
  if (sessionGateBreakLink) sessionGateBreakLink.hidden = true;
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
  const canEndLesson = Boolean(isTeacher && activeSession && activeSession.status !== 'ended');

  if (btnSessionMode) {
    const modeMeta = SESSION_MODES[sessionMode] || SESSION_MODES.lesson;
    btnSessionMode.textContent = isTeacher ? `${modeMeta.label} ▾` : modeMeta.label;
    btnSessionMode.classList.toggle('is-active', sessionMode !== 'lesson');
  }

  modeOptBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.sessionMode === sessionMode);
  });

  if (sessionModeDivider) {
    sessionModeDivider.hidden = !canEndLesson;
  }
  if (btnEndLessonHud) {
    btnEndLessonHud.hidden = !canEndLesson;
  }
  updateLessonTimerBadge();

  if (stealthBadge) {
    stealthBadge.hidden = !stealth;
  }
  if (btnTeacherStealth) {
    const showStealthToggle = isTeacher && isFree;
    btnTeacherStealth.hidden = !showStealthToggle;
    btnTeacherStealth.classList.toggle('is-active', teacherStealthEnabled);
    btnTeacherStealth.setAttribute('aria-pressed', String(teacherStealthEnabled));
    btnTeacherStealth.textContent = teacherStealthEnabled ? '👁️ Показати аватар' : '👁️ Сховати аватар';
  }
  if (btnSpectateMenu) {
    btnSpectateMenu.hidden = !(isTeacher && sessionMode === 'independent');
    btnSpectateMenu.classList.toggle('is-active', Boolean(spectatingUid));
  }
  if (spectateBanner) {
    spectateBanner.hidden = !(isTeacher && sessionMode === 'independent' && spectatingUid);
  }
  updateTeacherPresenceIndicator();

  if (btnProjector) {
    btnProjector.hidden = !isTeacher || isBreak;
  }

  if (teacherClassMenuWrap) {
    teacherClassMenuWrap.hidden = !isTeacher;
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
    journalEndLessonBtn.hidden = !canEndLesson;
  }

  syncClassroomLinks();

  if (btnOverviewPreset) {
    btnOverviewPreset.hidden = !isTeacher && sessionMode === 'lesson';
  }

  if (btnMySeat) {
    btnMySeat.hidden = !showMySeat;
  }

  if (btnDeskPreset) {
    btnDeskPreset.hidden = !isTeacher;
  }

  if (btnRaiseHand) {
    btnRaiseHand.hidden = !hasAvatar || isTeacher || isBreak;
    btnRaiseHand.classList.toggle('is-active', userHandRaised);
    btnRaiseHand.setAttribute('aria-pressed', String(userHandRaised));
    btnRaiseHand.textContent = userHandRaised ? '👇 Опустити' : '✋ Рука';
  }

  const rtcSnap = webrtcState?.getSnapshot?.() || null;
  if (btnMicToggle) {
    const showMic = Boolean(hasAvatar && !stealth);
    btnMicToggle.hidden = !showMic;
    if (showMic) {
      const micOn = Boolean(rtcSnap?.micOn);
      const canSpeak = Boolean(rtcSnap?.canSpeak ?? (isTeacher || isFree));
      const invited = !isTeacher && sessionMode === 'lesson' && canSpeak && !micOn;
      btnMicToggle.classList.toggle('is-mic-on', micOn);
      btnMicToggle.classList.toggle('is-locked', !micOn && !canSpeak);
      btnMicToggle.classList.toggle('is-invited', invited);
      btnMicToggle.setAttribute('aria-pressed', String(micOn));
      btnMicToggle.textContent = micOn
        ? '🎙️ Ефір'
        : invited
          ? '🎤 Вам слово!'
          : canSpeak
            ? '🎤 Мікрофон'
            : '🔇 Мікрофон';
      btnMicToggle.title = micOn
        ? 'Вимкнути мікрофон (V)'
        : canSpeak
          ? 'Увімкнути мікрофон (V)'
          : 'У режимі «Урок» мікрофон вмикається після надання слова вчителем';
    }
  }
  if (voiceActivePill && voiceActiveNames) {
    const activeIds = Array.from(rtcSnap?.activeVoiceUids || []);
    const names = activeIds
      .map((uid) => {
        if (uid === userProfile?.uid) return 'Ви';
        return remotePresenceMap?.[uid]?.displayName || avatarsState?.getAvatar(uid)?.profile?.displayName || '';
      })
      .filter(Boolean);
    voiceActivePill.hidden = names.length === 0;
    voiceActiveNames.textContent = names.slice(0, 2).join(', ') + (names.length > 2 ? ` +${names.length - 2}` : '');
  }
  if (btnUnlockAudio) {
    btnUnlockAudio.hidden = !(Boolean(rtcSnap?.audioBlocked) || screenAudioBlocked);
  }

  if (btnReactionsMenu) {
    btnReactionsMenu.hidden = !hasAvatar || stealth;
  }
  if (hudReactions) {
    hudReactions.hidden = !hasAvatar || stealth;
  }

  if (btnCameraView) {
    btnCameraView.hidden = !isTeacher || !hasAvatar || stealth;
    const mode = controlsState?.getViewMode?.() || 'third';
    btnCameraView.textContent = mode === 'first' ? '👁️ Від 1-ї особи' : '🎥 Від 3-ї особи';
    btnCameraView.classList.toggle('is-active', mode === 'third');
  }

  if (btnTeacherWalk) {
    btnTeacherWalk.hidden = !canWalk || stealth;
    btnTeacherWalk.classList.toggle('is-active', isWalking);
    btnTeacherWalk.textContent = isWalking ? '🪑 Сісти' : '🚶 Ходити';
  }

  const isBoardMode = controlsState?.getActivePreset?.() === 'board';
  hudRoot?.classList.toggle('is-board-mode', isBoardMode);
}

function syncOccupiedSeatsMap() {
  occupiedSeats.clear();
  for (const demo of demoStudents) {
    if (demo?.seatId && demo?.profile?.uid) {
      occupiedSeats.set(demo.seatId, demo.profile.uid);
    }
  }
  for (const [seatId, info] of Object.entries(remoteSeatsMap || {})) {
    if (info?.uid && info.uid !== userProfile?.uid) {
      occupiedSeats.set(seatId, info.uid);
    }
  }
  if (userSeat && userProfile) {
    occupiedSeats.set(userSeat.id, userProfile.uid);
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
      const isStudent = userProfile.role !== 'teacher';
      const viewMode = isStudent ? 'third' : controlsState?.getViewMode?.() || 'first';
      avatar.setVisible(!isStealthTeacher() && (isStudent || viewMode !== 'first'));
    }
  }
}

function clearSpeaking() {
  if (speakingUid) {
    avatarsState?.getAvatar(speakingUid)?.setSpeaking(false);
    speakingUid = null;
  }
  if (userProfile?.role === 'teacher' && networkState?.isConnected?.()) {
    networkState.publishSessionRuntimePatch?.({ speakingUid: null });
  }
  webrtcState?.enforcePolicy?.();
  syncVoiceAvatarRings();
  persistRuntimeState();
  syncBoardAndMonitor();
}

function toggleDemoStudents(forceVal = null) {
  demoEnabled = typeof forceVal === 'boolean' ? forceVal : !demoEnabled;
  btnDemoStudents?.classList.toggle('is-active', demoEnabled);
  btnDemoStudents?.setAttribute('aria-pressed', String(demoEnabled));

  if (demoEnabled) {
    if (!demoStudents.length) {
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

  persistRuntimeState();
  syncBoardAndMonitor();
}

function toggleHandRaise() {
  if (!userProfile || userProfile.role === 'teacher') return;
  userHandRaised = !userHandRaised;
  avatarsState?.getAvatar(userProfile.uid)?.setHandRaised(userHandRaised);
  if (networkState?.isConnected?.()) {
    networkState.publishHandRaised?.(userHandRaised);
  }
  persistRuntimeState();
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

  const textbooksState = initTextbooks({
    onOpenChange: ({ isAnyOpen }) => {
      if (btnTextbooksModal) {
        btnTextbooksModal.classList.toggle('is-active', Boolean(isAnyOpen));
        btnTextbooksModal.setAttribute('aria-expanded', isAnyOpen ? 'true' : 'false');
      }
    }
  });

  btnTextbooksModal?.addEventListener('click', () => {
    closeCameraPopover();
    closeSessionModePopover();
    closeMoreMenu();
    closeBoardLinksModal();
    if (textbooksState.isOpen()) {
      textbooksState.closeAll();
    } else {
      textbooksState.openLibrary();
    }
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
      if ((userProfile?.role || requestedRole) === 'teacher' && networkState?.isConnected?.()) {
        const resId = updated?.activeResourceId || null;
        pendingLocalResId = resId;
        pendingLocalResAt = Date.now();
        const patch = { activeResourceId: resId };
        const resObj = resId ? (updated?.resources || []).find((r) => r.id === resId) : null;
        if (resObj && resObj.type === 'youtube') {
          patch.playback = {
            ...(updated?.playback && typeof updated.playback === 'object' ? updated.playback : {}),
            [resId]: { currentTime: 0, playing: true, updatedAt: Date.now() }
          };
        }
        networkState.publishSessionRuntimePatch?.(patch);
      }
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
    onPlaybackSync: (resourceId, entry) => {
      if ((userProfile?.role || requestedRole) === 'teacher' && networkState?.isConnected?.() && resourceId && entry) {
        networkState.publishSessionRuntimePatch?.({
          playback: {
            ...(activeSession?.playback && typeof activeSession.playback === 'object' ? activeSession.playback : {}),
            [resourceId]: entry
          }
        });
      }
    },
    onScreenAudioBlocked: (blocked) => {
      screenAudioBlocked = Boolean(blocked);
      updateHudControls();
      if (blocked) {
        controlsState?.showToast?.('🔇 Натисніть «🔊 Увімкнути звук класу», щоб чути трансляцію');
      }
    },
    cloudRtc: {
      onStartShare: (stream, title) => webrtcState?.startScreenShare?.(stream, title),
      onStopShare: () => webrtcState?.stopScreenShare?.()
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
    bookMeshes: roomData.bookMeshes,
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
    onOpenBook: (bookId) => {
      closeCameraPopover();
      closeSessionModePopover();
      closeMoreMenu();
      closeBoardLinksModal();
      textbooksState?.openBook?.(bookId);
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
      const prevSeat = userSeat;
      if (seat.role === 'student') lastStudentSeat = seat;
      applyUserSeat(seat);
      if (userProfile) {
        journalState.recordSeatVisit(seat, userProfile);
      }
      if (networkState?.isConnected?.()) {
        if (prevSeat?.id && prevSeat.id !== seat.id) {
          networkState.releaseSeat?.(prevSeat.id);
        }
        networkState.claimSeat?.(seat.id).then((res) => {
          if (res && !res.ok && userSeat?.id === seat.id) {
            controlsState.showToast('Це місце щойно зайняв інший учень');
            const fallback =
              (prevSeat && !occupiedSeats.has(prevSeat.id) ? prevSeat : null) ||
              (roomData.seats || []).find((s) => s.role === 'student' && !occupiedSeats.has(s.id));
            if (fallback) {
              if (fallback.role === 'student') lastStudentSeat = fallback;
              applyUserSeat(fallback);
              controlsState.sitAtSeat(fallback);
              networkState.claimSeat?.(fallback.id);
            } else {
              applyUserSeat(null);
            }
          } else {
            networkState.publishPresence?.({ seatId: seat.id, walkPos: null });
          }
        });
      }
      persistRuntimeState();
      persistTabViewState();
      updateHudControls();
      syncBoardAndMonitor();
      return { ok: true };
    },
    onStandUp: () => {
      const prevSeatId = userSeat?.id || null;
      applyUserSeat(null);
      if (networkState?.isConnected?.()) {
        if (prevSeatId) networkState.releaseSeat?.(prevSeatId);
        networkState.publishPresence?.({
          seatId: controlsState?.isWalkingMode?.() ? '__walking__' : null
        });
      }
      persistRuntimeState();
      persistTabViewState();
      updateHudControls();
    },
    onWalkMove: (x, z, yaw, isMoving) => {
      if (!userProfile) return;
      const avatar = avatarsState?.getAvatar(userProfile.uid);
      if (!avatar) return;
      avatar.setPosition(x, 0, z, yaw);
      avatar.setWalking(isMoving);
      if (networkState?.isConnected?.() && !isStealthTeacher()) {
        const now = Date.now();
        if (!isMoving || now - lastWalkPublishAt >= 100) {
          lastWalkPublishAt = now;
          networkState.publishWalkPosition?.(x, z, yaw, '__walking__');
        }
      }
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
          persistRuntimeState();
          persistTabViewState();
          updateHudControls();
          return true;
        }
      }
      updateHudControls();
      return false;
    },
    onPresetChange: () => {
      persistTabViewState();
      updateHudControls();
      projectorState?.updateCss3dInteractivity?.();
    },
    onViewModeChange: (viewMode) => {
      if (userProfile) {
        const avatar = avatarsState?.getAvatar(userProfile.uid);
        const isStudent = userProfile.role !== 'teacher';
        avatar?.setVisible(!awaitingSeatSelection && !isStealthTeacher() && (isStudent || viewMode !== 'first'));
      }
      persistTabViewState();
      updateHudControls();
    },
    onBoardFocusChange: (focused) => {
      if (!userProfile) return;
      const avatar = avatarsState?.getAvatar(userProfile.uid);
      if (!avatar) return;
      if (focused) {
        avatar.setVisible(false);
      } else {
        const isStudent = userProfile.role !== 'teacher';
        const vm = isStudent ? 'third' : controlsState?.getViewMode?.() || 'first';
        avatar.setVisible(!awaitingSeatSelection && !isStealthTeacher() && (isStudent || vm !== 'first'));
      }
    },
    onAvatarClick: (uid) => toggleSpeakForStudent(uid),
    toggleLightZone: (zone) => {
      const next = roomData.toggleLightZone?.(zone);
      renderer.shadowMap.needsUpdate = true;
      if (userProfile?.role === 'teacher' && networkState?.isConnected?.() && roomData?.lightState) {
        networkState.publishSessionRuntimePatch?.({
          lights: { ...roomData.lightState }
        });
      }
      persistRuntimeState();
      return next;
    },
    chalkboardMesh: roomData.chalkboardMesh,
    projectionScreenMesh: roomData.projectionScreenMesh
  });

  networkState = initNetwork();

  webrtcState = initWebRtc({
    getMyUid: () => networkState?.getAuthUid?.() || userProfile?.uid || null,
    getRole: () => userProfile?.role || requestedRole,
    getMode: () => sessionMode,
    isStealth: () => isStealthTeacher(),
    getSpeakingUid: () => speakingUid,
    isConnected: () => Boolean(networkState?.isConnected?.()),
    sfuWorkerUrl: isCloudMode ? SFU_WORKER_URL : '',
    getIdToken: () => getAuthIdToken(),
    sendSignal: (toUid, payload) => networkState?.sendWebRtcSignal?.(toUid, payload),
    publishVoiceState: (st) => networkState?.publishVoiceState?.(st),
    publishScreenShareMeta: (meta) => networkState?.publishScreenShareMeta?.(meta),
    onRemoteScreenStream: (stream, opts) => {
      projectorState?.setRemoteScreenStream?.(stream, opts);
      controlsState?.showToast?.('Викладач демонструє екран (натисніть ⤢, щоб розгорнути)');
    },
    onRemoteScreenClear: () => {
      projectorState?.clearRemoteScreenStream?.();
      controlsState?.showToast?.('Викладач завершив демонстрацію екрана');
    },
    onStateChange: () => {
      updateHudControls();
      syncVoiceAvatarRings();
      syncBoardAndMonitor();
    },
    showToast: (msg) => controlsState?.showToast?.(msg)
  });

  function enterTeacherWalking(spotOverride = null, { notify = true } = {}) {
    const prevSeatId = userSeat?.id || null;
    applyUserSeat(null);
    const defaultSpot = roomData.teacherStandSpot || { x: -1.12, z: -2.15, lookAt: { x: 0.4, y: 1.4, z: 0.6 } };
    const spot = spotOverride && typeof spotOverride.x === 'number' && typeof spotOverride.z === 'number'
      ? {
          x: spotOverride.x,
          z: spotOverride.z,
          yaw: typeof spotOverride.yaw === 'number' ? spotOverride.yaw : 0
        }
      : defaultSpot;
    const avatar = userProfile ? avatarsState?.getAvatar(userProfile.uid) : null;
    const initYaw =
      typeof spot.yaw === 'number'
        ? spot.yaw
        : spot.lookAt
          ? Math.atan2(spot.lookAt.x - spot.x, spot.lookAt.z - spot.z)
          : 0;
    if (avatar) {
      avatar.setSeated(false);
      avatar.setPosition(spot.x, 0, spot.z, initYaw);
      avatar.setVisible((controlsState?.getViewMode?.() || 'first') !== 'first');
    }
    controlsState.startWalking(spot);
    if (notify) {
      controlsState.showToast('Ходьба по кабінету: WASD або клік по підлозі');
    }
    if (networkState?.isConnected?.() && !isStealthTeacher()) {
      if (prevSeatId) networkState.releaseSeat?.(prevSeatId);
      networkState.publishPresence?.({
        seatId: '__walking__',
        walkPos: { x: spot.x, z: spot.z, yaw: initYaw }
      });
    }
    persistRuntimeState();
    persistTabViewState();
    updateHudControls();
  }

  function applyTeacherStealthState() {
    if (!userProfile || userProfile.role !== 'teacher') return;
    const avatar = avatarsState?.getAvatar(userProfile.uid);
    const stealth = isStealthTeacher();
    if (stealth) {
      const prevSeatId = userSeat?.id || null;
      applyUserSeat(null);
      controlsState.stopWalking();
      if (avatar) {
        avatar.setVisible(false);
        avatar.setNameplateVisible(false);
      }
      controlsState.setPreset('overview');
      if (networkState?.isConnected?.() && prevSeatId) {
        networkState.releaseSeat?.(prevSeatId);
      }
    } else {
      if (userProfile.teacherEntryMode === 'stand') {
        enterTeacherWalking();
      } else {
        const teacherSeat = (roomData.seats || []).find((s) => s.role === 'teacher');
        if (teacherSeat) {
          applyUserSeat(teacherSeat);
          controlsState.sitAtSeat(teacherSeat);
          if (networkState?.isConnected?.()) {
            networkState.claimSeat?.(teacherSeat.id);
          }
        }
      }
    }
    if (networkState?.isConnected?.()) {
      networkState.publishPresence?.({
        stealth,
        seatId: stealth
          ? null
          : userSeat?.id || (controlsState?.isWalkingMode?.() ? '__walking__' : null)
      });
      networkState.publishSessionRuntimePatch?.({
        teacherPresence: {
          inRoom: true,
          stealth,
          mode: sessionMode,
          updatedAt: Date.now()
        }
      });
    }
    webrtcState?.enforcePolicy?.();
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

    const runtimeKey = getRuntimeKey();
    const runtime = runtimeKey ? getSessionRuntime(runtimeKey) : null;
    const tabView = runtimeKey ? readTabViewSnapshot(runtimeKey) : null;

    isRestoringRuntime = true;
    try {
      userProfile = { ...profile, role: requestedRole };

      if (runtime?.lights) {
        roomData.setLightZones?.(runtime.lights);
        renderer.shadowMap.needsUpdate = true;
      }

      if (userProfile.role === 'teacher' && runtime?.demoEnabled && !demoEnabled) {
        toggleDemoStudents(true);
      }

      if (userProfile.role === 'teacher') {
        userHandRaised = false;
      } else if (runtime?.handsByUid && typeof runtime.handsByUid[userProfile.uid] === 'boolean') {
        userHandRaised = runtime.handsByUid[userProfile.uid];
      }

      const avatar = avatarsState.spawnAvatar(userProfile);
      avatar.setHandRaised(userHandRaised);
      avatar.setNameplateVisible(false);

      let alreadyJoinedInTab = false;
      const joinedKey = getTabJoinedKey(runtimeKey, userProfile.uid);
      try {
        alreadyJoinedInTab = sessionStorage.getItem(joinedKey) === '1';
        sessionStorage.setItem(joinedKey, '1');
      } catch {
        alreadyJoinedInTab = false;
      }

      journalState.upsertAttendee({
        uid: userProfile.uid,
        fullName: userProfile.displayName || 'Вчитель',
        role: userProfile.role,
        recordEvent: !alreadyJoinedInTab
      });

      const savedSeatId = runtime?.seatsByUid?.[userProfile.uid] || null;
      const savedWalk = runtime?.walkPosByUid?.[userProfile.uid] || null;

      if (userProfile.role === 'teacher') {
        if (!tabView?.controls?.viewMode) {
          controlsState.setViewMode('third');
        }
        if (isStealthTeacher()) {
          applyTeacherStealthState();
        } else if (savedSeatId === '__walking__' || (!savedSeatId && userProfile.teacherEntryMode === 'stand')) {
          enterTeacherWalking(savedWalk, { notify: !savedSeatId });
          if (!alreadyJoinedInTab) {
            journalState.recordSeatVisit({ id: 'stand-teacher', label: 'Біля столу учителя', role: 'teacher' }, userProfile);
          }
        } else {
          const teacherSeat =
            (savedSeatId && (roomData.seats || []).find((s) => s.id === savedSeatId && s.role === 'teacher')) ||
            (roomData.seats || []).find((s) => s.role === 'teacher');
          if (teacherSeat) {
            applyUserSeat(teacherSeat);
            controlsState.sitAtSeat(teacherSeat);
            if (!alreadyJoinedInTab) {
              journalState.recordSeatVisit(teacherSeat, userProfile);
            }
          }
        }
      } else {
        controlsState.stopWalking();
        controlsState.setViewMode('third');
        if (userSeat && userSeat.role === 'teacher') {
          applyUserSeat(null);
        }
        const canWalkStudent = sessionMode === 'independent' || sessionMode === 'break';
        if (savedSeatId === '__walking__' && canWalkStudent) {
          enterTeacherWalking(savedWalk, { notify: false });
        } else {
          const mustPickSeat = isCloudMode && !alreadyJoinedInTab;
          let targetSeat =
            !mustPickSeat && savedSeatId && savedSeatId !== '__walking__'
              ? (roomData.seats || []).find((s) => s.id === savedSeatId && s.role === 'student' && !occupiedSeats.has(s.id))
              : null;
          if (!mustPickSeat && !targetSeat && userSeat && userSeat.role === 'student' && !occupiedSeats.has(userSeat.id)) {
            targetSeat = userSeat;
          }
          if (targetSeat) {
            awaitingSeatSelection = false;
            lastStudentSeat = targetSeat;
            applyUserSeat(targetSeat);
            controlsState.sitAtSeat(targetSeat);
            if (!alreadyJoinedInTab) {
              journalState.recordSeatVisit(targetSeat, userProfile);
            }
          } else {
            awaitingSeatSelection = true;
            if (userSeat) applyUserSeat(null);
            avatar.setVisible(false);
            controlsState.setPreset('overview');
          }
        }
      }

      if (userProfile.role === 'teacher' && runtime?.speakingUid) {
        const spAvatar = avatarsState?.getAvatar(runtime.speakingUid);
        if (spAvatar) {
          speakingUid = runtime.speakingUid;
          spAvatar.setSpeaking(true);
        }
      } else if (userProfile.role !== 'teacher' && speakingUid) {
        clearSpeaking();
      }

      updateSessionGate();
      if (activeSession) {
        projectorState?.syncFromSession(activeSession, { isInitial: true });
      }
      if (tabView?.controls && userProfile.role === 'teacher') {
        controlsState?.restoreViewSnapshot?.(tabView.controls);
      } else if (userProfile.role !== 'teacher') {
        controlsState?.setViewMode?.('third');
      }
      if (tabView?.projector) {
        projectorState?.restorePersistenceSnapshot?.(tabView.projector);
      }
      const isStudent = userProfile.role !== 'teacher';
      const vm = isStudent ? 'third' : controlsState?.getViewMode?.() || 'first';
      const isBoardFocus = controlsState?.getActivePreset?.() === 'board';
      avatar.setVisible(!awaitingSeatSelection && !isStealthTeacher() && !isBoardFocus && (isStudent || vm !== 'first'));
    } finally {
      isRestoringRuntime = false;
    }

    persistRuntimeState();
    persistTabViewState();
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
      spectatePopover &&
      !spectatePopover.hidden &&
      !e.target.closest('#spectate-popover, #btn-spectate-menu')
    ) {
      spectatePopover.hidden = true;
      btnSpectateMenu?.setAttribute('aria-expanded', 'false');
    }
    if (
      classPopover &&
      !classPopover.hidden &&
      !e.target.closest('#class-popover, #btn-class-menu')
    ) {
      classPopover.hidden = true;
      btnClassMenu?.setAttribute('aria-expanded', 'false');
    }
    if (
      reactionsPopover &&
      !reactionsPopover.hidden &&
      !e.target.closest('#reactions-popover, #btn-reactions-menu')
    ) {
      reactionsPopover.hidden = true;
      btnReactionsMenu?.setAttribute('aria-expanded', 'false');
    }
    if (
      hudSecondaryActions?.classList.contains('is-open') &&
      !e.target.closest('#hud-secondary-actions, #btn-more-menu')
    ) {
      closeMoreMenu();
    }
  });
  btnCameraView?.addEventListener('click', () => {
    if ((userProfile?.role || requestedRole) !== 'teacher') return;
    const next = controlsState.getViewMode() === 'first' ? 'third' : 'first';
    controlsState.setViewMode(next);
  });

  function setClassroomMode(nextMode, { persistToSession = true, notify = true } = {}) {
    const prev = sessionMode;
    sessionMode = normalizeSessionMode(nextMode);

    if (sessionMode === 'lesson') {
      teacherStealthEnabled = false;
      spectatingUid = null;
    } else if (sessionMode !== 'independent') {
      spectatingUid = null;
    }

    if (persistToSession && activeSession) {
      pendingLocalMode = sessionMode;
      pendingLocalModeAt = Date.now();
      const updated = setSessionMode(activeSession.id, sessionMode);
      if (updated) activeSession = updated;
      if ((userProfile?.role || requestedRole) === 'teacher' && networkState?.isConnected?.()) {
        const modePatch = { mode: sessionMode };
        if (sessionMode === 'break') {
          modePatch.activeResourceId = null;
          pendingLocalResId = null;
          pendingLocalResAt = Date.now();
        }
        networkState.publishSessionRuntimePatch?.(modePatch);
      }
    }

    if (sessionMode === 'break') {
      projectorState?.stopLocalProjection?.();
    }

    if (
      sessionMode === 'lesson' &&
      userProfile?.role === 'student' &&
      !awaitingSeatSelection &&
      (controlsState.isWalkingMode() || !userSeat || controlsState.getActivePreset?.() === 'overview')
    ) {
      const seat =
        userSeat || lastStudentSeat || (roomData.seats || []).find((s) => s.role === 'student' && !occupiedSeats.has(s.id));
      if (seat) {
        lastStudentSeat = seat;
        applyUserSeat(seat);
        controlsState.setViewMode('third');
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
    webrtcState?.enforcePolicy?.();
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

      let effectiveSession = session;
      let targetMode = normalizeSessionMode(session.mode);
      if (pendingLocalMode && Date.now() - pendingLocalModeAt < 3500) {
        if (targetMode === pendingLocalMode) {
          pendingLocalMode = null;
        } else {
          targetMode = pendingLocalMode;
          effectiveSession = { ...effectiveSession, mode: targetMode };
        }
      } else {
        pendingLocalMode = null;
      }

      if (pendingLocalResId !== undefined && Date.now() - pendingLocalResAt < 3500) {
        const remoteResId = session.activeResourceId || null;
        if (remoteResId === pendingLocalResId) {
          pendingLocalResId = undefined;
        } else {
          effectiveSession = { ...effectiveSession, activeResourceId: pendingLocalResId };
        }
      } else {
        pendingLocalResId = undefined;
      }

      activeSession = effectiveSession;
      if (!isInitial && targetMode !== sessionMode) {
        setClassroomMode(targetMode, { persistToSession: false, notify: true });
      } else {
        sessionMode = targetMode;
      }

      projectorState?.syncFromSession(effectiveSession, { isInitial });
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

  function openEndLessonModal() {
    if (!activeSession || userProfile?.role !== 'teacher') return;
    if (endLessonModal) {
      endLessonModal.hidden = false;
    } else {
      executeForceEndLesson();
    }
  }

  function closeEndLessonModal() {
    if (endLessonModal) endLessonModal.hidden = true;
  }

  function executeForceEndLesson() {
    if (!activeSession || userProfile?.role !== 'teacher') return;
    const endedId = activeSession.id;
    const updated = forceEndSession(endedId);
    if (updated) activeSession = updated;
    clearTabPersistence(endedId);
    projectorState?.stopAllForClass();
    closeEndLessonModal();
    updateSessionGate();
    updateHudControls();
    syncBoardAndMonitor();
    controlsState.showToast('Урок завершено примусово');
  }

  btnEndLessonHud?.addEventListener('click', () => {
    closeSessionModePopover();
    openEndLessonModal();
  });

  journalEndLessonBtn?.addEventListener('click', () => {
    journalState?.closeModal?.();
    openEndLessonModal();
  });

  endLessonClose?.addEventListener('click', closeEndLessonModal);
  endLessonCancel?.addEventListener('click', closeEndLessonModal);
  endLessonModal?.addEventListener('click', (e) => {
    if (e.target === endLessonModal) closeEndLessonModal();
  });
  endLessonConfirm?.addEventListener('click', executeForceEndLesson);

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
        if (networkState?.isConnected?.()) {
          networkState.claimSeat?.(targetSeat.id).then((res) => {
            if (!res || res.ok) {
              networkState.publishPresence?.({ seatId: targetSeat.id, walkPos: null });
            }
          });
        }
        persistRuntimeState();
        persistTabViewState();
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
      persistTabViewState();
      updateHudControls();
    }
  });
  document.querySelectorAll('[data-react]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!userProfile || isStealthTeacher()) return;
      avatarsState?.getAvatar(userProfile.uid)?.triggerReaction(btn.dataset.react);
      networkState?.publishReaction?.(btn.dataset.react);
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
  btnMicToggle?.addEventListener('click', () => {
    if (!userProfile || isStealthTeacher()) return;
    webrtcState?.toggleMic?.();
  });
  btnUnlockAudio?.addEventListener('click', () => {
    webrtcState?.unlockAudio?.();
    projectorState?.unmuteRemoteScreen?.();
    screenAudioBlocked = false;
    updateHudControls();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCameraPopover();
      closeSessionModePopover();
      closeMoreMenu();
      if (endLessonModal && !endLessonModal.hidden) {
        closeEndLessonModal();
        return;
      }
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
      persistTabViewState();
      updateHudControls();
    }
  });

  function syncRemoteAvatarsFromPresence(presenceObj) {
    remotePresenceMap = presenceObj || {};
    const activeUids = new Set();

    for (const [uid, entry] of Object.entries(remotePresenceMap)) {
      if (!uid || uid === userProfile?.uid) continue;
      if (!entry || entry.stealth || !entry.avatar) continue;
      activeUids.add(uid);

      const remoteProf = normalizeProfile({
        ...(entry.avatar || {}),
        uid,
        displayName: entry.displayName || entry.avatar?.displayName || 'Учасник',
        role: entry.role === 'teacher' ? 'teacher' : 'student'
      });
      const sig = JSON.stringify({
        displayName: remoteProf.displayName,
        role: remoteProf.role,
        gender: remoteProf.gender,
        ageGroup: remoteProf.ageGroup,
        faceShape: remoteProf.faceShape,
        chinShape: remoteProf.chinShape,
        eyeStyle: remoteProf.eyeStyle,
        eyeColor: remoteProf.eyeColor,
        browStyle: remoteProf.browStyle,
        noseStyle: remoteProf.noseStyle,
        mouthStyle: remoteProf.mouthStyle,
        skinColor: remoteProf.skinColor,
        outfitStyle: remoteProf.outfitStyle,
        bottomStyle: remoteProf.bottomStyle,
        shoeStyle: remoteProf.shoeStyle,
        topColor: remoteProf.topColor,
        pantsColor: remoteProf.pantsColor,
        shoeColor: remoteProf.shoeColor,
        hairStyle: remoteProf.hairStyle,
        hairColor: remoteProf.hairColor,
        facialHair: remoteProf.facialHair,
        glasses: remoteProf.glasses,
        hat: remoteProf.hat,
        extraAccessory: remoteProf.extraAccessory,
        accessoryColor: remoteProf.accessoryColor
      });

      let av = avatarsState?.getAvatar(uid);
      const isNewSpawn = !av || av._remoteSig !== sig;
      if (isNewSpawn) {
        if (av) avatarsState.removeAvatar(uid);
        av = avatarsState.spawnAvatar(remoteProf);
        av._remoteSig = sig;
      }
      remoteAvatarUids.add(uid);

      if (entry.seatId && entry.seatId !== '__walking__') {
        const seatObj = (roomData.seats || []).find((s) => s.id === entry.seatId);
        if (seatObj) {
          networkState?.clearRemoteWalkTarget?.(uid);
          av.setSeated(true, seatObj);
          av.setWalking(false);
        }
      } else if (entry.walkPos && typeof entry.walkPos.x === 'number' && typeof entry.walkPos.z === 'number') {
        av.setSeated(false);
        if (isNewSpawn) {
          av.setPosition(entry.walkPos.x, 0, entry.walkPos.z, entry.walkPos.yaw || 0);
        } else {
          networkState?.setRemoteWalkTarget?.(
            uid,
            entry.walkPos.x,
            entry.walkPos.z,
            entry.walkPos.yaw || 0,
            av
          );
        }
      } else {
        networkState?.clearRemoteWalkTarget?.(uid);
        av.setSeated(false);
      }

      av.setVisible(true);
      av.setHandRaised(Boolean(remoteHandsMap?.[uid]?.raised));

      const reactEmoji = entry.reaction?.emoji || entry.reaction?.type;
      if (reactEmoji && entry.reaction?.ts) {
        const prevTs = lastReactionTsByUid.get(uid) || 0;
        if (entry.reaction.ts > prevTs && Date.now() - entry.reaction.ts < 8000) {
          lastReactionTsByUid.set(uid, entry.reaction.ts);
          av.triggerReaction?.(reactEmoji);
        }
      }
    }

    for (const uid of Array.from(remoteAvatarUids)) {
      if (!activeUids.has(uid)) {
        avatarsState?.removeAvatar(uid);
        networkState?.clearRemoteWalkTarget?.(uid);
        remoteAvatarUids.delete(uid);
      }
    }
    syncVoiceAvatarRings();
  }

  function renderSeatPicker() {
    if (!seatPickerGrid) return;
    syncOccupiedSeatsMap();
    const studentSeats = (roomData.seats || []).filter((s) => s.role === 'student');
    seatPickerGrid.innerHTML = '';
    for (const seat of studentSeats) {
      const occUid = occupiedSeats.get(seat.id) || null;
      const isOccupied = Boolean(occUid && occUid !== userProfile?.uid);
      const occName = isOccupied
        ? remoteSeatsMap?.[seat.id]?.displayName ||
          remotePresenceMap?.[occUid]?.displayName ||
          'Зайнято'
        : 'Вільно';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `seat-pick-btn${isOccupied ? ' is-occupied' : ''}`;
      btn.disabled = isOccupied;
      const title = document.createElement('span');
      title.textContent = seat.label || seat.id;
      const sub = document.createElement('small');
      sub.textContent = isOccupied ? `⚪ ${occName}` : '🟢 Вільно';
      btn.append(title, sub);
      btn.addEventListener('click', async () => {
        if (isOccupied) return;
        btn.disabled = true;
        if (networkState?.isConnected?.()) {
          const res = await networkState.claimSeat?.(seat.id);
          if (res && !res.ok) {
            controlsState?.showToast?.(res.reason || '⛔ Це місце щойно зайняли — оберіть інше');
            renderSeatPicker();
            return;
          }
          await networkState.publishPresence?.({ seatId: seat.id, walkPos: null });
        }
        awaitingSeatSelection = false;
        lastStudentSeat = seat;
        applyUserSeat(seat);
        controlsState?.setViewMode?.('third');
        controlsState?.sitAtSeat?.(seat);
        if (userProfile) {
          journalState.recordSeatVisit(seat, userProfile);
        }
        if (seatPickerModal) seatPickerModal.hidden = true;
        persistRuntimeState();
        persistTabViewState();
        updateHudControls();
        syncBoardAndMonitor();
        controlsState?.showToast?.(`🪑 Ви зайняли: ${seat.label || seat.id}`);
      });
      seatPickerGrid.appendChild(btn);
    }
  }

  function openSeatPicker() {
    if (!seatPickerModal || userProfile?.role === 'teacher') return;
    renderSeatPicker();
    seatPickerModal.hidden = false;
  }

  function closeSeatPicker() {
    if (seatPickerModal) seatPickerModal.hidden = true;
  }

  function renderSpectatePopover() {
    if (!spectatePopover) return;
    const students = Object.entries(remotePresenceMap || {})
      .filter(([uid, entry]) => uid !== userProfile?.uid && entry && entry.role !== 'teacher' && !entry.stealth);
    spectatePopover.innerHTML = '';
    if (!students.length) {
      const empty = document.createElement('div');
      empty.className = 'session-mode-hint';
      empty.style.cssText = 'padding:8px 10px;font-size:12px;opacity:.75;';
      empty.textContent = 'Немає учнів онлайн';
      spectatePopover.appendChild(empty);
      return;
    }
    for (const [uid, entry] of students) {
      const vs = entry.viewState || null;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hud-btn mode-opt-btn spectate-student-btn${spectatingUid === uid ? ' is-active' : ''}`;
      const nameEl = document.createElement('span');
      nameEl.textContent = `👁️ ${entry.displayName || 'Учень'}`;
      const subEl = document.createElement('small');
      if (vs?.activeResTitle) {
        subEl.textContent = `📖 ${vs.activeResTitle}`;
      } else if (entry.seatId === '__walking__' || vs?.isWalking) {
        subEl.textContent = '🚶 Ходить по кабінету';
      } else {
        const seatLabel = (roomData.seats || []).find((s) => s.id === entry.seatId)?.label;
        subEl.textContent = seatLabel ? `🪑 ${seatLabel}` : '👀 У кабінеті';
      }
      btn.append(nameEl, subEl);
      btn.addEventListener('click', () => {
        spectatingUid = uid;
        spectatePopover.hidden = true;
        btnSpectateMenu?.setAttribute('aria-expanded', 'false');
        if (classPopover) classPopover.hidden = true;
        btnClassMenu?.setAttribute('aria-expanded', 'false');
        updateSpectateBanner();
        updateHudControls();
        controlsState?.showToast?.(`🕵️ Секретне спостереження: ${entry.displayName || 'Учень'} (учень не знає)`);
      });
      spectatePopover.appendChild(btn);
    }
  }

  function updateSpectateBanner() {
    if (!spectateBanner || !spectateBannerText || !spectateOpenResBtn) return;
    if (!spectatingUid || userProfile?.role !== 'teacher' || sessionMode !== 'independent') {
      spectateBanner.hidden = true;
      return;
    }
    const entry = remotePresenceMap?.[spectatingUid];
    if (!entry) {
      spectateBannerText.textContent = '👁️ Учень вийшов із кабінету';
      spectateOpenResBtn.hidden = true;
      return;
    }
    const vs = entry.viewState || null;
    const statusText = vs?.activeResTitle
      ? ` · дивиться: ${vs.activeResTitle}`
      : vs?.isWalking || entry.seatId === '__walking__'
        ? ' · ходить по класу'
        : '';
    spectateBannerText.textContent = `🕵️ ${entry.displayName || 'Учень'}${statusText}`;
    spectateOpenResBtn.hidden = !vs?.activeResId;
  }

  function applySpectateCameraTick() {
    if (!spectatingUid || userProfile?.role !== 'teacher' || sessionMode !== 'independent') return;
    const entry = remotePresenceMap?.[spectatingUid];
    const vs = entry?.viewState;
    if (!vs) return;
    if (
      typeof vs.px === 'number' &&
      typeof vs.py === 'number' &&
      typeof vs.pz === 'number' &&
      typeof vs.tx === 'number' &&
      typeof vs.ty === 'number' &&
      typeof vs.tz === 'number'
    ) {
      camera.position.lerp(new THREE.Vector3(vs.px, vs.py, vs.pz), 0.14);
      controlsState.controls.target.lerp(new THREE.Vector3(vs.tx, vs.ty, vs.tz), 0.14);
      controlsState.controls.update();
    }
  }

  btnTeacherStealth?.addEventListener('click', () => {
    if (userProfile?.role !== 'teacher' || sessionMode === 'lesson') return;
    teacherStealthEnabled = !teacherStealthEnabled;
    applyTeacherStealthState();
    controlsState?.showToast?.(
      teacherStealthEnabled
        ? '👁️ Ваш аватар приховано від учнів'
        : '🟢 Ваш аватар знову видно учням'
    );
  });

  btnClassMenu?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!classPopover) return;
    closeSessionModePopover();
    const willOpen = classPopover.hidden;
    classPopover.hidden = !willOpen;
    btnClassMenu.setAttribute('aria-expanded', String(willOpen));
    if (!willOpen && spectatePopover) {
      spectatePopover.hidden = true;
      btnSpectateMenu?.setAttribute('aria-expanded', 'false');
    }
  });

  btnReactionsMenu?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!reactionsPopover) return;
    closeCameraPopover();
    const willOpen = reactionsPopover.hidden;
    reactionsPopover.hidden = !willOpen;
    btnReactionsMenu.setAttribute('aria-expanded', String(willOpen));
  });

  reactionsPopover?.addEventListener('click', (e) => {
    if (e.target.closest('[data-react]')) {
      reactionsPopover.hidden = true;
      btnReactionsMenu?.setAttribute('aria-expanded', 'false');
    }
  });

  btnSpectateMenu?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (userProfile?.role !== 'teacher' || sessionMode !== 'independent' || !spectatePopover) return;
    const willOpen = spectatePopover.hidden;
    if (willOpen) renderSpectatePopover();
    spectatePopover.hidden = !willOpen;
    btnSpectateMenu.setAttribute('aria-expanded', String(willOpen));
  });

  spectateExitBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    spectatingUid = null;
    updateSpectateBanner();
    updateHudControls();
    controlsState?.showToast?.('Вихід із режиму спостереження');
  });

  spectateOpenResBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const entry = spectatingUid ? remotePresenceMap?.[spectatingUid] : null;
    const resId = entry?.viewState?.activeResId;
    if (!resId || !activeSession) return;
    const res = (activeSession.resources || []).find((r) => r.id === resId);
    if (res) {
      projectorState?.openLocalResource?.(res);
    }
  });

  btnStudentConsole?.addEventListener('click', async (e) => {
    e.preventDefault();
    const roomKey = getRuntimeKey();
    if (userSeat?.id && networkState?.isConnected?.()) {
      await networkState.releaseSeat?.(userSeat.id);
    }
    if (roomKey && userProfile?.uid) {
      try {
        sessionStorage.removeItem(getTabJoinedKey(roomKey, userProfile.uid));
      } catch {
        // ігноруємо
      }
      const prevRt = getSessionRuntime(roomKey) || {};
      const nextSeats = { ...(prevRt.seatsByUid || {}) };
      delete nextSeats[userProfile.uid];
      saveSessionRuntime(roomKey, { seatsByUid: nextSeats });
    }
    if (roomKey) {
      clearTabPersistence(roomKey);
    }
    webrtcState?.dispose?.();
    networkState?.disconnectRoom?.();
    unsubCloudSessions?.();
    window.location.href = './index.html';
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Escape' && spectatingUid) {
      spectatingUid = null;
      updateSpectateBanner();
      updateHudControls();
      controlsState?.showToast?.('Вихід із режиму спостереження');
      return;
    }
    if (e.code === 'KeyV' && userProfile && !isStealthTeacher()) {
      webrtcState?.toggleMic?.();
    }
  });

  function syncRemoteRuntimeFromSession(sessionObj) {
    if (!sessionObj) return;
    if (sessionObj.lights) {
      const cur = roomData?.lightState || {};
      if (
        Boolean(cur.front) !== Boolean(sessionObj.lights.front) ||
        Boolean(cur.back) !== Boolean(sessionObj.lights.back)
      ) {
        roomData.setLightZones?.(sessionObj.lights);
        renderer.shadowMap.needsUpdate = true;
      }
    }

    const nextSpeaking = sessionObj.speakingUid || null;
    if (nextSpeaking !== speakingUid) {
      const wasMine = speakingUid === userProfile?.uid;
      speakingUid = nextSpeaking;
      if (
        userProfile?.role === 'student' &&
        sessionMode === 'lesson' &&
        speakingUid === userProfile.uid &&
        lastKnownSpeakingUid !== userProfile.uid
      ) {
        controlsState?.showToast?.('🎤 Вам надано слово! Натисніть «Мікрофон» (або V)');
      } else if (wasMine && !speakingUid && userProfile?.role === 'student') {
        controlsState?.showToast?.('🔇 Вчитель завершив ваш виступ');
      }
      lastKnownSpeakingUid = speakingUid;
      webrtcState?.enforcePolicy?.();
      syncVoiceAvatarRings();
      updateHudControls();
    }

    if (userProfile?.role === 'student' && sessionMode === 'lesson' && sessionObj.playback && sessionObj.activeResourceId) {
      const entry = sessionObj.playback[sessionObj.activeResourceId];
      if (entry) {
        projectorState?.applyRemotePlayback?.(sessionObj.activeResourceId, entry);
      }
    }

    if ('teacherPresence' in sessionObj) {
      remoteTeacherPresence = sessionObj.teacherPresence || null;
      updateTeacherPresenceIndicator();
    }
    syncBoardAndMonitor();
  }

  async function connectCloudRoom() {
    if (!isCloudMode || !cloudAuthUser || !userProfile) return;
    const roomKey = getRuntimeKey();
    if (!roomKey) return;
    if (cloudRoomConnectedKey === roomKey && networkState?.isConnected?.()) return;

    cloudRoomConnectedKey = roomKey;
    journalState.setCloudHandlers({
      onMetaChange: (meta) => networkState?.publishJournalMeta?.(meta),
      onUpsertEntry: (uid, entry) => networkState?.publishJournalEntry?.(uid, entry),
      onRemoveEntry: (uid) => networkState?.removeCloudJournalEntry?.(uid)
    });

    const initialSeatId = userSeat?.id || (controlsState?.isWalkingMode?.() ? '__walking__' : null);
    await networkState.connectRoom({
      roomKey,
      profile: userProfile,
      initialSeatId,
      initialStealth: isStealthTeacher(),
      initialHandRaised: Boolean(userHandRaised),
      onPresenceMap: (presenceObj) => {
        syncRemoteAvatarsFromPresence(presenceObj);
        webrtcState?.syncOnlinePeers?.(presenceObj);
        updateSpectateBanner();
        if (spectatePopover && !spectatePopover.hidden) {
          renderSpectatePopover();
        }
        syncBoardAndMonitor();
      },
      onSeatsMap: (seatsObj) => {
        remoteSeatsMap = seatsObj || {};
        syncOccupiedSeatsMap();
        if (seatPickerModal && !seatPickerModal.hidden) {
          renderSeatPicker();
        }
        if (userProfile?.role === 'student' && awaitingSeatSelection) {
          openSeatPicker();
        } else if (
          userProfile?.role === 'student' &&
          userSeat?.id &&
          remoteSeatsMap[userSeat.id]?.uid &&
          remoteSeatsMap[userSeat.id].uid !== userProfile.uid
        ) {
          applyUserSeat(null);
          awaitingSeatSelection = true;
          openSeatPicker();
          controlsState?.showToast?.('⛔ Це місце вже зайняте — оберіть вільне');
        }
        syncBoardAndMonitor();
      },
      onHandsMap: (handsObj) => {
        remoteHandsMap = handsObj || {};
        for (const uid of remoteAvatarUids) {
          avatarsState?.getAvatar(uid)?.setHandRaised(Boolean(remoteHandsMap?.[uid]?.raised));
        }
        syncBoardAndMonitor();
      },
      onSessionData: (sessionObj) => {
        if (sessionObj) {
          if (activeSession && sessionObj.id === activeSession.id) {
            applySessionToClassroom({ ...activeSession, ...sessionObj }, { isInitial: false });
          }
          syncRemoteRuntimeFromSession(sessionObj);
        }
      },
      onJournalData: (cloudData, isTeacherViewer) => {
        journalState?.applyRemoteJournal?.(cloudData, isTeacherViewer);
        syncBoardAndMonitor();
      },
      onVoiceStateMap: (voiceMap) => webrtcState?.handleVoiceStateMap?.(voiceMap),
      onScreenShareMeta: (meta) => webrtcState?.handleScreenShareMeta?.(meta),
      onWebRtcSignal: (msg) => webrtcState?.handleIncomingSignal?.(msg)
    });

    if (userProfile?.role === 'student' && awaitingSeatSelection) {
      openSeatPicker();
    }

    if (userSeat?.id) {
      const res = await networkState.claimSeat?.(userSeat.id);
      if (res && !res.ok && userProfile.role === 'student') {
        const freeSeat = (roomData.seats || []).find((s) => s.role === 'student' && !occupiedSeats.has(s.id));
        if (freeSeat) {
          lastStudentSeat = freeSeat;
          applyUserSeat(freeSeat);
          controlsState.sitAtSeat(freeSeat);
          await networkState.claimSeat?.(freeSeat.id);
          await networkState.publishPresence?.({ seatId: freeSeat.id, walkPos: null });
        }
      }
    }

    if (userProfile?.uid) {
      journalState.upsertAttendee({
        uid: userProfile.uid,
        fullName: userProfile.displayName || 'Вчитель',
        role: userProfile.role,
        recordEvent: false
      });
      if (userSeat) {
        journalState.recordSeatVisit(userSeat, userProfile);
      }
    }

    if (userProfile.role === 'teacher') {
      networkState.publishSessionRuntimePatch?.({
        teacherPresence: {
          inRoom: true,
          stealth: isStealthTeacher(),
          mode: sessionMode,
          updatedAt: Date.now()
        }
      });
    }
  }

  async function initCloudClassroom() {
    const authUser = await waitForAuthReady();
    if (!authUser) {
      const targetConsole =
        requestedRole === 'teacher'
          ? './teacher.html?open=1&setupAvatar=1'
          : `./index.html?setup=1${requestedSessionId ? `&session=${encodeURIComponent(requestedSessionId)}` : ''}`;
      window.location.replace(targetConsole);
      return;
    }

    if (requestedRole === 'teacher' && !isTeacherEmail(authUser.email)) {
      controlsState.showToast('Доступ викладача дозволено лише авторизованому вчителю');
      setTimeout(() => {
        window.location.replace('./index.html');
      }, 900);
      return;
    }

    cloudAuthUser = authUser;
    setCloudSyncHandlers({
      onSessionUpsert: (session) => upsertCloudSession(session),
      onSessionDelete: (id) => deleteCloudSession(id)
    });

    await new Promise((resolve) => {
      let resolved = false;
      const timer = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve();
        }
      }, 3000);

      unsubCloudSessions = subscribeCloudSessions((remoteList, rawMap) => {
        const merged = applyRemoteSessions(remoteList, rawMap);
        const targetId = requestedSessionId || activeSession?.id;
        const fresh = targetId
          ? merged.find((s) => s.id === targetId) || null
          : (!requestedMode ? merged.find((s) => s.status === 'active') || null : null);

        if (!resolved) {
          resolved = true;
          clearTimeout(timer);
          if (fresh) {
            activeSession = fresh;
            isStandaloneBreakMode = false;
            sessionNotFoundNotice = false;
            journalState.setBreakOnlyMode(false);
            applySessionToClassroom(fresh, { isInitial: true });
          } else if (isStandaloneBreakMode) {
            journalState.setBreakOnlyMode(true);
          }
          resolve();
        } else if (fresh) {
          if (fresh.status === 'ended') {
            clearTabPersistence(fresh.id);
          }
          activeSession = fresh;
          applySessionToClassroom(fresh, { isInitial: false });
        }
      });
    });

    let finalProfile = null;
    try {
      const cloudProf = await loadCloudUserProfile(authUser.uid);
      if (cloudProf) {
        finalProfile = normalizeProfile({
          ...cloudProf,
          uid: authUser.uid,
          role: requestedRole,
          accountName: cloudProf.accountName || authUser.displayName || cloudProf.displayName
        });
        finalProfile.role = requestedRole;
        saveProfile(requestedRole, finalProfile);
      }
    } catch {
      // fallback до локального кешу
    }

    if (!finalProfile) {
      const localProf = loadSavedProfile(requestedRole);
      if (localProf) {
        finalProfile = normalizeProfile({
          ...localProf,
          uid: authUser.uid,
          role: requestedRole,
          accountName: localProf.accountName || authUser.displayName || localProf.displayName
        });
        finalProfile.role = requestedRole;
        saveProfile(requestedRole, finalProfile);
        saveCloudUserProfile(finalProfile).catch(() => {});
      }
    }

    if (!finalProfile || (requestedRole === 'student' && !(finalProfile.displayName || '').trim())) {
      const targetConsole =
        requestedRole === 'teacher'
          ? './teacher.html?open=1&setupAvatar=1'
          : `./index.html?setup=1${requestedSessionId ? `&session=${encodeURIComponent(requestedSessionId)}` : ''}`;
      window.location.replace(targetConsole);
      return;
    }

    if (!isStandaloneBreakMode && !activeSession && requestedSessionId) {
      controlsState.showToast('Урок не знайдено — відкрито звичайний режим');
    }

    enterSavedProfile(finalProfile);
    await connectCloudRoom();
  }

  if (isStandaloneBreakMode) {
    journalState.setBreakOnlyMode(true);
  }
  if (activeSession) {
    applySessionToClassroom(activeSession, { isInitial: true });
  } else {
    updateSessionGate();
    updateHudControls();
    syncBoardAndMonitor();
  }

  if (isCloudMode) {
    initCloudClassroom().catch((err) => {
      console.error('11room cloud init error:', err);
      controlsState.showToast('Хмарна синхронізація тимчасово недоступна — локальний режим');
      if (savedConsoleProfile) {
        enterSavedProfile(savedConsoleProfile);
      }
    });
  } else {
    if (sessionNotFoundNotice) {
      controlsState.showToast('Заняття не знайдено локально — відкрито звичайний режим');
    }
    if (savedConsoleProfile) {
      enterSavedProfile(savedConsoleProfile);
      if (awaitingSeatSelection) openSeatPicker();
    }
  }

  // Оновлення таймера тривалості уроку + періодичне збереження позиції камери/ходьби + тиха синхронізація огляду учня
  setInterval(() => {
    updateLessonTimerBadge();
    persistTabViewState();
    if (controlsState?.isWalkingMode?.()) {
      persistRuntimeState();
    }
    if (
      userProfile?.role === 'student' &&
      sessionMode === 'independent' &&
      networkState?.isConnected?.() &&
      Date.now() - lastViewPublishAt >= 900
    ) {
      lastViewPublishAt = Date.now();
      const snap = controlsState?.getViewSnapshot?.();
      const localRes = projectorState?.getLocalOpenResource?.();
      if (snap?.cameraPos && snap?.cameraTarget) {
        networkState.publishViewState?.({
          px: Number(snap.cameraPos.x.toFixed(2)),
          py: Number(snap.cameraPos.y.toFixed(2)),
          pz: Number(snap.cameraPos.z.toFixed(2)),
          tx: Number(snap.cameraTarget.x.toFixed(2)),
          ty: Number(snap.cameraTarget.y.toFixed(2)),
          tz: Number(snap.cameraTarget.z.toFixed(2)),
          preset: snap.activePreset || null,
          isWalking: Boolean(snap.walk),
          activeResId: localRes?.id || null,
          activeResTitle: localRes?.title || null
        });
      }
    }
  }, 1000);

  const handlePageLeaveSave = () => {
    persistRuntimeState();
    persistTabViewState();
    webrtcState?.dispose?.();
    networkState?.disconnectRoom?.();
    unsubCloudSessions?.();
  };
  window.addEventListener('pagehide', handlePageLeaveSave);
  window.addEventListener('beforeunload', handlePageLeaveSave);

  const tryAutoUnlockAudio = () => {
    const rtcBlocked = Boolean(webrtcState?.getSnapshot?.().audioBlocked);
    if (rtcBlocked) {
      webrtcState.unlockAudio?.({ silent: true });
    }
    if (screenAudioBlocked) {
      projectorState?.unmuteRemoteScreen?.();
      screenAudioBlocked = false;
      updateHudControls();
    }
  };
  window.addEventListener('pointerdown', tryAutoUnlockAudio, { passive: true });
  window.addEventListener('keydown', tryAutoUnlockAudio, { passive: true });

  // Пульс присутності вчителя (для підказки учням у «Самостійній роботі» та на «Перерві»)
  if (requestedRole === 'teacher') {
    const pushPresence = () => {
      setTeacherRoomPresence(true, { sessionId: activeSession?.id, mode: sessionMode });
      if (networkState?.isConnected?.()) {
        networkState.publishSessionRuntimePatch?.({
          teacherPresence: {
            inRoom: true,
            stealth: isStealthTeacher(),
            mode: sessionMode,
            updatedAt: Date.now()
          }
        });
      }
    };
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
      if (fresh.status === 'ended') {
        clearTabPersistence(fresh.id);
      }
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
  if (spectatingUid && userProfile?.role === 'teacher' && sessionMode === 'independent') {
    const vs = remotePresenceMap?.[spectatingUid]?.viewState;
    if (
      vs &&
      typeof vs.px === 'number' &&
      typeof vs.py === 'number' &&
      typeof vs.pz === 'number' &&
      typeof vs.tx === 'number' &&
      typeof vs.ty === 'number' &&
      typeof vs.tz === 'number'
    ) {
      camera.position.lerp(new THREE.Vector3(vs.px, vs.py, vs.pz), 0.14);
      controlsState?.controls?.target?.lerp(new THREE.Vector3(vs.tx, vs.ty, vs.tz), 0.14);
      controlsState?.controls?.update?.();
    }
  }

  projectorState?.prepareRender?.(camera);
  renderer.render(scene, camera);
  projectorState?.render3D?.(camera);
}

animate();
