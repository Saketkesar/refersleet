const VALID_STATUSES = new Set(['working', 'not_working', 'reward_changed']);
const SLUG_RE = /^[a-z0-9-]{1,80}$/;

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowOrigin = allowed.includes(origin) ? origin : allowed[0] || '*';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

async function sha256Hex(input) {
  const buf = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function verifyTurnstile(token, ip, secret) {
  if (!secret) return true;
  if (!token) return false;
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });
  const data = await res.json();
  return Boolean(data.success);
}

async function getSummary(db, slug) {
  const counts = await db
    .prepare(
      `SELECT
        SUM(CASE WHEN status = 'working' THEN 1 ELSE 0 END) AS working,
        SUM(CASE WHEN status = 'not_working' THEN 1 ELSE 0 END) AS not_working,
        SUM(CASE WHEN status = 'reward_changed' THEN 1 ELSE 0 END) AS reward_changed,
        MAX(CASE WHEN status = 'working' THEN created_at ELSE NULL END) AS last_worked_at
       FROM votes
       WHERE slug = ?`
    )
    .bind(slug)
    .first();

  return {
    slug,
    working: Number(counts?.working || 0),
    not_working: Number(counts?.not_working || 0),
    reward_changed: Number(counts?.reward_changed || 0),
    last_worked_at: counts?.last_worked_at || null,
  };
}

async function getComments(db, slug) {
  const result = await db
    .prepare(
      `SELECT id, author, body, created_at
       FROM comments
       WHERE slug = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 50`
    )
    .bind(slug)
    .all();

  return {
    slug,
    comments: result?.results || [],
  };
}

export default {
  async fetch(request, env) {
    const headers = corsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/health') {
      return json({ ok: true, db: Boolean(env.DB) }, 200, headers);
    }

    if (!env.DB) {
      return json({ error: 'D1 database binding (DB) not configured' }, 503, headers);
    }

    const commentMatch = path.match(/^\/comments\/([^/]+)$/);
    if (commentMatch) {
      const slug = decodeURIComponent(commentMatch[1]).toLowerCase();
      if (!SLUG_RE.test(slug)) {
        return json({ error: 'Invalid slug' }, 400, headers);
      }

      if (request.method === 'GET') {
        const data = await getComments(env.DB, slug);
        return json(data, 200, headers);
      }

      if (request.method === 'POST') {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: 'Invalid JSON' }, 400, headers);
        }

        // Honeypot spam trap
        if (body?.website) {
          return json({ error: 'Rejected' }, 400, headers);
        }

        const rawAuthor = String(body?.author || 'Anonymous').trim();
        const author = (rawAuthor || 'Anonymous').slice(0, 40);
        const text = String(body?.body || '').trim();
        if (text.length < 3 || text.length > 500) {
          return json({ error: 'Comment must be between 3 and 500 characters.' }, 400, headers);
        }

        const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
        const ua = request.headers.get('User-Agent') || 'unknown';
        const okCaptcha = await verifyTurnstile(body?.turnstileToken, ip, env.TURNSTILE_SECRET);
        if (!okCaptcha) {
          return json({ error: 'Captcha verification failed' }, 403, headers);
        }

        const voteDay = new Date().toISOString().slice(0, 10);
        const salt = env.VOTE_SALT || 'refersleet-v1';
        const voterHash = await sha256Hex(`${salt}:${voteDay}:${ip}:${ua}`);

        // Simple per-visitor daily rate limit (5 comments/day per slug)
        const countRow = await env.DB
          .prepare(
            `SELECT COUNT(*) AS cnt FROM comments
             WHERE slug = ? AND voter_hash = ? AND vote_day = ?`
          )
          .bind(slug, voterHash, voteDay)
          .first();
        if (Number(countRow?.cnt || 0) >= 5) {
          return json({ error: 'Daily comment limit reached for this page.' }, 429, headers);
        }

        await env.DB
          .prepare(
            `INSERT INTO comments (slug, author, body, voter_hash, vote_day)
             VALUES (?, ?, ?, ?, ?)`
          )
          .bind(slug, author, text, voterHash, voteDay)
          .run();

        const data = await getComments(env.DB, slug);
        return json(data, 201, headers);
      }

      return json({ error: 'Method not allowed' }, 405, headers);
    }

    const match = path.match(/^\/votes\/([^/]+)$/);
    if (!match) {
      return json({ error: 'Not found' }, 404, headers);
    }

    const slug = decodeURIComponent(match[1]).toLowerCase();
    if (!SLUG_RE.test(slug)) {
      return json({ error: 'Invalid slug' }, 400, headers);
    }

    if (request.method === 'GET') {
      const summary = await getSummary(env.DB, slug);
      return json(summary, 200, headers);
    }

    if (request.method === 'POST') {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: 'Invalid JSON' }, 400, headers);
      }

      // Honeypot spam trap: real users leave `website` empty
      if (body?.website) {
        return json({ error: 'Rejected' }, 400, headers);
      }

      const status = body?.status;
      if (!VALID_STATUSES.has(status)) {
        return json({ error: 'Invalid status' }, 400, headers);
      }

      const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
      const ua = request.headers.get('User-Agent') || 'unknown';
      const okCaptcha = await verifyTurnstile(body?.turnstileToken, ip, env.TURNSTILE_SECRET);
      if (!okCaptcha) {
        return json({ error: 'Captcha verification failed' }, 403, headers);
      }

      const voteDay = new Date().toISOString().slice(0, 10);
      const salt = env.VOTE_SALT || 'refersleet-v1';
      const voterHash = await sha256Hex(`${salt}:${voteDay}:${ip}:${ua}`);

      await env.DB
        .prepare(
          `INSERT INTO votes (slug, status, voter_hash, vote_day)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(slug, voter_hash, vote_day) DO UPDATE SET
             status = excluded.status,
             created_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')`
        )
        .bind(slug, status, voterHash, voteDay)
        .run();

      const summary = await getSummary(env.DB, slug);
      return json(summary, 200, headers);
    }

    return json({ error: 'Method not allowed' }, 405, headers);
  },
};
