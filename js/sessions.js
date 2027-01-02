export const SESSIONS_STORAGE_KEY = '11room_sessions';
export const FAVORITES_STORAGE_KEY = '11room_favorite_resources';
export const SESSION_JOURNALS_STORAGE_KEY = '11room_session_journals';
export const SESSION_RUNTIME_STORAGE_KEY = '11room_session_runtime_v1';
export const TEACHER_PRESENCE_STORAGE_KEY = '11room_teacher_presence';
export const SYNC_CHANNEL_NAME = '11room_sync';

export const SESSION_MODE_META = {
  lesson: {
    id: 'lesson',
    label: '📚 Урок',
    shortLabel: 'Урок',
    description: 'За участю вчителя: дошку й екран контролює вчитель'
  },
  independent: {
    id: 'independent',
    label: '📝 Самостійна робота',
    shortLabel: 'Самостійна робота',
    description: 'Учні самостійно відкривають матеріали, ходять і взаємодіють'
  },
  break: {
    id: 'break',
    label: '☕ Перерва',
    shortLabel: 'Перерва',
    description: 'Відпочинок і спілкування, екран і посилання вимкнено'
  }
};

export function normalizeSessionMode(mode) {
  if (mode === 'independent' || mode === 'self_study') return 'independent';
  if (mode === 'break') return 'break';
  return 'lesson';
}

export const RESOURCE_TYPES = [
  { id: 'simulator', label: '3D-симулятор', icon: '🧬' },
  { id: 'youtube', label: 'YouTube', icon: '▶️' },
  { id: 'slides', label: 'Презентація', icon: '📊' },
  { id: 'video', label: 'Відео', icon: '🎬' },
  { id: 'test', label: 'Тест / Контрольна', icon: '📝' },
  { id: 'link', label: 'Вебпосилання', icon: '🔗' }
];

export const RESOURCE_TYPE_MAP = Object.fromEntries(RESOURCE_TYPES.map((t) => [t.id, t]));

let broadcastChannel = null;
function getChannel() {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!broadcastChannel) {
    try {
      broadcastChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    } catch {
      broadcastChannel = null;
    }
  }
  return broadcastChannel;
}

