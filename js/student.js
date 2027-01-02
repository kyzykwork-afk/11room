import { initAvatarEditor, loadSavedProfile, saveProfile } from './avatars.js?v=63';
import {
  SESSION_MODE_META,
  applyRemoteSessions,
  formatDateTimeUk,
  getSessions,
  getTeacherRoomPresence,
  normalizeSessionMode,
  subscribeSync
} from './sessions.js?v=63';
import {
  getCurrentAuthUser,
  isFirebaseEnabled,
  loadCloudUserProfile,
  onAuthChange,
  saveCloudUserProfile,
  signInWithGoogle,
  signOutGoogle,
  subscribeCloudSessions
} from './network.js?v=63';

const userNameEl = document.getElementById('sc-user-name');
const userGroupEl = document.getElementById('sc-user-group');
const presencePill = document.getElementById('sc-presence-pill');
const authPill = document.getElementById('sc-auth-pill');
const authBanner = document.getElementById('sc-auth-banner');
const btnGoogleSignIn = document.getElementById('sc-google-signin');
const btnGoogleSignInTop = document.getElementById('sc-google-signin-top');
const btnGoogleSignOut = document.getElementById('sc-google-signout');
const btnEditAvatar = document.getElementById('sc-edit-avatar');
const btnBreakRoom = document.getElementById('sc-break-room');

const filterGroupWrap = document.getElementById('sc-filter-wrap');
const filterMineBtn = document.getElementById('sc-filter-mine');
const filterAllBtn = document.getElementById('sc-filter-all');

const sessionsListEl = document.getElementById('sc-sessions-list');
const sessionsCountEl = document.getElementById('sc-sessions-count');
const homeworkListEl = document.getElementById('sc-homework-list');
const homeworkCountEl = document.getElementById('sc-homework-count');
const toastEl = document.getElementById('sc-toast');

const urlParams = new URLSearchParams(window.location.search);
const highlightedSessionId = urlParams.get('session');

let filterMode = 'mine'; // 'mine' | 'all'
let toastTimer = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

function hasValidStudentProfile(p) {
  if (!p) return false;
  const parts = String(p.displayName || '').trim().split(/\s+/).filter((w) => w.length >= 2);
  return parts.length >= 2;
}

function renderProfileHeader() {
  const profile = loadSavedProfile('student');
  if (userNameEl) {
    userNameEl.textContent = profile?.displayName || 'Налаштуйте профіль';
  }
  if (userGroupEl) {
    userGroupEl.textContent = profile?.group ? ` · ${profile.group}` : '';
  }
  if (filterGroupWrap) {
    filterGroupWrap.hidden = !profile?.group;
  }
}

function updatePresence() {
  if (!presencePill) return;
  const presence = getTeacherRoomPresence();
  presencePill.classList.toggle('is-online', presence.inRoom);
  presencePill.textContent = presence.inRoom
    ? '🟢 Вчитель у кімнаті'
    : '⚪ Вчителя зараз немає';
}

function sessionMatchesStudentGroup(session, profile) {
  if (!profile?.group) return true;
  const a = String(session.group || '').trim().toLowerCase();
  const b = String(profile.group || '').trim().toLowerCase();
  if (!a || !b) return true;
  return a === b || a.includes(b) || b.includes(a);
}

