import { initAvatarEditor, loadSavedProfile, saveProfile } from './avatars.js?v=61';
import {
  RESOURCE_TYPE_MAP,
  SESSION_MODE_META,
  addFavorite,
  applyRemoteFavorites,
  applyRemoteSessions,
  createSession,
  deleteFavorite,
  deleteSession,
  detectResourceType,
  duplicateSessionForGroup,
  findFavoriteByUrl,
  forceEndSession,
  formatDateTimeUk,
  getActiveSession,
  getDefaultScheduledAt,
  getFavorites,
  getResourceDomain,
  getSessionById,
  getSessionJournals,
  getSessions,
  getUsedGroups,
  isValidHttpUrl,
  isValidHttpsOrEmpty,
  makeId,
  normalizeSessionMode,
  setCloudSyncHandlers,
  setSessionMode,
  setSessionStatus,
  subscribeSync,
  updateFavorite,
  updateSession
} from './sessions.js?v=61';
import {
  deleteCloudSession,
  getCurrentAuthUser,
  isFirebaseEnabled,
  loadCloudUserProfile,
  onAuthChange,
  saveCloudTeacherFavorites,
  saveCloudUserProfile,
  signInWithGoogle,
  signOutGoogle,
  subscribeCloudSessions,
  upsertCloudSession,
  waitForAuthReady
} from './network.js?v=61';

const DOOR_OPEN_SESSION_KEY = '11room_teacher_door_open';

const doorStage = document.getElementById('door-stage');
const doorLeaf = document.getElementById('door-leaf');
const btnOpenDoor = document.getElementById('btn-open-door');
const btnDoorHandle = document.getElementById('btn-door-handle');
const btnDoorLock = document.getElementById('btn-door-lock');
const btnCloseDoor = document.getElementById('btn-close-door');
const teacherAuthStatus = document.getElementById('teacher-auth-status');
const btnTeacherSwitchAccount = document.getElementById('btn-teacher-switch-account');
const btnLocalTeacherFallback = document.getElementById('btn-local-teacher-fallback');
const doorModeNote = document.getElementById('door-mode-note');
const teacherCloudPill = document.getElementById('teacher-cloud-pill');
const btnTeacherSignOut = document.getElementById('btn-teacher-signout');
const teacherConsole = document.getElementById('teacher-console');
const btnHeaderEnterRoom = document.getElementById('btn-header-enter-room');
const activeLessonBanner = document.getElementById('active-lesson-banner');
const activeLessonTitle = document.getElementById('active-lesson-title');
const activeLessonMeta = document.getElementById('active-lesson-meta');
const activeLessonResumeBtn = document.getElementById('active-lesson-resume-btn');
const activeLessonEndBtn = document.getElementById('active-lesson-end-btn');

const navLessons = document.getElementById('nav-lessons');
const navBreak = document.getElementById('nav-break');
const navFavorites = document.getElementById('nav-favorites');
const btnBackToLessons = document.getElementById('btn-back-to-lessons');
const btnTeacherAvatar = document.getElementById('btn-teacher-avatar');
const panelLessons = document.getElementById('panel-lessons');
const panelFavorites = document.getElementById('panel-favorites');

const lessonForm = document.getElementById('lesson-form');
const formTitle = document.getElementById('form-title');
const formEditBadge = document.getElementById('form-edit-badge');
const groupInput = document.getElementById('lesson-group');
const groupsDatalist = document.getElementById('groups-datalist');
const datetimeInput = document.getElementById('lesson-datetime');
const topicInput = document.getElementById('lesson-topic');
const modeSelect = document.getElementById('lesson-mode');
const notesInput = document.getElementById('lesson-notes');
const classroomUrlInput = document.getElementById('lesson-classroom-url');
const formError = document.getElementById('form-error');

const resTitleInput = document.getElementById('res-title');
const resTypeSelect = document.getElementById('res-type');
const resUrlInput = document.getElementById('res-url');
const resNoteInput = document.getElementById('res-note');
const resOnBoardInput = document.getElementById('res-on-board');
const btnAddResource = document.getElementById('btn-add-resource');
const btnCancelResourceEdit = document.getElementById('btn-cancel-resource-edit');
const btnOpenFavPicker = document.getElementById('btn-open-fav-picker');
const lessonResourcesList = document.getElementById('lesson-resources-list');

const btnScheduleLesson = document.getElementById('btn-schedule-lesson');
const btnStartNow = document.getElementById('btn-start-now');
const btnSaveEdit = document.getElementById('btn-save-edit');
const btnCancelEdit = document.getElementById('btn-cancel-edit');

const activeScheduledList = document.getElementById('active-scheduled-list');
const endedList = document.getElementById('ended-list');
const activeCountBadge = document.getElementById('active-count-badge');
const endedCountBadge = document.getElementById('ended-count-badge');

const favForm = document.getElementById('fav-form');
const favFormTitle = document.getElementById('fav-form-title');
const favTitleInput = document.getElementById('fav-title');
const favTypeSelect = document.getElementById('fav-type');
const favUrlInput = document.getElementById('fav-url');
const favNoteInput = document.getElementById('fav-note');
const favFormError = document.getElementById('fav-form-error');
const btnFavSave = document.getElementById('btn-fav-save');
const btnFavCancel = document.getElementById('btn-fav-cancel');
const favSearchInput = document.getElementById('fav-search');
const favFilterType = document.getElementById('fav-filter-type');
const favoritesList = document.getElementById('favorites-list');

const favPickerModal = document.getElementById('fav-picker-modal');
const favPickerClose = document.getElementById('fav-picker-close');
const favPickerSearch = document.getElementById('fav-picker-search');
const favPickerType = document.getElementById('fav-picker-type');
const favPickerList = document.getElementById('fav-picker-list');

const sjModal = document.getElementById('session-journal-modal');
const sjClose = document.getElementById('sj-close');
const sjCloseBtn = document.getElementById('sj-close-btn');
const sjTitle = document.getElementById('sj-title');
const sjMeta = document.getElementById('sj-meta');
const sjAttendees = document.getElementById('sj-attendees');
const sjDownloadDoc = document.getElementById('sj-download-doc');

const toastEl = document.getElementById('teacher-toast');

let toastTimer = null;
let editingSessionId = null;
let editingResourceIdx = -1;
let draftResources = [];
let editingFavoriteId = null;
let resTypeManuallyChanged = false;
let favTypeManuallyChanged = false;
let activeJournalModalData = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2800);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ==================== ДВЕРІ КАБІНЕТУ №11 ==================== */

let isOpeningDoor = false;
let localFallbackActive = !isFirebaseEnabled() || window.location.hostname === '127.0.0.1';

