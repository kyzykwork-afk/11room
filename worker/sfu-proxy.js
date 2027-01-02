/**
 * Cloudflare Worker: безпечний проксі до Cloudflare Realtime SFU (Calls) та TURN
 * для віртуального кабінету №11 («11room»).
 *
 * Як розгорнути (без термінала):
 * 1. Відкрийте Cloudflare Dashboard -> Workers & Pages -> ваш Worker (11room-sfu) -> Edit code.
 * 2. Замініть весь код на вміст цього файлу та натисніть Deploy.
 * 3. Переконайтеся, що у Settings -> Variables and Secrets задано:
 *    - CF_SFU_APP_ID        (Secret) — App ID із Realtime -> SFU
 *    - CF_SFU_APP_SECRET    (Secret) — App Secret/Token із Realtime -> SFU
 *    - CF_TURN_KEY_ID       (Secret, опційно) — Key ID із Realtime -> TURN
 *    - CF_TURN_API_TOKEN    (Secret, опційно) — API Token із Realtime -> TURN
 *    - FIREBASE_PROJECT_ID  (Text)   — room-bio-8de1a
 *    - TEACHER_EMAIL        (Text)   — kyzykdmitriy@gmail.com
 *    - ALLOWED_ORIGIN       (Text)   — https://kyzykwork-afk.github.io
 */

const GOOGLE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const CF_SFU_API_BASE = 'https://rtc.live.cloudflare.com/v1/apps';
const CF_TURN_API_BASE = 'https://rtc.live.cloudflare.com/v1/turn/keys';

let cachedJwks = null;
let cachedJwksExp = 0;

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowedCfg = String(env.ALLOWED_ORIGIN || 'https://kyzykwork-afk.github.io').trim();
  const isLocalDev = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  const allowOrigin =
    origin === allowedCfg || isLocalDev ? origin : allowedCfg;

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
}

function jsonResponse(data, status, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request, env)
    }
  });
}

function base64UrlToUint8Array(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    arr[i] = raw.charCodeAt(i);
  }
  return arr;
}

function decodeJwtPart(part) {
  const bytes = base64UrlToUint8Array(part);
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function getGoogleJwks() {
  const now = Date.now();
  if (cachedJwks && now < cachedJwksExp) return cachedJwks;

  const res = await fetch(GOOGLE_JWKS_URL);
  if (!res.ok) throw new Error('Failed to fetch Google JWKS');
  const data = await res.json();
  cachedJwks = data.keys || [];
  const cc = res.headers.get('Cache-Control') || '';
  const m = cc.match(/max-age=(\d+)/i);
  cachedJwksExp = now + (m ? Number(m[1]) * 1000 : 3600 * 1000);
  return cachedJwks;
}

async function verifyFirebaseIdToken(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new Error('Missing Bearer token');
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Malformed JWT');

  const header = decodeJwtPart(parts[0]);
  const payload = decodeJwtPart(parts[1]);
  const projectId = String(env.FIREBASE_PROJECT_ID || '').trim();
  if (!projectId) throw new Error('Server misconfigured: FIREBASE_PROJECT_ID missing');

  const nowSec = Math.floor(Date.now() / 1000);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('Unsupported JWT alg');
  if (payload.aud !== projectId) throw new Error('Invalid JWT aud');
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) throw new Error('Invalid JWT iss');
  if (!payload.sub || typeof payload.sub !== 'string') throw new Error('Invalid JWT sub');
  if (!payload.exp || payload.exp <= nowSec) throw new Error('Token expired');

  const keys = await getGoogleJwks();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('Signing key not found');

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const signedData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const signature = base64UrlToUint8Array(parts[2]);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, signature, signedData);
  if (!valid) throw new Error('Invalid JWT signature');

  const teacherEmail = String(env.TEACHER_EMAIL || '').trim().toLowerCase();
  const email = String(payload.email || '').trim().toLowerCase();
  const isTeacher = Boolean(teacherEmail && payload.email_verified === true && email === teacherEmail);

  return { uid: payload.sub, email, isTeacher };
}

