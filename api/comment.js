'use strict';

/**
 * POST /api/comment — guestbook submission endpoint.
 *
 * Contract expected by the captured frontend (GAiyaFpy.js):
 *   Request:  { "content": string, "user_name": string, "profile_image": string | null }
 *   Response: { "data": <inserted portfolio_comments row>, "error": null }
 *             or { "data": null, "error": "<human readable message>" }
 *
 * Configuration (server-side environment only, see .env.example):
 *   SUPABASE_URL                  e.g. https://<project-ref>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY     preferred; server-only, never exposed to the browser
 *   SUPABASE_ANON_KEY             optional fallback (SUPABASE_PUBLISHABLE_KEY also accepted);
 *                                 inserts then depend on the table's RLS insert policy
 *
 * If the backend is not configured this endpoint returns an explicit
 * 500 error. It never returns a fake success.
 */

const MAX_CONTENT_LENGTH = 200; // matches the captured form (maxlength=200)
const MAX_USER_NAME_LENGTH = 30; // matches the captured form (maxlength=30)
const MAX_PROFILE_IMAGE_LENGTH = 2048;
const UPSTREAM_TIMEOUT_MS = 10000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 30;

const rateLimitHits = new Map();

function sendJson(res, statusCode, payload) {
  if (res.headersSent) return;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body !== undefined && req.body !== null) {
      if (typeof req.body === 'string') {
        if (!req.body.trim()) return resolve({});
        try {
          return resolve(JSON.parse(req.body));
        } catch (err) {
          return reject(err);
        }
      }
      return resolve(req.body);
    }
    const chunks = [];
    req.on('data', (chunk) =>
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))),
    );
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function clientIp(req) {
  const forwarded = req.headers && req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function rateLimited(req) {
  const now = Date.now();
  const key = clientIp(req);
  const hits = (rateLimitHits.get(key) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  hits.push(now);
  rateLimitHits.set(key, hits);
  if (rateLimitHits.size > 10000) rateLimitHits.clear();
  return hits.length > RATE_LIMIT_MAX;
}

function validateInput(body, res) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendJson(res, 400, { data: null, error: 'Request body must be a JSON object.' });
    return null;
  }

  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const userName = typeof body.user_name === 'string' ? body.user_name.trim() : '';

  if (!content) {
    sendJson(res, 400, { data: null, error: 'content is required.' });
    return null;
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    sendJson(res, 400, { data: null, error: `content must be at most ${MAX_CONTENT_LENGTH} characters.` });
    return null;
  }
  if (!userName) {
    sendJson(res, 400, { data: null, error: 'user_name is required.' });
    return null;
  }
  if (userName.length > MAX_USER_NAME_LENGTH) {
    sendJson(res, 400, { data: null, error: `user_name must be at most ${MAX_USER_NAME_LENGTH} characters.` });
    return null;
  }
  if (/^user_[a-z0-9]{4,}$/i.test(userName)) {
    sendJson(res, 400, { data: null, error: 'user_name is reserved.' });
    return null;
  }
  if (/<[^>]*>|javascript:|on\w+\s*=/i.test(content) || /<[^>]*>|javascript:|on\w+\s*=/i.test(userName)) {
    sendJson(res, 400, { data: null, error: 'HTML and script content are not allowed.' });
    return null;
  }

  let profileImage = null;
  const rawProfileImage = body.profile_image;
  if (rawProfileImage !== undefined && rawProfileImage !== null && rawProfileImage !== '') {
    if (typeof rawProfileImage !== 'string' || rawProfileImage.length > MAX_PROFILE_IMAGE_LENGTH) {
      sendJson(res, 400, { data: null, error: 'profile_image must be a valid https URL.' });
      return null;
    }
    let parsed;
    try {
      parsed = new URL(rawProfileImage);
    } catch {
      sendJson(res, 400, { data: null, error: 'profile_image must be a valid https URL.' });
      return null;
    }
    if (
      parsed.protocol !== 'https:' ||
      parsed.username ||
      parsed.password ||
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1'
    ) {
      sendJson(res, 400, { data: null, error: 'profile_image must be a valid https URL.' });
      return null;
    }
    profileImage = rawProfileImage;
  }

  return { content, user_name: userName, profile_image: profileImage, is_pinned: false };
}

async function handler(req, res) {
  if (!req || req.method !== 'POST') {
    sendJson(res, 405, { data: null, error: 'Method not allowed. Use POST.' });
    return;
  }

  let body;
  try {
    body = await readRequestBody(req);
  } catch {
    sendJson(res, 400, { data: null, error: 'Request body must be valid JSON.' });
    return;
  }

  const row = validateInput(body, res);
  if (!row) return;

  if (rateLimited(req)) {
    sendJson(res, 429, { data: null, error: 'Too many requests. Please try again shortly.' });
    return;
  }

  const supabaseUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serverKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    '';

  if (!supabaseUrl || !serverKey) {
    sendJson(res, 500, {
      data: null,
      error:
        'Comment backend is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the server environment.',
    });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const upstream = await fetch(`${supabaseUrl}/rest/v1/portfolio_comments`, {
      method: 'POST',
      headers: {
        apikey: serverKey,
        Authorization: `Bearer ${serverKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(row),
      signal: controller.signal,
    });

    const text = await upstream.text();
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = null;
    }

    if (!upstream.ok) {
      const detail =
        (parsed && (parsed.message || parsed.error_description || parsed.error)) ||
        `Supabase insert failed with status ${upstream.status}.`;
      sendJson(res, 502, { data: null, error: detail });
      return;
    }

    const data = Array.isArray(parsed) ? parsed[0] || null : parsed;
    if (!data) {
      sendJson(res, 502, { data: null, error: 'Comment service returned no inserted row.' });
      return;
    }
    sendJson(res, 201, { data, error: null });
  } catch (err) {
    const timedOut = err && err.name === 'AbortError';
    sendJson(res, 502, {
      data: null,
      error: timedOut ? 'Comment service timed out.' : 'Failed to connect to the comment service.',
    });
  } finally {
    clearTimeout(timer);
  }
}

module.exports = handler;
module.exports.handler = handler;