function renderSessions() {
  if (!sessionsListEl || !homeworkListEl) return;
  const profile = loadSavedProfile('student');
  const all = getSessions();

  let list = all.filter((s) => s.status !== 'ended');
  if (profile?.group && filterMode === 'mine') {
    const mine = list.filter((s) => sessionMatchesStudentGroup(s, profile) || s.id === highlightedSessionId);
    if (mine.length) {
      list = mine;
    }
  }

  list.sort((a, b) => {
    if (a.id === highlightedSessionId && b.id !== highlightedSessionId) return -1;
    if (b.id === highlightedSessionId && a.id !== highlightedSessionId) return 1;
    const aOpen = a.status === 'active' || a.mode === 'independent';
    const bOpen = b.status === 'active' || b.mode === 'independent';
    if (aOpen && !bOpen) return -1;
    if (bOpen && !aOpen) return 1;
    return String(a.scheduledAt || '').localeCompare(String(b.scheduledAt || ''));
  });

  if (sessionsCountEl) sessionsCountEl.textContent = String(list.length);
  sessionsListEl.innerHTML = '';

  if (!list.length) {
    sessionsListEl.innerHTML =
      '<div class="sc-empty">Наразі немає активних чи запланованих занять. Ви можете зайти в кабінет у режимі перерви.</div>';
  } else {
    for (const session of list) {
      const mode = normalizeSessionMode(session.mode);
      const modeMeta = SESSION_MODE_META[mode];
      const isIndependent = mode === 'independent';
      const isBreak = mode === 'break';
      const isActive = session.status === 'active';
      const canEnterRoom = isActive || isIndependent;

      const card = document.createElement('article');
      card.className = `sc-session-card${canEnterRoom ? ' is-live' : ''}`;

      const badges = document.createElement('div');
      badges.className = 'sc-badges';

      const statusPill = document.createElement('span');
      statusPill.className = `sc-pill${canEnterRoom ? ' is-live' : ''}`;
      if (isBreak) {
        statusPill.textContent = '☕ Перерва';
      } else if (isIndependent) {
        statusPill.className = 'sc-pill is-independent';
        statusPill.textContent = '📝 Самостійна робота · Відкрито';
      } else if (isActive) {
        statusPill.textContent = '🟢 Триває урок';
      } else {
        statusPill.textContent = '🕒 Заплановано';
      }
      badges.appendChild(statusPill);

      if (!isIndependent) {
        const modePill = document.createElement('span');
        modePill.className = 'sc-pill';
        modePill.textContent = modeMeta.label;
        badges.appendChild(modePill);
      }

      const groupPill = document.createElement('span');
      groupPill.className = 'sc-pill';
      groupPill.textContent = session.group;
      badges.appendChild(groupPill);

      const title = document.createElement('h3');
      title.className = 'sc-session-title';
      title.textContent = session.topic;

      const meta = document.createElement('div');
      meta.className = 'sc-session-meta';
      const timeSpan = document.createElement('span');
      timeSpan.textContent = `🕒 ${formatDateTimeUk(session.scheduledAt)}`;
      meta.appendChild(timeSpan);
      if (isIndependent) {
        const hintSpan = document.createElement('span');
        hintSpan.textContent = 'Можна проходити самостійно у зручний час';
        meta.appendChild(hintSpan);
      }

      card.append(badges, title, meta);

      if (session.boardNotes) {
        const notes = document.createElement('div');
        notes.className = 'sc-session-notes';
        notes.textContent = session.boardNotes;
        card.appendChild(notes);
      }

      const actions = document.createElement('div');
      actions.className = 'sc-session-actions';

      if (canEnterRoom) {
        const enterBtn = document.createElement('a');
        enterBtn.className = 'sc-btn sc-btn-primary';
        enterBtn.href = `./room.html?session=${encodeURIComponent(session.id)}&role=student`;
        enterBtn.textContent = '🚪 Увійти в кабінет №11';
        actions.appendChild(enterBtn);
      } else {
        const waitBtn = document.createElement('button');
        waitBtn.type = 'button';
        waitBtn.className = 'sc-btn sc-btn-primary sc-btn-disabled';
        waitBtn.disabled = true;
        waitBtn.textContent = '⏳ Очікуємо початку вчителем';
        actions.appendChild(waitBtn);
      }

      if (session.classroomUrl) {
        const crBtn = document.createElement('a');
        crBtn.className = 'sc-btn sc-btn-classroom';
        crBtn.href = session.classroomUrl;
        crBtn.target = '_blank';
        crBtn.rel = 'noopener noreferrer';
        crBtn.textContent = '📘 Домашнє завдання в Класрумі ↗';
        actions.appendChild(crBtn);
      }

      card.appendChild(actions);

      // Тестові завдання для контролю — окремо під посиланням (лише за наявності)
      const tests = (session.resources || []).filter((r) => r.type === 'test' && r.url);
      if (tests.length) {
        const testsBox = document.createElement('div');
        testsBox.className = 'sc-tests-box';
        const tLabel = document.createElement('span');
        tLabel.className = 'sc-tests-label';
        tLabel.textContent = '📝 Тестові завдання для контролю:';
        const tList = document.createElement('div');
        tList.className = 'sc-tests-list';
        for (const testRes of tests) {
          const tLink = document.createElement('a');
          tLink.className = 'sc-btn sc-btn-test';
          tLink.href = testRes.url;
          tLink.target = '_blank';
          tLink.rel = 'noopener noreferrer';
          tLink.textContent = `${testRes.title} ↗`;
          tList.appendChild(tLink);
        }
        testsBox.append(tLabel, tList);
        card.appendChild(testsBox);
      }

      sessionsListEl.appendChild(card);
    }
  }

  // Панель «Домашні завдання та контрольні тести» (поточні + нещодавні)
  let hwSessions = all.filter(
    (s) => s.classroomUrl || (s.resources || []).some((r) => r.type === 'test' && r.url)
  );
  if (profile?.group && filterMode === 'mine') {
    const mineHw = hwSessions.filter((s) => sessionMatchesStudentGroup(s, profile));
    if (mineHw.length) hwSessions = mineHw;
  }

  if (homeworkCountEl) homeworkCountEl.textContent = String(hwSessions.length);
  homeworkListEl.innerHTML = '';

  if (!hwSessions.length) {
    homeworkListEl.innerHTML =
      '<div class="sc-empty">Посилання на домашні завдання в Класрумі та тести з’являться тут, щойно вчитель додасть їх до занять.</div>';
  } else {
    for (const s of hwSessions) {
      const item = document.createElement('div');
      item.className = 'sc-hw-item';

      const topicEl = document.createElement('div');
      topicEl.className = 'sc-hw-topic';
      topicEl.textContent = s.topic;

      const groupEl = document.createElement('div');
      groupEl.className = 'sc-hw-group';
      groupEl.textContent = `${s.group} · ${formatDateTimeUk(s.scheduledAt)}`;

      item.append(topicEl, groupEl);

      if (s.classroomUrl) {
        const crLink = document.createElement('a');
        crLink.className = 'sc-btn sc-btn-classroom';
        crLink.href = s.classroomUrl;
        crLink.target = '_blank';
        crLink.rel = 'noopener noreferrer';
        crLink.textContent = '📘 Відкрити у Google Класрумі ↗';
        item.appendChild(crLink);
      }

      const tests = (s.resources || []).filter((r) => r.type === 'test' && r.url);
      if (tests.length) {
        const tWrap = document.createElement('div');
        tWrap.className = 'sc-tests-list';
        for (const testRes of tests) {
          const tLink = document.createElement('a');
          tLink.className = 'sc-btn sc-btn-test';
          tLink.href = testRes.url;
          tLink.target = '_blank';
          tLink.rel = 'noopener noreferrer';
          tLink.textContent = `📝 ${testRes.title} ↗`;
          tWrap.appendChild(tLink);
        }
        item.appendChild(tWrap);
      }

      homeworkListEl.appendChild(item);
    }
  }
}