function openCabinetDoor() {
  if (isOpeningDoor) return;
  isOpeningDoor = true;
  try {
    sessionStorage.setItem(DOOR_OPEN_SESSION_KEY, '1');
  } catch {
    // ігноруємо
  }
  doorLeaf?.classList.add('is-open');
  setTimeout(() => {
    if (doorStage) doorStage.hidden = true;
    if (teacherConsole) teacherConsole.hidden = false;
    isOpeningDoor = false;
    renderAll();
    ensureTeacherAvatarPrompt();
  }, 580);
}

async function handleOpenDoorAttempt() {
  if (isOpeningDoor) return;
  if (!isFirebaseEnabled() || localFallbackActive) {
    openCabinetDoor();
    return;
  }

  let user = getCurrentAuthUser();
  if (!user) {
    try {
      user = await signInWithGoogle();
    } catch (err) {
      console.warn('Teacher Google sign-in error:', err);
      showToast('Не вдалося увійти через Google. Спробуйте ще раз або дозвольте спливаючі вікна.');
      return;
    }
  }

  if (!user) return;
  if (!user.isTeacher) {
    showToast(`Акаунт ${user.email} не входить до списку викладачів`);
    return;
  }
  openCabinetDoor();
}

function closeCabinetDoor() {
  try {
    sessionStorage.removeItem(DOOR_OPEN_SESSION_KEY);
  } catch {
    // ігноруємо
  }
  if (teacherConsole) teacherConsole.hidden = true;
  if (doorStage) doorStage.hidden = false;
  requestAnimationFrame(() => {
    doorLeaf?.classList.remove('is-open');
  });
}

btnOpenDoor?.addEventListener('click', handleOpenDoorAttempt);
btnDoorHandle?.addEventListener('click', handleOpenDoorAttempt);
btnDoorLock?.addEventListener('click', handleOpenDoorAttempt);
btnCloseDoor?.addEventListener('click', closeCabinetDoor);
btnTeacherSwitchAccount?.addEventListener('click', async () => {
  await signOutGoogle();
  await handleOpenDoorAttempt();
});
btnLocalTeacherFallback?.addEventListener('click', () => {
  localFallbackActive = true;
  openCabinetDoor();
});
btnTeacherSignOut?.addEventListener('click', async () => {
  await signOutGoogle();
  closeCabinetDoor();
  showToast('Ви вийшли з акаунта вчителя');
});

/* ==================== НАВІГАЦІЯ КОНСОЛІ ==================== */

function switchConsoleView(tab) {
  const isFav = tab === 'favorites';
  if (panelLessons) panelLessons.hidden = isFav;
  if (panelFavorites) panelFavorites.hidden = !isFav;
  navLessons?.classList.toggle('is-active', !isFav);
  navLessons?.setAttribute('aria-selected', String(!isFav));
  navFavorites?.classList.toggle('is-active', isFav);
  navFavorites?.setAttribute('aria-selected', String(isFav));
}

navLessons?.addEventListener('click', () => switchConsoleView('lessons'));
navFavorites?.addEventListener('click', () => switchConsoleView('favorites'));
btnBackToLessons?.addEventListener('click', () => switchConsoleView('lessons'));

navBreak?.addEventListener('click', () => {
  window.location.href = './room.html?mode=break&role=teacher';
});

/* ==================== ФОРМА УРОКУ ТА РЕСУРСИ ==================== */

function refreshGroupsDatalist() {
  if (!groupsDatalist) return;
  const groups = getUsedGroups();
  groupsDatalist.innerHTML = '';
  for (const g of groups) {
    const opt = document.createElement('option');
    opt.value = g;
    groupsDatalist.appendChild(opt);
  }
}

function resetResourceBuilder() {
  editingResourceIdx = -1;
  resTypeManuallyChanged = false;
  if (resTitleInput) resTitleInput.value = '';
  if (resUrlInput) resUrlInput.value = '';
  if (resTypeSelect) resTypeSelect.value = 'link';
  if (resNoteInput) resNoteInput.value = '';
  if (resOnBoardInput) resOnBoardInput.checked = false;
  if (btnAddResource) btnAddResource.textContent = 'Додати ресурс';
  if (btnCancelResourceEdit) btnCancelResourceEdit.hidden = true;
}

function resetLessonForm() {
  editingSessionId = null;
  draftResources = [];
  resetResourceBuilder();
  if (formTitle) formTitle.textContent = 'Створити заняття';
  if (formEditBadge) formEditBadge.hidden = true;
  if (groupInput) groupInput.value = '';
  if (datetimeInput) datetimeInput.value = getDefaultScheduledAt();
  if (topicInput) topicInput.value = '';
  if (modeSelect) modeSelect.value = 'lesson';
  if (notesInput) notesInput.value = '';
  if (classroomUrlInput) classroomUrlInput.value = '';
  if (formError) formError.hidden = true;

  if (btnScheduleLesson) btnScheduleLesson.hidden = false;
  if (btnStartNow) btnStartNow.hidden = false;
  if (btnSaveEdit) btnSaveEdit.hidden = true;
  if (btnCancelEdit) btnCancelEdit.hidden = true;

  renderDraftResources();
}

function loadSessionIntoForm(session, focusGroup = false) {
  if (!session) return;
  editingSessionId = session.id;
  draftResources = session.resources.map((r) => ({ ...r }));
  resetResourceBuilder();

  if (formTitle) formTitle.textContent = 'Редагувати заняття';
  if (formEditBadge) formEditBadge.hidden = false;
  if (groupInput) groupInput.value = session.group || '';
  if (datetimeInput) datetimeInput.value = session.scheduledAt || getDefaultScheduledAt();
  if (topicInput) topicInput.value = session.topic || '';
  if (modeSelect) modeSelect.value = session.mode === 'independent' ? 'independent' : 'lesson';
  if (notesInput) notesInput.value = session.boardNotes || '';
  if (classroomUrlInput) classroomUrlInput.value = session.classroomUrl || '';
  if (formError) formError.hidden = true;

  if (btnScheduleLesson) btnScheduleLesson.hidden = true;
  if (btnStartNow) btnStartNow.hidden = true;
  if (btnSaveEdit) btnSaveEdit.hidden = false;
  if (btnCancelEdit) btnCancelEdit.hidden = false;

  switchConsoleView('lessons');
  renderDraftResources();
  lessonForm?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (focusGroup) {
    setTimeout(() => {
      groupInput?.focus();
      groupInput?.select();
    }, 120);
  }
}

resUrlInput?.addEventListener('input', () => {
  if (resTypeManuallyChanged) return;
  if (resTypeSelect) {
    resTypeSelect.value = detectResourceType(resUrlInput.value);
  }
});

resTypeSelect?.addEventListener('change', () => {
  resTypeManuallyChanged = true;
});