export function makeId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function isValidHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidHttpsOrEmpty(raw) {
  const val = (raw || '').trim();
  if (!val) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function extractGoogleDriveFileId(rawUrl) {
  try {
    const u = new URL((rawUrl || '').trim());
    const host = u.hostname.toLowerCase();
    const path = u.pathname;

    if (host.includes('docs.google.com')) {
      const pubMatch = path.match(/\/presentation\/d\/e\/([a-zA-Z0-9_-]{10,})/);
      if (pubMatch?.[1]) {
        return { id: pubMatch[1], isPublished: true, sourceHost: 'docs' };
      }
      if (path.includes('/presentation')) {
        const docMatch = path.match(/\/presentation\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{10,})/);
        if (docMatch?.[1]) {
          return { id: docMatch[1], isPublished: false, sourceHost: 'docs' };
        }
      }
      if (path.includes('/viewer')) {
        const srcId = u.searchParams.get('srcid');
        if (srcId && /^[a-zA-Z0-9_-]{10,}$/.test(srcId)) {
          return { id: srcId, isPublished: false, sourceHost: 'drive' };
        }
      }
    }

    if (host === 'drive.google.com' || host.endsWith('.drive.google.com')) {
      const fileMatch = path.match(/\/(?:u\/\d+\/)?file\/d\/([a-zA-Z0-9_-]{10,})/);
      if (fileMatch?.[1]) {
        return { id: fileMatch[1], isPublished: false, sourceHost: 'drive' };
      }
      const queryId = u.searchParams.get('id');
      if (queryId && /^[a-zA-Z0-9_-]{10,}$/.test(queryId)) {
        return { id: queryId, isPublished: false, sourceHost: 'drive' };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function detectResourceType(rawUrl) {
  const val = (rawUrl || '').trim().toLowerCase();
  if (!val) return 'link';
  try {
    const u = new URL(val);
    const host = u.hostname;
    const path = u.pathname;
    if (host.includes('youtube.com') || host === 'youtu.be' || host.endsWith('.youtu.be')) {
      return 'youtube';
    }
    if (
      (host.includes('docs.google.com') && path.includes('/presentation')) ||
      extractGoogleDriveFileId(rawUrl)
    ) {
      return 'slides';
    }
    if (
      (host.includes('docs.google.com') && path.includes('/forms')) ||
      host === 'forms.gle' ||
      host.includes('classtime.com') ||
      host.includes('naurok.com.ua') ||
      host.includes('vseosvita.ua') ||
      host.includes('quizizz.com') ||
      host.includes('kahoot.it') ||
      host.includes('kahoot.com')
    ) {
      return 'test';
    }
    if (path.endsWith('.mp4') || path.endsWith('.webm')) {
      return 'video';
    }
    if (host.endsWith('github.io') || host.includes('kyzyklab.pp.ua')) {
      return 'simulator';
    }
  } catch {
    if (val.includes('youtube.com') || val.includes('youtu.be')) return 'youtube';
    if (val.includes('docs.google.com/presentation') || val.includes('drive.google.com/file/d/') || val.includes('drive.google.com/open?id=')) return 'slides';
    if (val.includes('docs.google.com/forms') || val.includes('forms.gle') || val.includes('naurok') || val.includes('vseosvita') || val.includes('classtime')) return 'test';
    if (/\.(mp4|webm)(\?|#|$)/i.test(val)) return 'video';
    if (val.includes('github.io') || val.includes('kyzyklab.pp.ua')) return 'simulator';
  }
  return 'link';
}

export function getResourceDomain(rawUrl) {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'локальний ресурс';
  }
}

export function extractYouTubeId(rawUrl) {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    if (host === 'youtu.be' || host.endsWith('.youtu.be')) {
      return u.pathname.replace(/^\/+/, '').split('/')[0] || null;
    }
    if (host.includes('youtube.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v');
      const parts = u.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'shorts' || p === 'embed' || p === 'live');
      if (markerIdx >= 0 && parts[markerIdx + 1]) return parts[markerIdx + 1];
    }
  } catch {
    return null;
  }
  return null;
}

export function buildGoogleSlidesEmbedUrl(rawUrl) {
  const driveInfo = extractGoogleDriveFileId(rawUrl);
  if (driveInfo) {
    if (driveInfo.isPublished) {
      return `https://docs.google.com/presentation/d/e/${encodeURIComponent(driveInfo.id)}/embed?start=false&loop=false&delayms=3000`;
    }
    if (driveInfo.sourceHost === 'drive') {
      return `https://drive.google.com/file/d/${encodeURIComponent(driveInfo.id)}/preview`;
    }
    return `https://docs.google.com/presentation/d/${encodeURIComponent(driveInfo.id)}/embed?start=false&loop=false&delayms=3000`;
  }
  return rawUrl;
}

export function buildGoogleDriveEmbedAlternatives(rawUrl) {
  const driveInfo = extractGoogleDriveFileId(rawUrl);
  if (!driveInfo) return [];
  const safeId = encodeURIComponent(driveInfo.id);
  if (driveInfo.isPublished) {
    return [
      {
        label: 'Google Slides',
        src: `https://docs.google.com/presentation/d/e/${safeId}/embed?start=false&loop=false&delayms=3000`
      }
    ];
  }
  const slidesOpt = {
    label: 'Google Slides',
    src: `https://docs.google.com/presentation/d/${safeId}/embed?start=false&loop=false&delayms=3000`
  };
  const driveOpt = {
    label: 'Drive Preview',
    src: `https://drive.google.com/file/d/${safeId}/preview`
  };
  return driveInfo.sourceHost === 'drive'
    ? [driveOpt, slidesOpt]
    : [slidesOpt, driveOpt];
}

export function buildResourceEmbed(resource, { startSec = 0, autoplay = false } = {}) {
  if (!resource) return { kind: 'link', src: '', fallbackUrl: '', domain: '', alternatives: [] };
  const rawUrl = (resource.url || '').trim();
  const domain = getResourceDomain(rawUrl);

  if (resource.type === 'youtube') {
    const ytId = extractYouTubeId(rawUrl);
    if (ytId) {
      const params = new URLSearchParams({
        rel: '0',
        playsinline: '1',
        enablejsapi: '1'
      });
      if (startSec > 1) {
        params.set('start', String(Math.floor(startSec)));
      }
      if (autoplay) {
        params.set('autoplay', '1');
        params.set('mute', '1');
      }
      if (typeof window !== 'undefined' && /^https?:/i.test(window.location?.origin || '')) {
        params.set('origin', window.location.origin);
      }
      return {
        kind: 'iframe',
        src: `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?${params.toString()}`,
        fallbackUrl: rawUrl,
        domain,
        alternatives: []
      };
    }
  }

  const driveAlternatives = buildGoogleDriveEmbedAlternatives(rawUrl);
  if (resource.type === 'slides' || driveAlternatives.length > 0) {
    const src = driveAlternatives[0]?.src || buildGoogleSlidesEmbedUrl(rawUrl);
    return {
      kind: 'iframe',
      src,
      fallbackUrl: rawUrl,
      domain,
      alternatives: driveAlternatives
    };
  }

  if (resource.type === 'video') {
    if (isValidHttpUrl(rawUrl) || rawUrl.startsWith('blob:')) {
      return { kind: 'video', src: rawUrl, fallbackUrl: rawUrl, domain, alternatives: [] };
    }
    return { kind: 'link', src: '', fallbackUrl: rawUrl, domain, alternatives: [] };
  }

  if (isValidHttpUrl(rawUrl)) {
    return { kind: 'iframe', src: rawUrl, fallbackUrl: rawUrl, domain, alternatives: [] };
  }
  return { kind: 'link', src: '', fallbackUrl: rawUrl, domain, alternatives: [] };
}

function sanitizeResource(item = {}) {
  const url = String(item.url || '').trim();
  const type = RESOURCE_TYPE_MAP[item.type] ? item.type : detectResourceType(url);
  return {
    id: item.id || makeId('r'),
    title: String(item.title || '').trim() || 'Навчальний матеріал',
    type,
    url,
    note: String(item.note || '').trim(),
    onBoard: Boolean(item.onBoard)
  };
}

function sanitizeSession(item = {}) {
  const status = ['scheduled', 'active', 'ended'].includes(item.status) ? item.status : 'scheduled';
  const mode = normalizeSessionMode(item.mode);
  return {
    id: item.id || makeId('s'),
    group: String(item.group || '').trim() || 'Група',
    scheduledAt: String(item.scheduledAt || '').trim(),
    topic: String(item.topic || '').trim() || 'Тема уроку',
    boardNotes: String(item.boardNotes || '').trim(),
    classroomUrl: String(item.classroomUrl || '').trim(),
    resources: Array.isArray(item.resources) ? item.resources.map(sanitizeResource) : [],
    status,
    mode,
    activeResourceId: item.activeResourceId || null,
    lights: item.lights && typeof item.lights === 'object' ? item.lights : null,
    speakingUid: item.speakingUid || null,
    playback: item.playback && typeof item.playback === 'object' ? item.playback : null,
    teacherPresence: item.teacherPresence && typeof item.teacherPresence === 'object' ? item.teacherPresence : null,
    startedAt: item.startedAt || (status === 'active' ? new Date().toISOString() : null),
    endedAt: item.endedAt || null,
    createdAt: item.createdAt || new Date().toISOString()
  };
}

let cloudSyncHandlers = null;

export function setCloudSyncHandlers(handlers = null) {
  cloudSyncHandlers = handlers;
}

export function applyRemoteSessions(remoteList = [], rawMap = null) {
  const normalized = (Array.isArray(remoteList) ? remoteList : []).map(sanitizeSession);
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ігноруємо
  }

  // Синхронізуємо індикатор присутності вчителя зі спільної бази
  const active = normalized.find((s) => s.status === 'active' || s.mode === 'independent') || null;
  const tp = active?.teacherPresence || rawMap?.standalone_break?.teacherPresence || null;
  if (tp && typeof tp === 'object') {
    const payload = {
      inRoom: Boolean(tp.inRoom),
      sessionId: active?.id || (rawMap?.standalone_break ? 'standalone_break' : null),
      mode: active ? normalizeSessionMode(active.mode) : 'break',
      updatedAt: Number(tp.updatedAt || Date.now())
    };
    try {
      localStorage.setItem(TEACHER_PRESENCE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ігноруємо
    }
  }

  publishSync({ type: 'cloud_sessions' });
  return normalized;
}

export function applyRemoteFavorites(remoteFavorites = []) {
  const normalized = (Array.isArray(remoteFavorites) ? remoteFavorites : []).map((item) => ({
    ...sanitizeResource(item),
    createdAt: item.createdAt || new Date().toISOString()
  }));
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ігноруємо
  }
  publishSync({ type: 'favorites_updated' });
  return normalized;
}

function readAllRuntimes() {
  try {
    const raw = localStorage.getItem(SESSION_RUNTIME_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getSessionRuntime(sessionId) {
  if (!sessionId) return null;
  const all = readAllRuntimes();
  return all[sessionId] || null;
}

export function saveSessionRuntime(sessionId, patch = {}) {
  if (!sessionId) return null;
  try {
    const all = readAllRuntimes();
    const prev = all[sessionId] && typeof all[sessionId] === 'object' ? all[sessionId] : {};
    const next = {
      ...prev,
      ...patch,
      updatedAt: Date.now()
    };
    all[sessionId] = next;
    localStorage.setItem(SESSION_RUNTIME_STORAGE_KEY, JSON.stringify(all));
    return next;
  } catch {
    return null;
  }
}

export function clearSessionRuntime(sessionId) {
  if (!sessionId) return;
  try {
    const all = readAllRuntimes();
    if (Object.prototype.hasOwnProperty.call(all, sessionId)) {
      delete all[sessionId];
      localStorage.setItem(SESSION_RUNTIME_STORAGE_KEY, JSON.stringify(all));
    }
  } catch {
    // ігноруємо
  }
}

export function getSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitizeSession);
  } catch {
    return [];
  }
}

export function saveSessions(sessions, syncPayload = { type: 'sessions_updated' }) {
  const normalized = (Array.isArray(sessions) ? sessions : []).map(sanitizeSession);
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ігноруємо помилку квоти сховища
  }
  publishSync(syncPayload);
  return normalized;
}

export function getSessionById(sessionId) {
  if (!sessionId) return null;
  return getSessions().find((s) => s.id === sessionId) || null;
}

export function getActiveSession() {
  return getSessions().find((s) => s.status === 'active') || null;
}

export function createSession(data) {
  const list = getSessions();
  const next = sanitizeSession({
    ...data,
    id: data.id || makeId('s'),
    startedAt: data.status === 'active' ? data.startedAt || new Date().toISOString() : null,
    createdAt: new Date().toISOString()
  });

  const autoEnded = [];
  if (next.status === 'active') {
    list.forEach((s) => {
      if (s.status === 'active') {
        s.status = 'ended';
        s.endedAt = new Date().toISOString();
        s.activeResourceId = null;
        clearSessionRuntime(s.id);
        autoEnded.push(s);
      }
    });
  }

  list.unshift(next);
  saveSessions(list, { type: 'session_created', sessionId: next.id });
  autoEnded.forEach((s) => cloudSyncHandlers?.onSessionUpsert?.(s));
  cloudSyncHandlers?.onSessionUpsert?.(next);
  return next;
}

export function updateSession(sessionId, patch) {
  const list = getSessions();
  const idx = list.findIndex((s) => s.id === sessionId);
  if (idx < 0) return null;

  const prev = list[idx];
  const nextPatch = { ...patch };
  if (nextPatch.status === 'active' && prev.status !== 'active') {
    nextPatch.startedAt = nextPatch.startedAt || (prev.status === 'ended' ? new Date().toISOString() : prev.startedAt) || new Date().toISOString();
    nextPatch.endedAt = null;
  }

  const updated = sanitizeSession({
    ...prev,
    ...nextPatch,
    id: prev.id,
    createdAt: prev.createdAt
  });

  const autoEnded = [];
  if (updated.status === 'active') {
    list.forEach((s, i) => {
      if (i !== idx && s.status === 'active') {
        s.status = 'ended';
        s.endedAt = new Date().toISOString();
        s.activeResourceId = null;
        clearSessionRuntime(s.id);
        autoEnded.push(s);
      }
    });
  }

  if (updated.status === 'ended') {
    updated.endedAt = updated.endedAt || new Date().toISOString();
    updated.activeResourceId = null;
    clearSessionRuntime(updated.id);
  }

  list[idx] = updated;
  saveSessions(list, { type: 'session_updated', sessionId: updated.id });
  autoEnded.forEach((s) => cloudSyncHandlers?.onSessionUpsert?.(s));
  cloudSyncHandlers?.onSessionUpsert?.(updated);
  return updated;
}

export function setSessionStatus(sessionId, status) {
  const existing = getSessionById(sessionId);
  const patch = { status };
  if (status === 'active') {
    patch.mode = existing?.mode === 'independent' ? 'independent' : 'lesson';
  } else if (status === 'ended') {
    patch.activeResourceId = null;
  }
  return updateSession(sessionId, patch);
}

export function forceEndSession(sessionId) {
  if (!sessionId) return null;
  const updated = setSessionStatus(sessionId, 'ended');
  clearSessionRuntime(sessionId);
  setTeacherRoomPresence(false, { sessionId, mode: updated?.mode || null });
  return updated;
}

export function setSessionMode(sessionId, mode) {
  const nextMode = normalizeSessionMode(mode);
  const patch = { mode: nextMode };
  if (nextMode === 'break') {
    patch.activeResourceId = null;
  }
  return updateSession(sessionId, patch);
}

export function setSessionActiveResource(sessionId, resourceId) {
  return updateSession(sessionId, { activeResourceId: resourceId || null });
}

export function duplicateSessionForGroup(sessionId, newGroup = '') {
  const src = getSessionById(sessionId);
  if (!src) return null;
  const clonedResources = src.resources.map((r) => ({
    ...r,
    id: makeId('r')
  }));
  return createSession({
    group: newGroup.trim() || src.group,
    scheduledAt: getDefaultScheduledAt(),
    topic: src.topic,
    boardNotes: src.boardNotes,
    classroomUrl: src.classroomUrl,
    resources: clonedResources,
    status: 'scheduled',
    mode: src.mode || 'lesson',
    activeResourceId: null
  });
}

export function deleteSession(sessionId) {
  clearSessionRuntime(sessionId);
  const list = getSessions().filter((s) => s.id !== sessionId);
  saveSessions(list, { type: 'session_deleted', sessionId });
  cloudSyncHandlers?.onSessionDelete?.(sessionId);
  return list;
}

export function getUsedGroups() {
  const set = new Set();
  for (const s of getSessions()) {
    if (s.group && s.group !== 'Група') set.add(s.group);
  }
  try {
    const jRaw = localStorage.getItem('11room_journal_v2');
    if (jRaw) {
      const parsed = JSON.parse(jRaw);
      if (parsed?.group) set.add(String(parsed.group).trim());
    }
  } catch {
    // ігноруємо
  }
  return Array.from(set).filter(Boolean).sort((a, b) => a.localeCompare(b, 'uk'));
}

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...sanitizeResource(item),
      createdAt: item.createdAt || new Date().toISOString()
    }));
  } catch {
    return [];
  }
}

