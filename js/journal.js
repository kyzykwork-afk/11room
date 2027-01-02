/**
 * Модуль журналу відвідувань кабінету №11:
 * - налаштування уроку вчителем (група, дата, тема уроку, нотатки для дошки);
 * - розумна фіксація присутніх за ключем uid із журналом подій events ([{ type: 'in'|'out', time }]);
 * - формування та завантаження звіту у форматі Word (.doc) з таблицею;
 * - друк звіту та двостороння синхронізація з консоллю вчителя.
 */
import { getSessionJournals, saveSessionJournalSnapshot } from './sessions.js?v=65';

const STORAGE_KEY = '11room_journal_v2';

function getTodayDisplay() {
  return new Date().toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function getNowTime() {
  return new Date().toLocaleTimeString('uk-UA', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTimeSummary(item) {
  const events = Array.isArray(item.events) ? item.events : [];
  const inEvents = events.filter((e) => e.type === 'in');
  const firstTime = inEvents[0]?.time || item.joinedAt || '';
  if (inEvents.length > 1) {
    return `${firstTime} (+${inEvents.length - 1} вх.)`;
  }
  return firstTime;
}

export function initJournal({ boardState, onBoardSync, onSessionFieldsChange } = {}) {
  const modal = document.getElementById('journal-modal');
  const closeBtn = document.getElementById('journal-modal-close');
  const groupInput = document.getElementById('journal-group');
  const dateInput = document.getElementById('journal-date');
  const topicInput = document.getElementById('journal-topic');
  const notesInput = document.getElementById('journal-notes');
  const studentNameInput = document.getElementById('journal-student-name');
  const addStudentBtn = document.getElementById('journal-add-student');
  const tableBody = document.getElementById('journal-table-body');
  const countEl = document.getElementById('journal-count');
  const downloadBtn = document.getElementById('journal-download-doc');
  const printBtn = document.getElementById('journal-print');

  let skipRecording = false;
  let cloudHandlers = null;
  let state = {
    sessionId: null,
    group: '11-А',
    date: getTodayDisplay(),
    topic: '11room • Онлайн-кабінет біології та екології',
    notes: '',
    attendees: [] // { uid, fullName, seatLabel, seatId, joinedAt, events: [{ type: 'in'|'out', time }] }
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = {
        ...state,
        ...parsed,
        date: getTodayDisplay(),
        attendees: Array.isArray(parsed.attendees) ? parsed.attendees : []
      };
    }
  } catch {
    // Ігноруємо помилки localStorage
  }

  function persist() {
    if (skipRecording) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (state.sessionId) {
        saveSessionJournalSnapshot(state.sessionId, state);
      }
    } catch {
      // Ігноруємо помилки localStorage
    }
  }

  function syncScene() {
    if (onBoardSync) {
      onBoardSync({
        date: state.date,
        topic: state.topic,
        notes: state.notes,
        visits: state.attendees.length
      });
    } else {
      boardState?.updateChalkboard?.({
        date: state.date,
        topic: state.topic,
        notes: state.notes
      });
      boardState?.updateTeacherMonitor?.({
        visits: state.attendees.length
      });
    }
  }

  function renderTable() {
    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (state.attendees.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="5" class="journal-empty">Список присутніх порожній. Увійдіть як учень або додайте ПІБ учня вище.</td>';
      tableBody.appendChild(tr);
    } else {
      state.attendees.forEach((item, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${idx + 1}</td>
          <td>${escapeHtml(item.fullName)}</td>
          <td>${escapeHtml(item.seatLabel || '—')}</td>
          <td>${escapeHtml(formatTimeSummary(item))}</td>
          <td class="journal-no-print">
            <button type="button" class="journal-del-btn" data-del-uid="${escapeHtml(item.uid)}" title="Видалити">✕</button>
          </td>
        `;
        tableBody.appendChild(tr);
      });
    }

    if (countEl) {
      countEl.textContent = String(state.attendees.length);
    }
  }

  function syncForm() {
    if (groupInput) groupInput.value = state.group;
    if (dateInput) dateInput.value = state.date;
    if (topicInput) topicInput.value = state.topic;
    if (notesInput) notesInput.value = state.notes || '';
    renderTable();
  }

  /**
   * Реєструє або оновлює присутність користувача за його унікальним uid без дублювання рядків.
   */
  function upsertAttendee({ uid, fullName, role = 'student', seatLabel = '—', seatId = null, recordEvent = false, fromRemote = false }) {
    if (skipRecording) return;
    const cleanName = String(fullName || '').trim();
    if (!cleanName || !uid) return;

    const now = getNowTime();
    let targetItem = state.attendees.find((a) => a.uid === uid);

    if (targetItem) {
      targetItem.fullName = cleanName;
      if (role) targetItem.role = role;
      if (seatLabel && seatLabel !== '—') targetItem.seatLabel = seatLabel;
      if (seatId) targetItem.seatId = seatId;
      if (!Array.isArray(targetItem.events)) targetItem.events = [];
      if (recordEvent) {
        targetItem.events.push({ type: 'in', time: now });
      }
    } else {
      targetItem = {
        uid,
        fullName: cleanName,
        role: role || 'student',
        seatLabel,
        seatId,
        joinedAt: now,
        events: [{ type: 'in', time: now }]
      };
      state.attendees.push(targetItem);
    }

    persist();
    renderTable();
    syncScene();
    if (!fromRemote) {
      cloudHandlers?.onUpsertEntry?.(targetItem);
    }
  }

  function removeAttendee(uid) {
    state.attendees = state.attendees.filter((a) => a.uid !== uid);
    persist();
    renderTable();
    syncScene();
    cloudHandlers?.onDeleteEntry?.(uid);
  }

  function recordSeatVisit(seat, profile = null) {
    if (!seat || seat.role !== 'student') return;
    const uid = profile?.uid || seat.id;
    const name = profile?.displayName || `Учень (${seat.label})`;
    upsertAttendee({
      uid,
      fullName: name,
      seatLabel: seat.label,
      seatId: seat.id,
      recordEvent: false
    });
  }

  function downloadWordReport() {
    const rowsHtml = state.attendees.length
      ? state.attendees.map((item, idx) => `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td>${escapeHtml(item.fullName)}</td>
            <td>${escapeHtml(item.seatLabel || '—')}</td>
            <td style="text-align:center;">${escapeHtml(formatTimeSummary(item))}</td>
          </tr>
        `).join('')
      : `<tr><td colspan="4" style="text-align:center;color:#666;">Присутніх не зафіксовано</td></tr>`;

    const docHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>Звіт відвідувань — 11room</title>
        <style>
          body { font-family: "Times New Roman", serif; font-size: 12pt; color: #111; }
          h1 { font-size: 16pt; text-align: center; margin-bottom: 12pt; }
          .meta { margin-bottom: 12pt; line-height: 1.5; }
          table { width: 100%; border-collapse: collapse; margin-top: 8pt; }
          th, td { border: 1px solid #000; padding: 5pt 7pt; font-size: 11pt; }
          th { background-color: #e8efe9; text-align: center; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>ЗВІТ ВІДВІДУВАНЬ ОНЛАЙН-УРОКУ (11room)</h1>
        <div class="meta">
          <div><b>Група:</b> ${escapeHtml(state.group)}</div>
          <div><b>Дата:</b> ${escapeHtml(state.date)}</div>
          <div><b>Тема уроку:</b> ${escapeHtml(state.topic)}</div>
          <div><b>Кількість присутніх:</b> ${state.attendees.length}</div>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width: 8%;">№</th>
              <th style="width: 46%;">ПІБ присутнього</th>
              <th style="width: 24%;">Місце в кабінеті</th>
              <th style="width: 22%;">Час входу</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeGroup = (state.group || 'клас').replace(/[^\p{L}\p{N}_-]+/gu, '_');
    const isoDate = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `Звіт_відвідувань_${safeGroup}_${isoDate}.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openModal() {
    if (!modal) return;
    syncForm();
    modal.hidden = false;
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
  }

  if (groupInput) {
    groupInput.addEventListener('input', () => {
      state.group = groupInput.value.trim() || '—';
      persist();
      cloudHandlers?.onMetaSave?.(state);
      onSessionFieldsChange?.({
        sessionId: state.sessionId,
        group: state.group,
        topic: state.topic,
        boardNotes: state.notes
      });
    });
  }
  if (dateInput) {
    dateInput.addEventListener('input', () => {
      state.date = dateInput.value.trim() || getTodayDisplay();
      persist();
      cloudHandlers?.onMetaSave?.(state);
      syncScene();
    });
  }
  if (topicInput) {
    topicInput.addEventListener('input', () => {
      state.topic = topicInput.value.trim() || '11room • Онлайн-кабінет біології та екології';
      persist();
      cloudHandlers?.onMetaSave?.(state);
      syncScene();
      onSessionFieldsChange?.({
        sessionId: state.sessionId,
        group: state.group,
        topic: state.topic,
        boardNotes: state.notes
      });
    });
  }
  if (notesInput) {
    notesInput.addEventListener('input', () => {
      state.notes = notesInput.value.trim();
      persist();
      cloudHandlers?.onMetaSave?.(state);
      syncScene();
      onSessionFieldsChange?.({
        sessionId: state.sessionId,
        group: state.group,
        topic: state.topic,
        boardNotes: state.notes
      });
    });
  }

  function applySessionConfig({ sessionId, group, date, topic, notes } = {}) {
    skipRecording = false;
    if (sessionId && state.sessionId !== sessionId) {
      const snaps = getSessionJournals();
      state.sessionId = sessionId;
      state.attendees = Array.isArray(snaps[sessionId]?.attendees) ? snaps[sessionId].attendees : [];
    } else if (sessionId) {
      state.sessionId = sessionId;
    }
    if (group !== undefined) state.group = group || '—';
    if (date !== undefined) state.date = date || getTodayDisplay();
    if (topic !== undefined) state.topic = topic || '11room • Онлайн-кабінет біології та екології';
    if (notes !== undefined) state.notes = notes || '';
    persist();
    syncForm();
    syncScene();
  }

  function applyRemoteJournal(cloudData, isTeacherViewer = false) {
    if (!cloudData || typeof cloudData !== 'object') return;
    if (isTeacherViewer) {
      if (cloudData.meta && typeof cloudData.meta === 'object') {
        if (cloudData.meta.group) state.group = cloudData.meta.group;
        if (cloudData.meta.date) state.date = cloudData.meta.date;
        if (cloudData.meta.topic) state.topic = cloudData.meta.topic;
        if (typeof cloudData.meta.notes === 'string') state.notes = cloudData.meta.notes;
      }
      if (cloudData.entries && typeof cloudData.entries === 'object') {
        const remoteList = Object.values(cloudData.entries).filter((e) => e && e.uid && e.fullName);
        if (remoteList.length) {
          const map = new Map();
          for (const localItem of state.attendees) {
            if (localItem?.uid && String(localItem.uid).startsWith('manual-')) {
              map.set(localItem.uid, localItem);
            }
          }
          for (const rItem of remoteList) {
            map.set(rItem.uid, {
              uid: rItem.uid,
              fullName: rItem.fullName,
              role: rItem.role || 'student',
              seatLabel: rItem.seatLabel || '—',
              seatId: rItem.seatId || null,
              joinedAt: rItem.joinedAt || '',
              events: Array.isArray(rItem.events) ? rItem.events : []
            });
          }
          state.attendees = Array.from(map.values());
        } else {
          state.attendees = state.attendees.filter((a) => String(a.uid).startsWith('manual-'));
        }
      }
      persist();
      syncForm();
      syncScene();
    } else if (cloudData.uid && cloudData.fullName) {
      upsertAttendee({ ...cloudData, fromRemote: true });
    }
  }

  function setCloudHandlers(handlers) {
    cloudHandlers = handlers || null;
  }

  function setBreakOnlyMode(enabled) {
    skipRecording = Boolean(enabled);
  }

  if (addStudentBtn && studentNameInput) {
    const handleAdd = () => {
      const val = studentNameInput.value.trim();
      if (!val) return;
      upsertAttendee({
        uid: `manual-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        fullName: val,
        seatLabel: 'Додано вчителем',
        recordEvent: true
      });
      studentNameInput.value = '';
      studentNameInput.focus();
    };
    addStudentBtn.addEventListener('click', handleAdd);
    studentNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAdd();
    });
  }

  if (tableBody) {
    tableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-uid]');
      if (btn) removeAttendee(btn.dataset.delUid);
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', downloadWordReport);
  }
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });

  syncForm();
  syncScene();

  return {
    openModal,
    closeModal,
    upsertAttendee,
    recordSeatVisit,
    downloadWordReport,
    applySessionConfig,
    applyRemoteJournal,
    setCloudHandlers,
    setBreakOnlyMode,
    getVisitsCount: () => state.attendees.length,
    getState: () => ({ ...state })
  };
}