function renderDraftResources() {
  if (!lessonResourcesList) return;
  if (!draftResources.length) {
    lessonResourcesList.innerHTML =
      '<div class="empty-state">Ресурси ще не додані. Додайте посилання вище або оберіть «+ З улюблених».</div>';
    return;
  }

  lessonResourcesList.innerHTML = '';
  draftResources.forEach((res, idx) => {
    const typeMeta = RESOURCE_TYPE_MAP[res.type] || RESOURCE_TYPE_MAP.link;
    const isFav = Boolean(findFavoriteByUrl(res.url));

    const row = document.createElement('div');
    row.className = 'resource-item-row';

    const info = document.createElement('div');
    info.className = 'resource-item-info';
    info.innerHTML = `
      <div class="resource-item-title">${typeMeta.icon} ${escapeHtml(res.title)}</div>
      <div class="resource-item-meta">${escapeHtml(typeMeta.label)} · ${escapeHtml(getResourceDomain(res.url))}${
      res.note ? ` · ${escapeHtml(res.note)}` : ''
    }</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'resource-item-actions';

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'icon-btn';
    upBtn.textContent = '▲';
    upBtn.title = 'Вище';
    upBtn.disabled = idx === 0;
    upBtn.addEventListener('click', () => {
      if (idx === 0) return;
      [draftResources[idx - 1], draftResources[idx]] = [draftResources[idx], draftResources[idx - 1]];
      renderDraftResources();
    });

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'icon-btn';
    downBtn.textContent = '▼';
    downBtn.title = 'Нижче';
    downBtn.disabled = idx === draftResources.length - 1;
    downBtn.addEventListener('click', () => {
      if (idx >= draftResources.length - 1) return;
      [draftResources[idx + 1], draftResources[idx]] = [draftResources[idx], draftResources[idx + 1]];
      renderDraftResources();
    });

    const starBtn = document.createElement('button');
    starBtn.type = 'button';
    starBtn.className = `icon-btn${isFav ? ' is-fav' : ''}`;
    starBtn.textContent = '⭐';
    starBtn.title = isFav ? 'Уже в улюблених' : 'Зберегти в «Мої улюблені ресурси»';
    starBtn.addEventListener('click', () => {
      if (findFavoriteByUrl(res.url)) {
        showToast('Цей ресурс уже є в «Улюблених»');
        return;
      }
      addFavorite(res);
      renderDraftResources();
      renderFavoritesList();
      showToast('Додано в «Мої улюблені ресурси»');
    });

    const boardBtn = document.createElement('button');
    boardBtn.type = 'button';
    boardBtn.className = `icon-btn${res.onBoard ? ' is-board-on' : ''}`;
    boardBtn.textContent = '📌';
    boardBtn.title = res.onBoard ? 'Виведено на дошку (натисніть, щоб прибрати)' : 'Вивести посилання на дошку';
    boardBtn.addEventListener('click', () => {
      draftResources[idx].onBoard = !draftResources[idx].onBoard;
      renderDraftResources();
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn';
    editBtn.textContent = '✏️';
    editBtn.title = 'Редагувати ресурс';
    editBtn.addEventListener('click', () => {
      editingResourceIdx = idx;
      resTypeManuallyChanged = true;
      if (resTitleInput) resTitleInput.value = res.title;
      if (resUrlInput) resUrlInput.value = res.url;
      if (resTypeSelect) resTypeSelect.value = res.type;
      if (resNoteInput) resNoteInput.value = res.note || '';
      if (resOnBoardInput) resOnBoardInput.checked = Boolean(res.onBoard);
      if (btnAddResource) btnAddResource.textContent = 'Зберегти ресурс';
      if (btnCancelResourceEdit) btnCancelResourceEdit.hidden = false;
      resTitleInput?.focus();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn is-danger';
    delBtn.textContent = '✕';
    delBtn.title = 'Видалити ресурс з уроку';
    delBtn.addEventListener('click', () => {
      draftResources.splice(idx, 1);
      if (editingResourceIdx === idx) resetResourceBuilder();
      renderDraftResources();
    });

    actions.append(upBtn, downBtn, boardBtn, starBtn, editBtn, delBtn);
    row.append(info, actions);
    lessonResourcesList.appendChild(row);
  });
}

btnAddResource?.addEventListener('click', () => {
  const title = (resTitleInput?.value || '').trim();
  const url = (resUrlInput?.value || '').trim();
  const type = resTypeSelect?.value || detectResourceType(url);
  const note = (resNoteInput?.value || '').trim();
  const onBoard = Boolean(resOnBoardInput?.checked);

  if (!url || !isValidHttpUrl(url)) {
    showFormError('Вкажіть коректний URL ресурсу (починається з https:// або http://)');
    resUrlInput?.focus();
    return;
  }

  hideFormError();
  const item = {
    id: editingResourceIdx >= 0 ? draftResources[editingResourceIdx].id : makeId('r'),
    title: title || getResourceDomain(url),
    type,
    url,
    note,
    onBoard
  };

  if (editingResourceIdx >= 0) {
    draftResources[editingResourceIdx] = item;
  } else {
    draftResources.push(item);
  }
  resetResourceBuilder();
  renderDraftResources();
});

btnCancelResourceEdit?.addEventListener('click', resetResourceBuilder);

function showFormError(msg) {
  if (!formError) return;
  formError.textContent = msg;
  formError.hidden = false;
}

function hideFormError() {
  if (!formError) return;
  formError.hidden = true;
  formError.textContent = '';
}

function readLessonFormPayload() {
  const group = (groupInput?.value || '').trim();
  const scheduledAt = (datetimeInput?.value || '').trim() || getDefaultScheduledAt();
  const topic = (topicInput?.value || '').trim();
  const mode = normalizeSessionMode(modeSelect?.value || 'lesson');
  const boardNotes = (notesInput?.value || '').trim();
  const classroomUrl = (classroomUrlInput?.value || '').trim();

  if (!group) {
    showFormError('Вкажіть групу (наприклад: Група 63).');
    groupInput?.focus();
    return null;
  }
  if (!topic) {
    showFormError('Вкажіть тему заняття.');
    topicInput?.focus();
    return null;
  }
  if (!isValidHttpsOrEmpty(classroomUrl)) {
    showFormError('Посилання на Google Classroom має починатися з https://');
    classroomUrlInput?.focus();
    return null;
  }

  hideFormError();
  return {
    group,
    scheduledAt,
    topic,
    mode,
    boardNotes,
    classroomUrl,
    resources: draftResources.map((r) => ({ ...r }))
  };
}

function confirmReplaceActiveSession(targetSessionId = null) {
  const currentActive = getActiveSession();
  if (!currentActive || (targetSessionId && currentActive.id === targetSessionId)) {
    return true;
  }
  const ok = window.confirm(
    `Зараз триває активне заняття «${currentActive.group} — ${currentActive.topic}».\n\nЗавершити його примусово й розпочати нове?`
  );
  if (ok) {
    forceEndSession(currentActive.id);
  }
  return ok;
}

lessonForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const payload = readLessonFormPayload();
  if (!payload) return;

  if (editingSessionId) {
    updateSession(editingSessionId, payload);
    showToast('Зміни заняття збережено');
    resetLessonForm();
  } else {
    const willActivate = payload.mode === 'independent';
    if (willActivate && !confirmReplaceActiveSession()) return;
    createSession({
      ...payload,
      status: willActivate ? 'active' : 'scheduled',
      activeResourceId: null
    });
    showToast(
      willActivate
        ? 'Самостійну роботу створено та відкрито для учнів'
        : 'Урок заплановано'
    );
    resetLessonForm();
  }
  renderActiveLessonBanner();
  renderSessionsList();
  refreshGroupsDatalist();
});

btnStartNow?.addEventListener('click', () => {
  const payload = readLessonFormPayload();
  if (!payload) return;
  if (!confirmReplaceActiveSession()) return;

  const created = createSession({
    ...payload,
    status: 'active',
    activeResourceId: null
  });
  resetLessonForm();
  renderActiveLessonBanner();
  renderSessionsList();
  refreshGroupsDatalist();
  window.location.href = `./room.html?session=${encodeURIComponent(created.id)}&role=teacher`;
});

btnSaveEdit?.addEventListener('click', () => {
  if (!editingSessionId) return;
  const payload = readLessonFormPayload();
  if (!payload) return;
  updateSession(editingSessionId, payload);
  showToast('Заняття оновлено');
  resetLessonForm();
  renderSessionsList();
  refreshGroupsDatalist();
});

btnCancelEdit?.addEventListener('click', () => {
  resetLessonForm();
});

/* ==================== СПИСОК УРОКІВ ТА ДІЇ НА КАРТЦІ ==================== */

function copyText(text, successMsg) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(successMsg),
      () => fallbackCopy(text, successMsg)
    );
  } else {
    fallbackCopy(text, successMsg);
  }
}

function fallbackCopy(text, successMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(successMsg);
  } catch {
    showToast('Не вдалося скопіювати автоматично');
  }
  ta.remove();
}

function buildSessionJoinUrl(sessionId) {
  return new URL(`./index.html?session=${encodeURIComponent(sessionId)}`, window.location.href).href;
}

function buildInvitationText(session) {
  const joinUrl = buildSessionJoinUrl(session.id);
  const lines = [
    `📚 Онлайн-урок у 3D-кабінеті №11 (11room)`,
    `Група: ${session.group}`,
    `Дата й час: ${formatDateTimeUk(session.scheduledAt)}`,
    `Тема: ${session.topic}`
  ];
  if (session.classroomUrl) {
    lines.push(`Завдання в Google Classroom: ${session.classroomUrl}`);
  }
  lines.push(`Вхід у 3D-кабінет: ${joinUrl}`);
  lines.push('Підказка: Відкривайте посилання у Chrome або Safari');
  return lines.join('\n');
}

function getJournalForSession(session) {
  const snapshots = getSessionJournals();
  if (snapshots[session.id]) return snapshots[session.id];
  try {
    const raw = localStorage.getItem('11room_journal_v2');
    if (raw) {
      const current = JSON.parse(raw);
      if (current?.sessionId && current.sessionId === session.id) return current;
    }
  } catch {
    // ігноруємо
  }
  return null;
}

function openSessionJournalModal(session, journalData) {
  if (!sjModal) return;
  activeJournalModalData = { session, journalData };
  if (sjTitle) sjTitle.textContent = `Журнал: ${session.group}`;
  if (sjMeta) {
    sjMeta.textContent = `${journalData.date || formatDateTimeUk(session.scheduledAt)} · Тема: ${
      journalData.topic || session.topic
    }`;
  }
  if (sjAttendees) {
    const list = Array.isArray(journalData.attendees) ? journalData.attendees : [];
    if (!list.length) {
      sjAttendees.innerHTML = '<div class="empty-state">У цьому уроці ще немає зафіксованих учнів.</div>';
    } else {
      sjAttendees.innerHTML = list
        .map(
          (a, i) =>
            `<div class="sj-row">${i + 1}. <strong>${escapeHtml(a.name)}</strong> · ${escapeHtml(
              a.seat || 'Кабінет'
            )} · ${escapeHtml(a.joinedAt || '')}</div>`
        )
        .join('');
    }
  }
  sjModal.hidden = false;
}

function downloadSessionWordDoc(session, journalData) {
  const list = Array.isArray(journalData?.attendees) ? journalData.attendees : [];
  const rowsHtml = list.length
    ? list
        .map(
          (a, i) => `
          <tr>
            <td style="text-align:center;">${i + 1}</td>
            <td>${escapeHtml(a.name)}</td>
            <td>${escapeHtml(a.seat || 'Кабінет')}</td>
            <td style="text-align:center;">${escapeHtml(a.joinedAt || '—')}</td>
          </tr>`
        )
        .join('')
    : `<tr><td colspan="4" style="text-align:center;">Присутніх не зафіксовано</td></tr>`;

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="uk">
<head><meta charset="UTF-8"><title>Звіт відвідування — ${escapeHtml(session.group)}</title></head>
<body style="font-family:'Times New Roman',serif;font-size:12pt;">
  <h2 style="text-align:center;">ЗВІТ ВІДВІДУВАННЯ ЗАНЯТТЯ (11room)</h2>
  <p><b>Група:</b> ${escapeHtml(journalData.group || session.group)}</p>
  <p><b>Дата:</b> ${escapeHtml(journalData.date || formatDateTimeUk(session.scheduledAt))}</p>
  <p><b>Тема уроку:</b> ${escapeHtml(journalData.topic || session.topic)}</p>
  <table border="1" cellspacing="0" cellpadding="6" style="width:100%;border-collapse:collapse;">
    <thead>
      <tr style="background:#e8f2ec;">
        <th>№</th><th>ПІБ</th><th>Місце</th><th>Час входу</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `11room_${(session.group || 'zvit').replace(/\s+/g, '_')}.doc`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

sjDownloadDoc?.addEventListener('click', () => {
  if (!activeJournalModalData) return;
  downloadSessionWordDoc(activeJournalModalData.session, activeJournalModalData.journalData);
});
sjClose?.addEventListener('click', () => {
  if (sjModal) sjModal.hidden = true;
});
sjCloseBtn?.addEventListener('click', () => {
  if (sjModal) sjModal.hidden = true;
});
sjModal?.addEventListener('click', (e) => {
  if (e.target === sjModal) sjModal.hidden = true;
});

function createSessionCardElement(session) {
  const card = document.createElement('article');
  card.className = `session-card${session.status === 'active' ? ' is-active-lesson' : ''}`;

  const statusText =
    session.status === 'active'
      ? (session.mode === 'independent' ? 'Відкрито (Самостійна)' : 'Іде урок')
      : session.status === 'ended'
        ? 'Завершено'
        : 'Заплановано';
  const statusClass =
    session.status === 'active' ? 'is-active' : session.status === 'ended' ? 'is-ended' : 'is-scheduled';

  const badges = document.createElement('div');
  badges.className = 'session-badges';
  badges.innerHTML = `<span class="status-pill ${statusClass}">${statusText}</span>`;

  const modeMeta = SESSION_MODE_META[normalizeSessionMode(session.mode)];
  const modeCls = session.mode === 'break' ? 'is-break' : session.mode === 'independent' ? 'is-scheduled' : 'is-active';
  badges.innerHTML += `<span class="status-pill ${modeCls}">${modeMeta.label}</span>`;
  badges.innerHTML += `<span class="status-pill">📎 Ресурсів: ${session.resources.length}</span>`;

  const title = document.createElement('h3');
  title.className = 'session-title';
  title.textContent = `${session.group} — ${session.topic}`;

  const meta = document.createElement('div');
  meta.className = 'session-meta';
  meta.innerHTML = `<span>🕒 ${escapeHtml(formatDateTimeUk(session.scheduledAt))}</span>`;
  if (session.classroomUrl) {
    meta.innerHTML += `<span><a href="${escapeHtml(
      session.classroomUrl
    )}" target="_blank" rel="noopener noreferrer" style="color:#8fd9af;">Classroom ↗</a></span>`;
  }

  card.append(badges, title, meta);

  if (session.boardNotes) {
    const notesEl = document.createElement('div');
    notesEl.className = 'session-notes-preview';
    notesEl.textContent = `Дошка: ${session.boardNotes}`;
    card.appendChild(notesEl);
  }

  // Перемикач статусу та формату
  const statusRow = document.createElement('div');
  statusRow.className = 'session-status-row';
  const statuses = [
    { id: 'scheduled', label: 'Заплановано' },
    { id: 'active', label: 'Активно' },
    { id: 'ended', label: 'Завершено' }
  ];
  for (const st of statuses) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `status-chip${session.status === st.id ? ' is-current' : ''}`;
    chip.textContent = st.label;
    chip.addEventListener('click', () => {
      if (session.status === st.id) return;
      if (st.id === 'active') {
        if (!confirmReplaceActiveSession(session.id)) return;
        setSessionStatus(session.id, 'active');
      } else if (st.id === 'ended') {
        if (
          session.status === 'active' &&
          !window.confirm(`Завершити урок «${session.group} — ${session.topic}» примусово?`)
        ) {
          return;
        }
        forceEndSession(session.id);
      } else {
        setSessionStatus(session.id, st.id);
      }
      renderActiveLessonBanner();
      renderSessionsList();
      showToast(`Статус змінено: ${st.label}`);
    });
    statusRow.appendChild(chip);
  }

  const modeChoices = [
    { id: 'lesson', label: '📚 Урок' },
    { id: 'independent', label: '📝 Самостійна' },
    { id: 'break', label: '☕ Перерва' }
  ];
  for (const m of modeChoices) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `status-chip${normalizeSessionMode(session.mode) === m.id ? ' is-current' : ''}`;
    chip.textContent = m.label;
    chip.addEventListener('click', () => {
      if (normalizeSessionMode(session.mode) === m.id) return;
      setSessionMode(session.id, m.id);
      renderActiveLessonBanner();
      renderSessionsList();
      showToast(`Режим змінено: ${m.label}`);
    });
    statusRow.appendChild(chip);
  }
  card.appendChild(statusRow);

  // Кнопки дій
  const actions = document.createElement('div');
  actions.className = 'session-actions';

  if (session.status === 'active') {
    const resumeLink = document.createElement('a');
    resumeLink.className = 'btn-primary';
    resumeLink.style.padding = '7px 11px';
    resumeLink.style.fontSize = '12.5px';
    resumeLink.href = `./room.html?session=${encodeURIComponent(session.id)}&role=teacher`;
    resumeLink.textContent = '🚪 Повернутися в кабінет';
    actions.appendChild(resumeLink);

    const endBtn = document.createElement('button');
    endBtn.type = 'button';
    endBtn.className = 'btn-danger-sm';
    endBtn.style.padding = '7px 11px';
    endBtn.textContent = '⏹️ Завершити примусово';
    endBtn.addEventListener('click', () => {
      if (!window.confirm(`Завершити урок «${session.group} — ${session.topic}» примусово?`)) return;
      forceEndSession(session.id);
      renderActiveLessonBanner();
      renderSessionsList();
      showToast('Урок завершено примусово');
    });
    actions.appendChild(endBtn);
  } else if (session.status === 'scheduled') {
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'btn-primary';
    startBtn.style.padding = '7px 11px';
    startBtn.style.fontSize = '12.5px';
    startBtn.textContent = '▶ Почати урок';
    startBtn.addEventListener('click', () => {
      if (!confirmReplaceActiveSession(session.id)) return;
      setSessionStatus(session.id, 'active');
      window.location.href = `./room.html?session=${encodeURIComponent(session.id)}&role=teacher`;
    });
    actions.appendChild(startBtn);
  } else {
    const restartBtn = document.createElement('button');
    restartBtn.type = 'button';
    restartBtn.className = 'btn-outline-sm';
    restartBtn.textContent = '🔄 Запустити повторно';
    restartBtn.addEventListener('click', () => {
      if (!confirmReplaceActiveSession(session.id)) return;
      setSessionStatus(session.id, 'active');
      window.location.href = `./room.html?session=${encodeURIComponent(session.id)}&role=teacher`;
    });
    actions.appendChild(restartBtn);
  }

  const copyLinkBtn = document.createElement('button');
  copyLinkBtn.type = 'button';
  copyLinkBtn.className = 'btn-secondary-sm';
  copyLinkBtn.textContent = 'Скопіювати посилання';
  copyLinkBtn.addEventListener('click', () => {
    copyText(buildSessionJoinUrl(session.id), 'Посилання для учнів скопійовано');
  });

  const copyInviteBtn = document.createElement('button');
  copyInviteBtn.type = 'button';
  copyInviteBtn.className = 'btn-secondary-sm';
  copyInviteBtn.textContent = 'Скопіювати запрошення';
  copyInviteBtn.addEventListener('click', () => {
    copyText(buildInvitationText(session), 'Текст запрошення скопійовано');
  });

  const dupBtn = document.createElement('button');
  dupBtn.type = 'button';
  dupBtn.className = 'btn-outline-sm';
  dupBtn.textContent = 'Дублювати для іншої групи';
  dupBtn.addEventListener('click', () => {
    const copy = duplicateSessionForGroup(session.id);
    if (copy) {
      renderSessionsList();
      loadSessionIntoForm(copy, true);
      showToast('Створено копію уроку — вкажіть нову групу');
    }
  });

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn-ghost-sm';
  editBtn.textContent = 'Редагувати';
  editBtn.addEventListener('click', () => {
    loadSessionIntoForm(getSessionById(session.id) || session, false);
  });

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'btn-ghost-sm';
  delBtn.style.color = '#f3b2b2';
  delBtn.textContent = 'Видалити';
  delBtn.addEventListener('click', () => {
    if (!window.confirm(`Видалити урок «${session.group} — ${session.topic}»?`)) return;
    deleteSession(session.id);
    if (editingSessionId === session.id) resetLessonForm();
    renderActiveLessonBanner();
    renderSessionsList();
    showToast('Урок видалено');
  });

  actions.append(copyLinkBtn, copyInviteBtn, dupBtn, editBtn, delBtn);

  const journalSnap = getJournalForSession(session);
  if ((session.status === 'active' || session.status === 'ended') && journalSnap) {
    const journalBtn = document.createElement('button');
    journalBtn.type = 'button';
    journalBtn.className = 'btn-outline-sm';
    const count = Array.isArray(journalSnap.attendees) ? journalSnap.attendees.length : 0;
    journalBtn.textContent = `📒 Журнал (${count})`;
    journalBtn.addEventListener('click', () => openSessionJournalModal(session, journalSnap));
    actions.appendChild(journalBtn);
  }

  card.appendChild(actions);
  return card;
}

