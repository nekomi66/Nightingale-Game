/**
 * Nightingale Game — Cloudflare Worker
 * Serves static game assets via env.ASSETS and provides secure Account & Cloud Save API via Cloudflare D1 + KV.
 * License: GNU GPL-3.0
 */

const SESSION_COOKIE = 'ng_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const PBKDF2_ITERATIONS = 100000;
const MAX_PAYLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
const RATE_LIMIT_WINDOW_SEC = 900; // 15 min
const RATE_LIMIT_MAX = 25;

let schemaReady = false;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  if (!origin) return {};
  // Allow same-origin, localhost, or file:// ('null') for Desktop/Electron clients
  if (
    origin === 'https://7319520.xyz' ||
    origin === 'https://www.7319520.xyz' ||
    origin === 'null' ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Vary': 'Origin',
    };
  }
  return {};
}

async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS cloud_saves (
      user_id TEXT PRIMARY KEY,
      version INTEGER NOT NULL DEFAULT 1,
      payload TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '{}',
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`),
  ]);
  schemaReady = true;
}

function toHex(buf) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex) {
  const len = hex.length / 2;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(digest);
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(bits)}`;
}

async function verifyPassword(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = parseInt(parts[1], 10);
  if (!iterations || iterations < 10000 || iterations > 500000) return false;
  const salt = fromHex(parts[2]);
  const expectedHex = parts[3];
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    256
  );
  return timingSafeEqual(toHex(bits), expectedHex);
}

function generateToken() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}

