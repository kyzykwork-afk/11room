/**
 * Публічна клієнтська конфігурація Firebase для проєкту «11room» (`room-bio-8de1a`).
 * Не містить секретних ключів, паролів або сервісних облікових записів —
 * безпека забезпечується правилами `database.rules.json` та Authorized Domains у Firebase Auth.
 */

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBg2cThndRLxKoXtSGC3Hed-DnM_iKIvJk',
  authDomain: 'room-bio-8de1a.firebaseapp.com',
  databaseURL: 'https://room-bio-8de1a-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'room-bio-8de1a',
  storageBucket: 'room-bio-8de1a.firebasestorage.app',
  messagingSenderId: '893002480846',
  appId: '1:893002480846:web:68bc8b61c09a22b1aae49f'
};

/**
 * Список email-адрес вчителів, які мають права адміністратора кабінету №11.
 * Має збігатися зі списком у `database.rules.json`!
 */
export const TEACHER_EMAIL_ALLOWLIST = [
  'kyzykdmitriy@gmail.com'
];

/**
 * Публічна адреса Cloudflare Worker (проксі до Cloudflare Realtime SFU/TURN).
 * НЕ містить жодних секретів — ключі зберігаються лише у Secrets самого Worker.
 */
export const SFU_WORKER_URL = 'https://11room-sfu.kyzykdmitriy.workers.dev';

export function isTeacherEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  return Boolean(clean) && TEACHER_EMAIL_ALLOWLIST.some((e) => e.toLowerCase() === clean);
}

export function hasValidFirebaseConfig(cfg = FIREBASE_CONFIG) {
  if (!cfg || typeof cfg !== 'object') return false;
  const required = ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'appId'];
  return required.every((key) => {
    const val = String(cfg[key] || '').trim();
    return Boolean(val) && !val.includes('PASTE_');
  });
}