function renderSessionsList() {
  const all = getSessions();
  const activeAndScheduled = all
    .filter((s) => s.status === 'active' || s.status === 'scheduled')
    .sort((a, b) => {
      if (a.status === 'active' && b.status !== 'active') return -1;
      if (b.status === 'active' && a.status !== 'active') return 1;
      return String(a.scheduledAt || '').localeCompare(String(b.scheduledAt || ''));
    });

  const ended = all
    .filter((s) => s.status === 'ended')
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  if (activeCountBadge) activeCountBadge.textContent = String(activeAndScheduled.length);
  if (endedCountBadge) endedCountBadge.textContent = String(ended.length);

  if (activeScheduledList) {
    activeScheduledList.innerHTML = '';
    if (!activeAndScheduled.length) {
      activeScheduledList.innerHTML =
        '<div class="empty-state">Немає активних або запланованих уроків. Створіть перший у формі ліворуч.</div>';
    } else {
      activeAndScheduled.forEach((s) => activeScheduledList.appendChild(createSessionCardElement(s)));
    }
  }

  if (endedList) {
    endedList.innerHTML = '';
    if (!ended.length) {
      endedList.innerHTML = '<div class="empty-state">Завершених уроків поки немає.</div>';
    } else {
      ended.forEach((s) => endedList.appendChild(createSessionCardElement(s)));
    }
  }
}

