/**
 * Шаблон конфігурації Firebase для проєкту «11room» (без жодних секретних ключів!).
 *
 * Як використовувати:
 * 1. Скопіюйте цей файл як `js/firebase-config.js` (або оновіть після створення Web App у Firebase Console).
 * 2. Вставте ПУБЛІЧНИЙ об'єкт `firebaseConfig` із Firebase Console → Project Settings → Your apps → Web app.
 *    (Поля `apiKey`, `authDomain`, `databaseURL`, `projectId`, `appId` є публічними ідентифікаторами клієнта
 *    для браузера; безпека забезпечується через `database.rules.json` та Authorized Domains у Firebase Auth.)
 * 3. Переконайтесь, що у Firebase Console → Authentication → Settings → Authorized domains додано:
 *    - `kyzykwork-afk.github.io`
 *    - `localhost` (для локального тестування)
 *
 * Поки `hasValidFirebaseConfig()` повертає `false`, `11room` працює в локальному режимі (`localStorage` + `BroadcastChannel`).
 */

export const FIREBASE_CONFIG = {
  apiKey: 'PASTE_PUBLIC_WEB_API_KEY',
  authDomain: 'PASTE_PROJECT_ID.firebaseapp.com',
  databaseURL: 'https://PASTE_PROJECT_ID-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'PASTE_PROJECT_ID',
  storageBucket: 'PASTE_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'PASTE_SENDER_ID',
  appId: 'PASTE_WEB_APP_ID'
};

/**
 * Список email-адрес вчителів, які мають права адміністратора кабінету №11.
 * Має збігатися зі списком у `database.rules.json`!
 */
export const TEACHER_EMAIL_ALLOWLIST = [
  'kyzykdmitriy@gmail.com'
];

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