export function saveFavorites(favorites) {
  const normalized = (Array.isArray(favorites) ? favorites : []).map((item) => ({
    ...sanitizeResource(item),
    createdAt: item.createdAt || new Date().toISOString()
  }));
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ігноруємо
  }
  publishSync({ type: 'favorites_updated' });
  cloudSyncHandlers?.onFavoritesSave?.(normalized);
  return normalized;
}

export function addFavorite(item) {
  const list = getFavorites();
  const next = {
    ...sanitizeResource({ ...item, id: makeId('fav') }),
    createdAt: new Date().toISOString()
  };
  list.unshift(next);
  saveFavorites(list);
  return next;
}

export function updateFavorite(favId, patch) {
  const list = getFavorites();
  const idx = list.findIndex((f) => f.id === favId);
  if (idx < 0) return null;
  list[idx] = {
    ...sanitizeResource({ ...list[idx], ...patch, id: list[idx].id }),
    createdAt: list[idx].createdAt
  };
  saveFavorites(list);
  return list[idx];
}

export function deleteFavorite(favId) {
  const list = getFavorites().filter((f) => f.id !== favId);
  saveFavorites(list);
  return list;
}

export function findFavoriteByUrl(url) {
  const clean = (url || '').trim();
  if (!clean) return null;
  return getFavorites().find((f) => f.url.trim() === clean) || null;
}