/* ==================== МОЇ УЛЮБЛЕНІ РЕСУРСИ ==================== */

favUrlInput?.addEventListener('input', () => {
  if (favTypeManuallyChanged) return;
  if (favTypeSelect) favTypeSelect.value = detectResourceType(favUrlInput.value);
});

favTypeSelect?.addEventListener('change', () => {
  favTypeManuallyChanged = true;
});

function resetFavForm() {
  editingFavoriteId = null;
  favTypeManuallyChanged = false;
  if (favFormTitle) favFormTitle.textContent = 'Додати матеріал у бібліотеку';
  if (favTitleInput) favTitleInput.value = '';
  if (favUrlInput) favUrlInput.value = '';
  if (favTypeSelect) favTypeSelect.value = 'link';
  if (favNoteInput) favNoteInput.value = '';
  if (favFormError) favFormError.hidden = true;
  if (btnFavSave) btnFavSave.textContent = 'Зберегти в улюблені';
  if (btnFavCancel) btnFavCancel.hidden = true;
}

favForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = (favTitleInput?.value || '').trim();
  const url = (favUrlInput?.value || '').trim();
  const type = favTypeSelect?.value || detectResourceType(url);
  const note = (favNoteInput?.value || '').trim();

  if (!title) {
    if (favFormError) {
      favFormError.textContent = 'Вкажіть назву матеріалу.';
      favFormError.hidden = false;
    }
    favTitleInput?.focus();
    return;
  }
  if (!url || !isValidHttpUrl(url)) {
    if (favFormError) {
      favFormError.textContent = 'Вкажіть коректний URL (https:// або http://).';
      favFormError.hidden = false;
    }
    favUrlInput?.focus();
    return;
  }
  if (favFormError) favFormError.hidden = true;

  if (editingFavoriteId) {
    updateFavorite(editingFavoriteId, { title, url, type, note });
    showToast('Улюблений ресурс оновлено');
  } else {
    addFavorite({ title, url, type, note });
    showToast('Додано в «Мої улюблені ресурси»');
  }
  resetFavForm();
  renderFavoritesList();
  renderDraftResources();
});