const studentEditor = initAvatarEditor({
  fixedRole: 'student',
  saveLabel: 'Зберегти та перейти до занять',
  hideInspect: true,
  onEnter: async (saved) => {
    const authUser = getCurrentAuthUser();
    if (authUser && saved) {
      const bound = saveProfile({
        ...saved,
        uid: authUser.uid,
        accountName: authUser.displayName || saved.accountName,
        role: 'student'
      });
      await saveCloudUserProfile(bound);
    }
    renderProfileHeader();
    renderSessions();
    showToast('Профіль і аватара збережено');
  }
});

btnEditAvatar?.addEventListener('click', () => {
  studentEditor.open({ allowClose: true });
});

btnBreakRoom?.addEventListener('click', (e) => {
  const saved = loadSavedProfile('student');
  if (!hasValidStudentProfile(saved)) {
    e.preventDefault();
    studentEditor.open({ allowClose: false });
    showToast('Спочатку вкажіть ПІБ і налаштуйте аватара');
  }
});

filterMineBtn?.addEventListener('click', () => {
  filterMode = 'mine';
  filterMineBtn.classList.add('is-active');
  filterAllBtn?.classList.remove('is-active');
  renderSessions();
});

filterAllBtn?.addEventListener('click', () => {
  filterMode = 'all';
  filterAllBtn.classList.add('is-active');
  filterMineBtn?.classList.remove('is-active');
  renderSessions();
});