export function getSessionJournals() {
  try {
    const raw = localStorage.getItem(SESSION_JOURNALS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSessionJournalSnapshot(sessionId, snapshot) {
  if (!sessionId || !snapshot) return;
  try {
    const all = getSessionJournals();
    all[sessionId] = {
      sessionId,
      group: snapshot.group || '',
      date: snapshot.date || '',
      topic: snapshot.topic || '',
      attendees: Array.isArray(snapshot.attendees) ? snapshot.attendees : [],
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_JOURNALS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ігноруємо
  }
}

export function getDefaultScheduledAt() {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  now.setHours(now.getHours() + 1);
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export function formatDateTimeUk(isoOrLocal) {
  if (!isoOrLocal) return 'Не вказано';
  const d = new Date(isoOrLocal);
  if (Number.isNaN(d.getTime())) return isoOrLocal;
  return d.toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function setTeacherRoomPresence(inRoom, { sessionId = null, mode = null } = {}) {
  const payload = {
    inRoom: Boolean(inRoom),
    sessionId: sessionId || null,
    mode: mode ? normalizeSessionMode(mode) : null,
    updatedAt: Date.now()
  };
  try {
    localStorage.setItem(TEACHER_PRESENCE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ігноруємо
  }
  publishSync({ type: 'teacher_presence', ...payload });
  return payload;
}

export function getTeacherRoomPresence(maxAgeMs = 25000) {
  try {
    const raw = localStorage.getItem(TEACHER_PRESENCE_STORAGE_KEY);
    if (!raw) return { inRoom: false, sessionId: null, mode: null, updatedAt: 0 };
    const parsed = JSON.parse(raw);
    const fresh = parsed?.updatedAt && Date.now() - Number(parsed.updatedAt) <= maxAgeMs;
    return {
      inRoom: Boolean(parsed?.inRoom && fresh),
      sessionId: parsed?.sessionId || null,
      mode: parsed?.mode || null,
      updatedAt: Number(parsed?.updatedAt || 0)
    };
  } catch {
    return { inRoom: false, sessionId: null, mode: null, updatedAt: 0 };
  }
}

export function publishSync(payload = {}) {
  const ch = getChannel();
  if (!ch) return;
  try {
    ch.postMessage({ ...payload, ts: Date.now() });
  } catch {
    // ігноруємо
  }
}

export function subscribeSync(handler) {
  if (typeof handler !== 'function') return () => {};
  const ch = getChannel();
  const onChannelMsg = (event) => {
    handler(event.data || { type: 'sync' });
  };
  const onStorage = (event) => {
    if (
      event.key === SESSIONS_STORAGE_KEY ||
      event.key === FAVORITES_STORAGE_KEY ||
      event.key === SESSION_JOURNALS_STORAGE_KEY ||
      event.key === TEACHER_PRESENCE_STORAGE_KEY
    ) {
      handler({ type: 'storage', key: event.key, ts: Date.now() });
    }
  };
  if (ch) ch.addEventListener('message', onChannelMsg);
  window.addEventListener('storage', onStorage);
  return () => {
    if (ch) ch.removeEventListener('message', onChannelMsg);
    window.removeEventListener('storage', onStorage);
  };
}