btnFavCancel?.addEventListener('click', resetFavForm);

function filterFavoritesList(query, typeFilter) {
  const q = (query || '').trim().toLowerCase();
  return getFavorites().filter((item) => {
    if (typeFilter && typeFilter !== 'all' && item.type !== typeFilter) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      (item.note || '').toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q)
    );
  });
}

function renderFavoritesList() {
  if (!favoritesList) return;
  const items = filterFavoritesList(favSearchInput?.value, favFilterType?.value);
  favoritesList.innerHTML = '';
  if (!items.length) {
    favoritesList.innerHTML =
      '<div class="empty-state">У бібліотеці поки немає відповідних ресурсів.</div>';
    return;
  }

  for (const fav of items) {
    const typeMeta = RESOURCE_TYPE_MAP[fav.type] || RESOURCE_TYPE_MAP.link;
    const card = document.createElement('div');
    card.className = 'fav-card';

    const info = document.createElement('div');
    info.className = 'fav-card-info';
    info.innerHTML = `
      <div class="resource-item-title">${typeMeta.icon} ${escapeHtml(fav.title)}</div>
      <div class="resource-item-meta">${escapeHtml(typeMeta.label)} · ${escapeHtml(getResourceDomain(fav.url))}${
      fav.note ? ` · ${escapeHtml(fav.note)}` : ''
    }</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'fav-card-actions';

    const openLink = document.createElement('a');
    openLink.className = 'icon-btn';
    openLink.href = fav.url;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.textContent = '↗';
    openLink.title = 'Відкрити в новій вкладці';

    const addToLessonBtn = document.createElement('button');
    addToLessonBtn.type = 'button';
    addToLessonBtn.className = 'btn-outline-sm';
    addToLessonBtn.textContent = '+ В поточний урок';
    addToLessonBtn.addEventListener('click', () => {
      draftResources.push({
        id: makeId('r'),
        title: fav.title,
        type: fav.type,
        url: fav.url,
        note: fav.note || ''
      });
      renderDraftResources();
      switchConsoleView('lessons');
      showToast(`Додано до уроку: ${fav.title}`);
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-ghost-sm';
    editBtn.textContent = 'Редагувати';
    editBtn.addEventListener('click', () => {
      editingFavoriteId = fav.id;
      favTypeManuallyChanged = true;
      if (favFormTitle) favFormTitle.textContent = 'Редагувати улюблений ресурс';
      if (favTitleInput) favTitleInput.value = fav.title;
      if (favUrlInput) favUrlInput.value = fav.url;
      if (favTypeSelect) favTypeSelect.value = fav.type;
      if (favNoteInput) favNoteInput.value = fav.note || '';
      if (btnFavSave) btnFavSave.textContent = 'Оновити ресурс';
      if (btnFavCancel) btnFavCancel.hidden = false;
      favTitleInput?.focus();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-ghost-sm';
    delBtn.style.color = '#f3b2b2';
    delBtn.textContent = 'Видалити';
    delBtn.addEventListener('click', () => {
      if (!window.confirm(`Видалити «${fav.title}» з улюблених?`)) return;
      deleteFavorite(fav.id);
      if (editingFavoriteId === fav.id) resetFavForm();
      renderFavoritesList();
      renderDraftResources();
      showToast('Ресурс видалено з улюблених');
    });

    actions.append(openLink, addToLessonBtn, editBtn, delBtn);
    card.append(info, actions);
    favoritesList.appendChild(card);
  }
}

favSearchInput?.addEventListener('input', renderFavoritesList);
favFilterType?.addEventListener('change', renderFavoritesList);

/* ==================== МОДАЛКА ВИБОРУ З УЛЮБЛЕНИХ ==================== */

function renderFavPicker() {
  if (!favPickerList) return;
  const items = filterFavoritesList(favPickerSearch?.value, favPickerType?.value);
  favPickerList.innerHTML = '';
  if (!items.length) {
    favPickerList.innerHTML =
      '<div class="empty-state">У бібліотеці ще немає збережених ресурсів.</div>';
    return;
  }

  for (const fav of items) {
    const typeMeta = RESOURCE_TYPE_MAP[fav.type] || RESOURCE_TYPE_MAP.link;
    const row = document.createElement('div');
    row.className = 'fav-card';
    row.innerHTML = `
      <div class="fav-card-info">
        <div class="resource-item-title">${typeMeta.icon} ${escapeHtml(fav.title)}</div>
        <div class="resource-item-meta">${escapeHtml(typeMeta.label)} · ${escapeHtml(getResourceDomain(fav.url))}</div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-primary';
    btn.style.padding = '7px 11px';
    btn.style.fontSize = '12.5px';
    btn.textContent = 'Додати';
    btn.addEventListener('click', () => {
      draftResources.push({
        id: makeId('r'),
        title: fav.title,
        type: fav.type,
        url: fav.url,
        note: fav.note || ''
      });
      renderDraftResources();
      if (favPickerModal) favPickerModal.hidden = true;
      showToast(`Додано: ${fav.title}`);
    });
    row.appendChild(btn);
    favPickerList.appendChild(row);
  }
}