let unsubCloudSessions = null;

async function handleGoogleSignInClick() {
  try {
    const user = await signInWithGoogle();
    if (user) {
      showToast(`Вхід виконано: ${user.email}`);
    }
  } catch (err) {
    console.warn('Google sign-in failed:', err);
    showToast('Не вдалося увійти через Google. Перевірте налаштування спливаючих вікон.');
  }
}

btnGoogleSignIn?.addEventListener('click', handleGoogleSignInClick);
btnGoogleSignInTop?.addEventListener('click', handleGoogleSignInClick);
btnGoogleSignOut?.addEventListener('click', async () => {
  await signOutGoogle();
  showToast('Ви вийшли з Google-акаунта');
});

let authProfileResolved = false;

function maybeOpenStudentSetup(forceCheck = false) {
  const saved = loadSavedProfile('student');
  const hasValid = hasValidStudentProfile(saved);
  if (hasValid && urlParams.get('setup') !== '1') {
    studentEditor.close?.();
    return;
  }
  if (!forceCheck && isFirebaseEnabled() && !authProfileResolved) {
    return;
  }
  if (!hasValid || urlParams.get('setup') === '1') {
    studentEditor.open({ allowClose: hasValid });
  }
}

onAuthChange(async (authUser) => {
  const fbReady = isFirebaseEnabled();
  if (authBanner) {
    authBanner.hidden = !fbReady || Boolean(authUser);
  }
  if (btnGoogleSignInTop) {
    btnGoogleSignInTop.hidden = !fbReady || Boolean(authUser);
  }
  if (btnGoogleSignOut) {
    btnGoogleSignOut.hidden = !fbReady || !authUser;
  }
  if (authPill) {
    authPill.hidden = !fbReady || !authUser;
    if (authUser) {
      authPill.textContent = `🟢 ${authUser.email || authUser.displayName}`;
    }
  }

  if (unsubCloudSessions) {
    unsubCloudSessions();
    unsubCloudSessions = null;
  }

  if (authUser) {
    const cloudProf = await loadCloudUserProfile(authUser.uid);
    const localProf = loadSavedProfile('student');

    if (cloudProf && hasValidStudentProfile(cloudProf)) {
      saveProfile({
        ...cloudProf,
        uid: authUser.uid,
        accountName: authUser.displayName || cloudProf.accountName,
        role: 'student'
      });
    } else if (localProf && hasValidStudentProfile(localProf)) {
      const bound = saveProfile({
        ...localProf,
        uid: authUser.uid,
        accountName: authUser.displayName || localProf.accountName,
        role: 'student'
      });
      await saveCloudUserProfile(bound);
    }

    authProfileResolved = true;
    renderProfileHeader();
    maybeOpenStudentSetup(true);

    unsubCloudSessions = subscribeCloudSessions((list, rawMap) => {
      applyRemoteSessions(list, rawMap);
      updatePresence();
      renderSessions();
    });
  } else {
    authProfileResolved = true;
    renderProfileHeader();
    maybeOpenStudentSetup(true);
  }
});

subscribeSync((msg) => {
  if (msg?.type === 'teacher_presence' || msg?.key === '11room_teacher_presence') {
    updatePresence();
  }
  renderSessions();
});

setInterval(updatePresence, 5000);

renderProfileHeader();
updatePresence();
renderSessions();

if (!isFirebaseEnabled()) {
  authProfileResolved = true;
  maybeOpenStudentSetup(true);
} else {
  setTimeout(() => {
    if (!authProfileResolved) {
      authProfileResolved = true;
      maybeOpenStudentSetup(true);
    }
  }, 2200);
}