async function cfSfuFetch(env, path, method = 'POST', body = undefined) {
  const appId = String(env.CF_SFU_APP_ID || '').trim();
  const appSecret = String(env.CF_SFU_APP_SECRET || '').trim();
  if (!appId || !appSecret) {
    return new Response(
      JSON.stringify({ error: 'CF_SFU_APP_ID or CF_SFU_APP_SECRET not configured' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }
  const init = {
    method,
    headers: {
      Authorization: `Bearer ${appSecret}`,
      'Content-Type': 'application/json'
    }
  };
  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }
  return fetch(`${CF_SFU_API_BASE}/${encodeURIComponent(appId)}${path}`, init);
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'GET' && (path === '/' || path === '/health')) {
      return jsonResponse(
        {
          ok: true,
          service: '11room-sfu-proxy',
          sfuConfigured: Boolean(env.CF_SFU_APP_ID && env.CF_SFU_APP_SECRET),
          turnConfigured: Boolean(env.CF_TURN_KEY_ID && env.CF_TURN_API_TOKEN)
        },
        200,
        request,
        env
      );
    }

    // Усі робочі ендпоінти вимагають дійсний Firebase ID-токен
    let user;
    try {
      user = await verifyFirebaseIdToken(request, env);
    } catch (err) {
      return jsonResponse({ error: err?.message || 'Unauthorized' }, 401, request, env);
    }

    try {
      // GET /ice — короткоживучі TURN/STUN сервери Cloudflare
      if (request.method === 'GET' && path === '/ice') {
        const defaultServers = {
          iceServers: [
            { urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }
          ]
        };
        if (!env.CF_TURN_KEY_ID || !env.CF_TURN_API_TOKEN) {
          return jsonResponse(defaultServers, 200, request, env);
        }
        const turnRes = await fetch(
          `${CF_TURN_API_BASE}/${encodeURIComponent(String(env.CF_TURN_KEY_ID).trim())}/credentials/generate-ice-servers`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${String(env.CF_TURN_API_TOKEN).trim()}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ttl: 86400 })
          }
        );
        if (!turnRes.ok) {
          return jsonResponse(defaultServers, 200, request, env);
        }
        const turnData = await turnRes.json();
        const iceList = Array.isArray(turnData?.iceServers)
          ? turnData.iceServers
          : turnData?.iceServers
            ? [turnData.iceServers]
            : [];
        return jsonResponse(
          {
            iceServers: [
              { urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] },
              ...iceList
            ]
          },
          200,
          request,
          env
        );
      }

      // POST /sfu/sessions/new — створити нову SFU-сесію
      if (request.method === 'POST' && path === '/sfu/sessions/new') {
        const body = await request.json().catch(() => ({}));
        const res = await cfSfuFetch(env, '/sessions/new', 'POST', body);
        const text = await res.text();
        return new Response(text, {
          status: res.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request, env) }
        });
      }

      // POST /sfu/sessions/:sessionId/tracks/new — публікувати або отримати треки
      const tracksNewMatch = path.match(/^\/sfu\/sessions\/([A-Za-z0-9_-]+)\/tracks\/new$/);
      if (request.method === 'POST' && tracksNewMatch) {
        const body = await request.json().catch(() => ({}));
        // Лише вчитель може публікувати локальні відеотреки демонстрації екрана
        const tracks = Array.isArray(body?.tracks) ? body.tracks : [];
        const pushingScreen = tracks.some(
          (t) =>
            t?.location === 'local' &&
            typeof t?.trackName === 'string' &&
            t.trackName.startsWith('screen_')
        );
        if (pushingScreen && !user.isTeacher) {
          return jsonResponse({ error: 'Only teacher can publish screen share' }, 403, request, env);
        }
        const res = await cfSfuFetch(
          env,
          `/sessions/${encodeURIComponent(tracksNewMatch[1])}/tracks/new`,
          'POST',
          body
        );
        const text = await res.text();
        return new Response(text, {
          status: res.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request, env) }
        });
      }

      // PUT /sfu/sessions/:sessionId/renegotiate — завершити SDP answer для pull-треків
      const renegMatch = path.match(/^\/sfu\/sessions\/([A-Za-z0-9_-]+)\/renegotiate$/);
      if (request.method === 'PUT' && renegMatch) {
        const body = await request.json().catch(() => ({}));
        const res = await cfSfuFetch(
          env,
          `/sessions/${encodeURIComponent(renegMatch[1])}/renegotiate`,
          'PUT',
          body
        );
        const text = await res.text();
        return new Response(text, {
          status: res.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request, env) }
        });
      }

      // PUT /sfu/sessions/:sessionId/tracks/close — закрити треки
      const closeMatch = path.match(/^\/sfu\/sessions\/([A-Za-z0-9_-]+)\/tracks\/close$/);
      if (request.method === 'PUT' && closeMatch) {
        const body = await request.json().catch(() => ({}));
        const res = await cfSfuFetch(
          env,
          `/sessions/${encodeURIComponent(closeMatch[1])}/tracks/close`,
          'PUT',
          body
        );
        const text = await res.text();
        return new Response(text, {
          status: res.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request, env) }
        });
      }

      return jsonResponse({ error: 'Not found' }, 404, request, env);
    } catch (err) {
      return jsonResponse({ error: err?.message || 'Internal error' }, 500, request, env);
    }
  }
};