btnOpenFavPicker?.addEventListener('click', () => {
  if (!favPickerModal) return;
  renderFavPicker();
  favPickerModal.hidden = false;
  favPickerSearch?.focus();
});
favPickerClose?.addEventListener('click', () => {
  if (favPickerModal) favPickerModal.hidden = true;
});
favPickerModal?.addEventListener('click', (e) => {
  if (e.target === favPickerModal) favPickerModal.hidden = true;
});
favPickerSearch?.addEventListener('input', renderFavPicker);
favPickerType?.addEventListener('change', renderFavPicker);

/* ==================== ПРОФІЛЬ ВЧИТЕЛЯ (АВАТАР У КОНСОЛІ) ==================== */

function updateTeacherAvatarButton() {
  if (!btnTeacherAvatar) return;
  const saved = loadSavedProfile('teacher');
  btnTeacherAvatar.textContent = saved?.displayName
    ? `🧑‍🏫 ${saved.displayName}`
    : '🧑‍🏫 Налаштувати аватара';
}

const teacherEditor = initAvatarEditor({
  fixedRole: 'teacher',
  saveLabel: 'Зберегти аватара вчителя',
  hideInspect: true,
  onEnter: async (saved) => {
    const authUser = getCurrentAuthUser();
    if (authUser?.isTeacher && saved) {
      const bound = saveProfile({
        ...saved,
        uid: authUser.uid,
        accountName: authUser.displayName || saved.accountName,
        role: 'teacher'
      });
      await saveCloudUserProfile(bound);
    }
    updateTeacherAvatarButton();
    showToast('Профіль і аватар вчителя збережено');
  }
});

btnTeacherAvatar?.addEventListener('click', () => {
  teacherEditor.open({ allowClose: true });
});

function ensureTeacherAvatarPrompt() {
  updateTeacherAvatarButton();
  if (!loadSavedProfile('teacher')) {
    teacherEditor.open({ allowClose: false });
  }
}

/* ==================== АКТИВНИЙ УРОК І ІНІЦІАЛІЗАЦІЯ ==================== */