function buildCookie(token, maxAgeSec, isSecure) {
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

function extractToken(request) {
  const auth = request.headers.get('Authorization') || '';
  if (auth.startsWith('Bearer ')) {
    const t = auth.slice(7).trim();
    if (t.length >= 32) return t;
  }
  const cookie = request.headers.get('Cookie') || '';
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([a-f0-9]{32,128})`));
  return m ? m[1] : null;
}

async function checkRateLimit(env, request, action) {
  if (!env.KV) return true;
  try {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const key = `rl:${action}:${ip}`;
    const cur = parseInt((await env.KV.get(key)) || '0', 10);
    if (cur >= RATE_LIMIT_MAX) return false;
    await env.KV.put(key, String(cur + 1), { expirationTtl: RATE_LIMIT_WINDOW_SEC });
    return true;
  } catch {
    return true;
  }
}

async function getAuthedUser(request, env) {
  const token = extractToken(request);
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const row = await env.DB.prepare(
    `SELECT u.id, u.username, u.display_name, u.created_at, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`
  )
    .bind(tokenHash, now)
    .first();
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    createdAt: row.created_at,
    tokenHash,
  };
}

async function createSession(env, userId) {
  const token = generateToken();
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  await env.DB.prepare(
    `INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)`
  )
    .bind(tokenHash, userId, now, expiresAt)
    .run();
  // Clean up expired sessions lazily
  env.DB.prepare(`DELETE FROM sessions WHERE expires_at < ?`).bind(now).run().catch(() => {});
  return { token, expiresAt };
}

function validateUsername(raw) {
  const trimmed = String(raw || '').trim();
  if (trimmed.length < 3 || trimmed.length > 24) {
    return { ok: false, error: '用户名长度需为 3–24 个字符' };
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return { ok: false, error: '用户名仅支持字母、数字、下划线和连字符' };
  }
  return { ok: true, displayName: trimmed, username: trimmed.toLowerCase() };
}

function validatePassword(raw) {
  const pw = String(raw || '');
  if (pw.length < 6 || pw.length > 128) {
    return { ok: false, error: '密码长度需为 6–128 位' };
  }
  return { ok: true, password: pw };
}

async function parseJsonBody(request, maxBytes = 64 * 1024) {
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) {
    throw Object.assign(new Error('请求体过大'), { status: 413 });
  }
  try {
    return JSON.parse(text || '{}');
  } catch {
    throw Object.assign(new Error('无效的 JSON 格式'), { status: 400 });
  }
}

async function handleApi(request, env, url) {
  const cors = corsHeaders(request);
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { ...SECURITY_HEADERS, ...cors } });
  }

  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Cloudflare D1 数据库未绑定' }, 500, cors);
  }

  await ensureSchema(env.DB);
  const path = url.pathname;
  const isSecure = url.protocol === 'https:';

  if (path === '/api/health' && request.method === 'GET') {
    return jsonResponse({ ok: true, service: 'nightingale-cloud', db: true }, 200, cors);
  }

  // Register
  if (path === '/api/auth/register' && request.method === 'POST') {
    if (!(await checkRateLimit(env, request, 'register'))) {
      return jsonResponse({ ok: false, error: '操作过于频繁，请稍后再试' }, 429, cors);
    }
    const body = await parseJsonBody(request);
    const uCheck = validateUsername(body.username);
    if (!uCheck.ok) return jsonResponse({ ok: false, error: uCheck.error }, 400, cors);
    const pCheck = validatePassword(body.password);
    if (!pCheck.ok) return jsonResponse({ ok: false, error: pCheck.error }, 400, cors);

    const existing = await env.DB.prepare(`SELECT id FROM users WHERE username = ?`)
      .bind(uCheck.username)
      .first();
    if (existing) {
      return jsonResponse({ ok: false, error: '该用户名已被注册' }, 409, cors);
    }

    const id = crypto.randomUUID();
    const now = Date.now();
    const pwHash = await hashPassword(pCheck.password);
    await env.DB.prepare(
      `INSERT INTO users (id, username, display_name, password_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(id, uCheck.username, uCheck.displayName, pwHash, now, now)
      .run();

    const { token } = await createSession(env, id);
    return jsonResponse(
      {
        ok: true,
        token,
        user: { id, username: uCheck.username, displayName: uCheck.displayName, createdAt: now },
        cloudMeta: null,
      },
      201,
      { ...cors, 'Set-Cookie': buildCookie(token, Math.floor(SESSION_TTL_MS / 1000), isSecure) }
    );
  }

  // Login
  if (path === '/api/auth/login' && request.method === 'POST') {
    if (!(await checkRateLimit(env, request, 'login'))) {
      return jsonResponse({ ok: false, error: '登录尝试过多，请稍后再试' }, 429, cors);
    }
    const body = await parseJsonBody(request);
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!username || !password) {
      return jsonResponse({ ok: false, error: '请输入用户名和密码' }, 400, cors);
    }

    const user = await env.DB.prepare(
      `SELECT id, username, display_name, password_hash, created_at FROM users WHERE username = ?`
    )
      .bind(username)
      .first();

    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return jsonResponse({ ok: false, error: '用户名或密码错误' }, 401, cors);
    }

    const { token } = await createSession(env, user.id);
    const saveRow = await env.DB.prepare(
      `SELECT version, summary, updated_at FROM cloud_saves WHERE user_id = ?`
    )
      .bind(user.id)
      .first();

    let summary = null;
    try { summary = saveRow ? JSON.parse(saveRow.summary || '{}') : null; } catch {}

    return jsonResponse(
      {
        ok: true,
        token,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.display_name,
          createdAt: user.created_at,
        },
        cloudMeta: saveRow
          ? { version: saveRow.version, updatedAt: saveRow.updated_at, summary }
          : null,
      },
      200,
      { ...cors, 'Set-Cookie': buildCookie(token, Math.floor(SESSION_TTL_MS / 1000), isSecure) }
    );
  }

  // Logout
  if (path === '/api/auth/logout' && request.method === 'POST') {
    const token = extractToken(request);
    if (token) {
      const tokenHash = await sha256Hex(token);
      await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?`).bind(tokenHash).run();
    }
    return jsonResponse(
      { ok: true },
      200,
      { ...cors, 'Set-Cookie': buildCookie('', 0, isSecure) }
    );
  }

  // Current user info
  if (path === '/api/auth/me' && request.method === 'GET') {
    const user = await getAuthedUser(request, env);
    if (!user) return jsonResponse({ ok: true, user: null, cloudMeta: null }, 200, cors);

    const saveRow = await env.DB.prepare(
      `SELECT version, summary, updated_at FROM cloud_saves WHERE user_id = ?`
    )
      .bind(user.id)
      .first();

    let summary = null;
    try { summary = saveRow ? JSON.parse(saveRow.summary || '{}') : null; } catch {}

    return jsonResponse(
      {
        ok: true,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          createdAt: user.createdAt,
        },
        cloudMeta: saveRow
          ? { version: saveRow.version, updatedAt: saveRow.updated_at, summary }
          : null,
      },
      200,
      cors
    );
  }

  // Change password
  if (path === '/api/auth/password' && request.method === 'POST') {
    const user = await getAuthedUser(request, env);
    if (!user) return jsonResponse({ ok: false, error: '请先登录' }, 401, cors);
    const body = await parseJsonBody(request);
    const curPw = String(body.currentPassword || '');
    const pCheck = validatePassword(body.newPassword);
    if (!pCheck.ok) return jsonResponse({ ok: false, error: pCheck.error }, 400, cors);

    const row = await env.DB.prepare(`SELECT password_hash FROM users WHERE id = ?`)
      .bind(user.id)
      .first();
    if (!row || !(await verifyPassword(curPw, row.password_hash))) {
      return jsonResponse({ ok: false, error: '当前密码不正确' }, 401, cors);
    }

    const newHash = await hashPassword(pCheck.password);
    const now = Date.now();
    await env.DB.prepare(`UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`)
      .bind(newHash, now, user.id)
      .run();
    // Revoke other sessions for safety, keep a fresh one
    await env.DB.prepare(`DELETE FROM sessions WHERE user_id = ?`).bind(user.id).run();
    const { token } = await createSession(env, user.id);

    return jsonResponse(
      { ok: true, token },
      200,
      { ...cors, 'Set-Cookie': buildCookie(token, Math.floor(SESSION_TTL_MS / 1000), isSecure) }
    );
  }

  // Pull cloud save
  if (path === '/api/sync' && request.method === 'GET') {
    const user = await getAuthedUser(request, env);
    if (!user) return jsonResponse({ ok: false, error: '请先登录' }, 401, cors);

    const saveRow = await env.DB.prepare(
      `SELECT version, payload, summary, updated_at FROM cloud_saves WHERE user_id = ?`
    )
      .bind(user.id)
      .first();

    if (!saveRow) {
      return jsonResponse({ ok: true, empty: true, version: 0, updatedAt: 0, payload: null }, 200, cors);
    }

    let payload = null;
    let summary = null;
    try { payload = JSON.parse(saveRow.payload); } catch {}
    try { summary = JSON.parse(saveRow.summary || '{}'); } catch {}

    return jsonResponse(
      {
        ok: true,
        empty: false,
        version: saveRow.version,
        updatedAt: saveRow.updated_at,
        summary,
        payload,
      },
      200,
      cors
    );
  }

  // Push cloud save
  if (path === '/api/sync' && request.method === 'PUT') {
    const user = await getAuthedUser(request, env);
    if (!user) return jsonResponse({ ok: false, error: '请先登录' }, 401, cors);

    const body = await parseJsonBody(request, MAX_PAYLOAD_BYTES);
    if (!body || typeof body.payload !== 'object' || body.payload === null) {
      return jsonResponse({ ok: false, error: '缺少有效的存档数据' }, 400, cors);
    }

    const payloadStr = JSON.stringify(body.payload);
    if (new TextEncoder().encode(payloadStr).length > MAX_PAYLOAD_BYTES) {
      return jsonResponse({ ok: false, error: '存档体积超过 2MB 上限' }, 413, cors);
    }
    const summaryStr = JSON.stringify(body.summary || {});
    const now = Date.now();

    const existing = await env.DB.prepare(
      `SELECT version, summary, updated_at FROM cloud_saves WHERE user_id = ?`
    )
      .bind(user.id)
      .first();

    const baseVersion = typeof body.baseVersion === 'number' ? body.baseVersion : null;
    const force = !!body.force;

    if (existing && !force && baseVersion !== null && existing.version > baseVersion) {
      let remoteSummary = null;
      try { remoteSummary = JSON.parse(existing.summary || '{}'); } catch {}
      return jsonResponse(
        {
          ok: false,
          conflict: true,
          error: '云端有更新的存档版本，请先拉取或确认覆盖上传',
          remote: {
            version: existing.version,
            updatedAt: existing.updated_at,
            summary: remoteSummary,
          },
        },
        409,
        cors
      );
    }

    const nextVersion = existing ? existing.version + 1 : 1;
    await env.DB.prepare(
      `INSERT INTO cloud_saves (user_id, version, payload, summary, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         version = excluded.version,
         payload = excluded.payload,
         summary = excluded.summary,
         updated_at = excluded.updated_at`
    )
      .bind(user.id, nextVersion, payloadStr, summaryStr, now)
      .run();

    return jsonResponse(
      { ok: true, version: nextVersion, updatedAt: now },
      200,
      cors
    );
  }

  return jsonResponse({ ok: false, error: 'Not Found' }, 404, cors);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.hostname === 'www.7319520.xyz') {
        url.hostname = '7319520.xyz';
        return Response.redirect(url.toString(), 301);
      }
      if (url.pathname === '/game') {
        return Response.redirect(url.origin + '/game/', 301);
      }
      if (url.pathname.startsWith('/api/')) {
        return await handleApi(request, env, url);
      }
      if (env.ASSETS) {
        const res = await env.ASSETS.fetch(request);
        const headers = new Headers(res.headers);
        for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
          if (!headers.has(k)) headers.set(k, v);
        }
        return new Response(res.body, {
          status: res.status,
          statusText: res.statusText,
          headers,
        });
      }
      return new Response('Nightingale Cloud Worker Running', {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS },
      });
    } catch (err) {
      const status = err && err.status ? err.status : 500;
      const msg = err && err.status ? err.message : '服务器内部错误';
      return jsonResponse({ ok: false, error: msg }, status, corsHeaders(request));
    }
  },
};
