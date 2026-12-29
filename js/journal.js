/**
 * Модуль журналу відвідувань кабінету №11:
 * - налаштування сесії вчителем (група, дата, тема уроку);
 * - фіксація присутніх (ПІБ, місце, час);
 * - формування та завантаження звіту у форматі Word (.doc) з таблицею;
 * - друк звіту.
 */

const STORAGE_KEY = '11room_journal_v1';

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

export function initJournal({ boardState } = {}) {
  const modal = document.getElementById('journal-modal');
  const closeBtn = document.getElementById('journal-modal-close');
  const groupInput = document.getElementById('journal-group');
  const dateInput = document.getElementById('journal-date');
  const topicInput = document.getElementById('journal-topic');
  const studentNameInput = document.getElementById('journal-student-name');
  const addStudentBtn = document.getElementById('journal-add-student');
  const tableBody = document.getElementById('journal-table-body');
  const countEl = document.getElementById('journal-count');
  const downloadBtn = document.getElementById('journal-download-doc');
  const printBtn = document.getElementById('journal-print');

  let state = {
    group: '11-А',
    date: getTodayDisplay(),
    topic: '11room • Онлайн-кабінет біології та екології',
    attendees: []
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = {
        ...state,
        ...parsed,
        date: getTodayDisplay(), // Дата завжди актуальна з системи при відкритті
        attendees: Array.isArray(parsed.attendees) ? parsed.attendees : []
      };
    }
  } catch {
    // Ігноруємо помилки localStorage
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ігноруємо помилки localStorage
    }
  }

  function syncScene() {
    boardState?.updateChalkboard?.({
      date: state.date,
      topic: state.topic
    });
    boardState?.updateTeacherMonitor?.({
      visits: state.attendees.length
    });
  }

  function renderTable() {
    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (state.attendees.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="5" class="journal-empty">Список присутніх порожній. Оберіть парту або додайте ПІБ учня вище.</td>';
      tableBody.appendChild(tr);
    } else {
      state.attendees.forEach((item, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${idx + 1}</td>
          <td>${escapeHtml(item.fullName)}</td>
          <td>${escapeHtml(item.seatLabel || '—')}</td>
          <td>${escapeHtml(item.joinedAt || '')}</td>
          <td class="journal-no-print">
            <button type="button" class="journal-del-btn" data-del-id="${escapeHtml(item.id)}" title="Видалити">✕</button>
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
    renderTable();
  }

  function addAttendee(fullName, seatLabel = '—', seatId = null) {
    const cleanName = String(fullName || '').trim();
    if (!cleanName) return;

    // Якщо фіксується те саме місце — оновлюємо запис, щоб не дублювати
    if (seatId) {
      const existing = state.attendees.find((a) => a.seatId === seatId);
      if (existing) {
        existing.joinedAt = getNowTime();
        if (cleanName && !cleanName.startsWith('Учень (')) {
          existing.fullName = cleanName;
        }
        persist();
        renderTable();
        syncScene();
        return;
      }
    }

    state.attendees.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fullName: cleanName,
      seatLabel,
      seatId,
      joinedAt: getNowTime()
    });
    persist();
    renderTable();
    syncScene();
  }

  function removeAttendee(id) {
    state.attendees = state.attendees.filter((a) => a.id !== id);
    persist();
    renderTable();
    syncScene();
  }

  function recordSeatVisit(seat) {
    if (!seat || seat.role !== 'student') return;
    addAttendee(`Учень (${seat.label})`, seat.label, seat.id);
  }

  function downloadWordReport() {
    const rowsHtml = state.attendees.length
      ? state.attendees.map((item, idx) => `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td>${escapeHtml(item.fullName)}</td>
            <td>${escapeHtml(item.seatLabel || '—')}</td>
            <td style="text-align:center;">${escapeHtml(item.joinedAt || '')}</td>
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
              <th style="width: 48%;">ПІБ присутнього</th>
              <th style="width: 26%;">Місце в кабінеті</th>
              <th style="width: 18%;">Час фіксації</th>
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

  // Події форми
  if (groupInput) {
    groupInput.addEventListener('input', () => {
      state.group = groupInput.value.trim() || '—';
      persist();
    });
  }
  if (dateInput) {
    dateInput.addEventListener('input', () => {
      state.date = dateInput.value.trim() || getTodayDisplay();
      persist();
      syncScene();
    });
  }
  if (topicInput) {
    topicInput.addEventListener('input', () => {
      state.topic = topicInput.value.trim() || '11room • Онлайн-кабінет біології та екології';
      persist();
      syncScene();
    });
  }

  if (addStudentBtn && studentNameInput) {
    const handleAdd = () => {
      const val = studentNameInput.value.trim();
      if (!val) return;
      addAttendee(val, 'Додано вчителем');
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
      const btn = e.target.closest('[data-del-id]');
      if (btn) removeAttendee(btn.dataset.delId);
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

  // Початкова синхронізація з дошкою та монітором
  syncForm();
  syncScene();

  return {
    openModal,
    closeModal,
    recordSeatVisit,
    addAttendee,
    downloadWordReport,
    getState: () => ({ ...state })
  };
}