function formatElapsedUk(startedAtIso) {
  const ts = startedAtIso ? Date.parse(startedAtIso) : NaN;
  if (!Number.isFinite(ts)) return '00:00';
  const totalSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function renderActiveLessonBanner() {
  const active = getActiveSession();
  if (btnHeaderEnterRoom) {
    if (active) {
      btnHeaderEnterRoom.href = `./room.html?session=${encodeURIComponent(active.id)}&role=teacher`;
      btnHeaderEnterRoom.textContent = '🚪 Повернутися в кабінет';
    } else {
      btnHeaderEnterRoom.href = './room.html?role=teacher';
      btnHeaderEnterRoom.textContent = '🚪 Відкрити 3D-кабінет';
    }
  }

  if (!activeLessonBanner) return;
  if (!active) {
    activeLessonBanner.hidden = true;
    return;
  }

  const modeMeta = SESSION_MODE_META[normalizeSessionMode(active.mode)] || SESSION_MODE_META.lesson;
  if (activeLessonTitle) {
    activeLessonTitle.textContent = `Триває сесія: ${active.group} — ${active.topic}`;
  }
  if (activeLessonMeta) {
    activeLessonMeta.textContent = `${modeMeta.label} · Час уроку: ${formatElapsedUk(active.startedAt)} · При оновленні сторінки урок не скидається`;
  }
  if (activeLessonResumeBtn) {
    activeLessonResumeBtn.href = `./room.html?session=${encodeURIComponent(active.id)}&role=teacher`;
  }
  activeLessonBanner.hidden = false;
}

btnHeaderEnterRoom?.addEventListener('click', (e) => {
  const active = getActiveSession();
  if (!active) {
    e.preventDefault();
    switchConsoleView('lessons');
    showToast('Спочатку запустіть урок у консолі («▶ Почати урок зараз») або перейдіть на «☕ Перерву»');
    btnStartNow?.focus?.();
  }
});

activeLessonEndBtn?.addEventListener('click', () => {
  const active = getActiveSession();
  if (!active) return;
  if (!window.confirm(`Завершити урок «${active.group} — ${active.topic}» примусово для всього класу?`)) {
    return;
  }
  forceEndSession(active.id);
  renderActiveLessonBanner();
  renderSessionsList();
  showToast('Урок завершено примусово');
});

function renderAll() {
  renderActiveLessonBanner();
  refreshGroupsDatalist();
  renderDraftResources();
  renderSessionsList();
  renderFavoritesList();
  updateTeacherAvatarButton();
}

subscribeSync(() => {
  if (!teacherConsole?.hidden) {
    renderActiveLessonBanner();
    renderSessionsList();
    renderFavoritesList();
    refreshGroupsDatalist();
  }
});

setInterval(() => {
  if (!teacherConsole?.hidden && activeLessonBanner && !activeLessonBanner.hidden) {
    renderActiveLessonBanner();
  }
}, 1000);

resetLessonForm();
const urlParams = new URLSearchParams(window.location.search);
let wasDoorOpenInTab = false;
try {
  wasDoorOpenInTab = sessionStorage.getItem(DOOR_OPEN_SESSION_KEY) === '1';
} catch {
  wasDoorOpenInTab = false;
}

function revealConsoleImmediately() {
  try {
    sessionStorage.setItem(DOOR_OPEN_SESSION_KEY, '1');
  } catch {
    // ігноруємо
  }
  if (doorStage) doorStage.hidden = true;
  if (teacherConsole) teacherConsole.hidden = false;
  if (urlParams.get('setupAvatar') === '1' || !loadSavedProfile('teacher')) {
    ensureTeacherAvatarPrompt();
  }
  renderAll();
}

let unsubCloudSessions = null;
let initialCloudSyncDone = false;

onAuthChange(async (authUser) => {
  const fbReady = isFirebaseEnabled();
  if (unsubCloudSessions) {
    unsubCloudSessions();
    unsubCloudSessions = null;
  }

  if (btnLocalTeacherFallback) {
    btnLocalTeacherFallback.hidden = !fbReady || Boolean(authUser?.isTeacher) || window.location.hostname !== '127.0.0.1';
  }

  if (!fbReady || localFallbackActive) {
    setCloudSyncHandlers(null);
    if (teacherAuthStatus) {
      teacherAuthStatus.hidden = false;
      teacherAuthStatus.className = 'door-auth-status';
      teacherAuthStatus.textContent = 'Локальний офлайн-режим';
    }
    if (urlParams.get('open') === '1' || wasDoorOpenInTab) {
      revealConsoleImmediately();
    }
    return;
  }

  if (authUser && authUser.isTeacher) {
    if (teacherAuthStatus) {
      teacherAuthStatus.hidden = false;
      teacherAuthStatus.className = 'door-auth-status is-ok';
      teacherAuthStatus.textContent = `🟢 Авторизовано: ${authUser.email}`;
    }
    if (btnOpenDoor) btnOpenDoor.textContent = '🚪 Відчинити кабінет';
    if (btnTeacherSwitchAccount) btnTeacherSwitchAccount.hidden = false;
    if (teacherCloudPill) {
      teacherCloudPill.hidden = false;
      teacherCloudPill.textContent = `🟢 ${authUser.email}`;
    }
    if (btnTeacherSignOut) btnTeacherSignOut.hidden = false;

    setCloudSyncHandlers({
      onSessionUpsert: (session) => upsertCloudSession(session),
      onSessionDelete: (sessionId) => deleteCloudSession(sessionId),
      onFavoritesSave: (favs) => saveCloudTeacherFavorites(favs, loadSavedProfile('teacher'))
    });

    const cloudProf = await loadCloudUserProfile(authUser.uid);
    const localProf = loadSavedProfile('teacher');
    if (cloudProf?.displayName) {
      const { favorites: _fav, ...profOnly } = cloudProf;
      saveProfile({
        ...profOnly,
        uid: authUser.uid,
        accountName: authUser.displayName || profOnly.accountName,
        role: 'teacher'
      });
    } else if (localProf) {
      const bound = saveProfile({
        ...localProf,
        uid: authUser.uid,
        accountName: authUser.displayName || localProf.accountName,
        role: 'teacher'
      });
      await saveCloudUserProfile(bound);
    }

    if (cloudProf?.favorites) {
      const cloudFavs = Array.isArray(cloudProf.favorites)
        ? cloudProf.favorites
        : Object.values(cloudProf.favorites);
      if (cloudFavs.length) {
        applyRemoteFavorites(cloudFavs);
      }
    } else {
      const localFavs = getFavorites();
      if (localFavs.length) {
        await saveCloudTeacherFavorites(localFavs, loadSavedProfile('teacher'));
      }
    }

    initialCloudSyncDone = false;
    unsubCloudSessions = subscribeCloudSessions((list, rawMap) => {
      if (!initialCloudSyncDone) {
        initialCloudSyncDone = true;
        if (!list.length) {
          const localSessions = getSessions();
          if (localSessions.length) {
            localSessions.forEach((s) => upsertCloudSession(s));
            renderAll();
            return;
          }
        }
      }
      applyRemoteSessions(list, rawMap);
      renderAll();
    });

    if (urlParams.get('open') === '1' || wasDoorOpenInTab) {
      revealConsoleImmediately();
    } else {
      renderAll();
    }
  } else if (authUser && !authUser.isTeacher) {
    setCloudSyncHandlers(null);
    if (teacherConsole) teacherConsole.hidden = true;
    if (doorStage) doorStage.hidden = false;
    if (teacherAuthStatus) {
      teacherAuthStatus.hidden = false;
      teacherAuthStatus.className = 'door-auth-status is-denied';
      teacherAuthStatus.textContent = `⛔ Акаунт ${authUser.email} не є акаунтом викладача`;
    }
    if (btnOpenDoor) btnOpenDoor.textContent = '🔐 Увійти як викладач';
    if (btnTeacherSwitchAccount) btnTeacherSwitchAccount.hidden = false;
    if (teacherCloudPill) teacherCloudPill.hidden = true;
    if (btnTeacherSignOut) btnTeacherSignOut.hidden = true;
  } else {
    setCloudSyncHandlers(null);
    if (teacherConsole) teacherConsole.hidden = true;
    if (doorStage) doorStage.hidden = false;
    if (teacherAuthStatus) {
      teacherAuthStatus.hidden = false;
      teacherAuthStatus.className = 'door-auth-status';
      teacherAuthStatus.textContent = '🔐 Потрібен вхід через Google-акаунт викладача';
    }
    if (btnOpenDoor) btnOpenDoor.textContent = '🔐 Увійти через Google і відчинити';
    if (btnTeacherSwitchAccount) btnTeacherSwitchAccount.hidden = true;
    if (teacherCloudPill) teacherCloudPill.hidden = true;
    if (btnTeacherSignOut) btnTeacherSignOut.hidden = true;
  }
});

if (!isFirebaseEnabled() || localFallbackActive) {
  if (urlParams.get('open') === '1' || wasDoorOpenInTab) {
    revealConsoleImmediately();
  }
} else {
  waitForAuthReady();
}
renderAll();
