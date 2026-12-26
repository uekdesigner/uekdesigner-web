/* UEK Designer: ziyaretçi sayacı ve yorum API'si.
   Yalnızca /api/* istekleri buraya gelir; geri kalan her şey statik dosyadır. */

import { member, adminExtra } from './uye.js';

const HEAD = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff'
};
const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { ...HEAD, ...extra } });
const empty = (status = 204) => new Response(null, { status });

const sha = async s => {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
};
const safeEq = async (a, b) => {
  const [x, y] = await Promise.all([sha(a), sha(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
};
const istDay = (t = Date.now()) => new Date(t + 3 * 3600e3).toISOString().slice(0, 10);
const salt = env => env.HASH_SALT || env.ADMIN_TOKEN || 'uek';
const len = s => [...s].length;

const sameOrigin = (req, url) => {
  const o = req.headers.get('origin');
  if (!o) return false;
  try { return new URL(o).host === url.host; } catch { return false; }
};

async function readJson(req) {
  if (Number(req.headers.get('content-length') || 0) > 4096) return null;
  try {
    const t = await req.text();
    if (t.length > 4096) return null;
    const v = JSON.parse(t);
    return v && typeof v === 'object' ? v : null;
  } catch { return null; }
}

const clean = (v, multiline) => {
  if (typeof v !== 'string') return '';
  let s = v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  s = multiline ? s.replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim();
};
const LINK = /https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|info|xyz|top|ru|cn|tk|ly|io)\b/i;

function cleanPath(p) {
  if (typeof p !== 'string' || p.length > 100 || !/^\/[A-Za-z0-9\-_/.]*$/.test(p)) return '';
  return p.replace(/index\.html$/, '') || '/';
}

/* ---------- Sayaç ---------- */
async function hit(req, env, url) {
  if (!sameOrigin(req, url)) return json({ error: 'origin' }, 403);
  const ua = req.headers.get('user-agent') || '';
  if (!ua || /bot|crawl|spider|slurp|headless|preview|monitor/i.test(ua)) return empty();
  const body = await readJson(req);
  const path = cleanPath(body && body.p);
  if (!path) return empty();

  const day = istDay();
  const ip = req.headers.get('cf-connecting-ip') || '';
  const h = (await sha(`${salt(env)}|${day}|${ip}|${ua}`)).slice(0, 24);

  const ins = await env.DB.prepare('INSERT OR IGNORE INTO seen (day, h) VALUES (?, ?)').bind(day, h).run();
  const isNew = ins.meta && ins.meta.changes > 0 ? 1 : 0;
  await env.DB.batch([
    env.DB.prepare(
      'INSERT INTO daily (day, views, uniques) VALUES (?, 1, ?) ON CONFLICT(day) DO UPDATE SET views = views + 1, uniques = uniques + excluded.uniques'
    ).bind(day, isNew),
    env.DB.prepare(
      'INSERT INTO pages (day, path, views) VALUES (?, ?, 1) ON CONFLICT(day, path) DO UPDATE SET views = views + 1'
    ).bind(day, path)
  ]);
  if (Math.random() < 0.02) {
    await env.DB.prepare('DELETE FROM seen WHERE day < ?').bind(istDay(Date.now() - 3 * 864e5)).run();
  }
  return empty();
}

/* ---------- Yorumlar (herkese açık) ---------- */
async function listComments(env) {
  const { results } = await env.DB.prepare(
    "SELECT id, name, text, rating, created_at FROM comments WHERE status = 'approved' ORDER BY id DESC LIMIT 30"
  ).all();
  const sum = await env.DB.prepare(
    "SELECT COUNT(rating) AS n, AVG(rating) AS a FROM comments WHERE status = 'approved' AND rating IS NOT NULL"
  ).first();
  const summary = { count: sum ? sum.n : 0, avg: sum && sum.n ? Math.round(sum.a * 10) / 10 : null };
  return json({ comments: results, summary }, 200, { 'cache-control': 'public, max-age=30' });
}

async function postComment(req, env, url) {
  if (!sameOrigin(req, url)) return json({ error: 'origin' }, 403);
  const b = await readJson(req);
  if (!b) return json({ error: 'bad' }, 400);
  if (typeof b.web === 'string' && b.web.trim()) return json({ ok: true, status: 'pending' }, 201); // bal küpü: bota sessiz başarı

  const name = clean(b.ad, false);
  const text = clean(b.yorum, true);
  const lang = b.lang === 'en' ? 'en' : 'tr';
  if (len(name) < 2 || len(name) > 60) return json({ error: 'name' }, 400);
  if (len(text) < 5 || len(text) > 600) return json({ error: 'text' }, 400);
  const rating = Number(b.puan);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: 'rating' }, 400);
  if (LINK.test(name) || LINK.test(text)) return json({ error: 'link' }, 400);

  const now = new Date();
  const ipHash = (await sha(`${salt(env)}|${istDay()}|${req.headers.get('cf-connecting-ip') || ''}`)).slice(0, 24);
  const recent = await env.DB.prepare('SELECT COUNT(*) AS c FROM comments WHERE ip_hash = ? AND created_at > ?')
    .bind(ipHash, new Date(now - 3600e3).toISOString()).first();
  if (recent && recent.c >= 3) return json({ error: 'rate' }, 429);
  const pending = await env.DB.prepare("SELECT COUNT(*) AS c FROM comments WHERE status = 'pending'").first();
  if (pending && pending.c >= 200) return json({ error: 'busy' }, 503);

  await env.DB.prepare(
    "INSERT INTO comments (name, text, rating, lang, status, created_at, ip_hash) VALUES (?, ?, ?, ?, 'pending', ?, ?)"
  ).bind(name, text, rating, lang, now.toISOString(), ipHash).run();
  return json({ ok: true, status: 'pending' }, 201);
}

/* ---------- Yönetim (Bearer ADMIN_TOKEN) ---------- */
async function admin(req, env, url) {
  if (!env.ADMIN_TOKEN) return json({ error: 'not-configured' }, 503);
  const m = /^Bearer (.+)$/.exec(req.headers.get('authorization') || '');
  if (!m || !(await safeEq(m[1], env.ADMIN_TOKEN))) {
    if (m) await env.DB.prepare("INSERT INTO tries VALUES('admin',?)").bind(Date.now()).run().catch(() => {});
    return json({ error: 'auth' }, 401);
  }
  const p = url.pathname;

  if (req.method === 'GET' && p === '/api/admin/stats') {
    const today = istDay();
    const [tot, td, last, top, pend] = await Promise.all([
      env.DB.prepare('SELECT COALESCE(SUM(views),0) AS v, COALESCE(SUM(uniques),0) AS u FROM daily').first(),
      env.DB.prepare('SELECT views AS v, uniques AS u FROM daily WHERE day = ?').bind(today).first(),
      env.DB.prepare('SELECT day, views, uniques FROM daily ORDER BY day DESC LIMIT 30').all(),
      env.DB.prepare('SELECT path, SUM(views) AS views FROM pages WHERE day >= ? GROUP BY path ORDER BY views DESC LIMIT 10')
        .bind(istDay(Date.now() - 29 * 864e5)).all(),
      env.DB.prepare("SELECT COUNT(*) AS c FROM comments WHERE status = 'pending'").first()
    ]);
    return json({
      total: { views: tot.v, dailyUniques: tot.u },
      today: { views: td ? td.v : 0, uniques: td ? td.u : 0 },
      last30: last.results,
      topPages: top.results,
      pendingComments: pend.c
    });
  }

  if (req.method === 'GET' && p === '/api/admin/comments') {
    const st = url.searchParams.get('status') === 'approved' ? 'approved' : 'pending';
    const { results } = await env.DB.prepare(
      'SELECT id, name, text, rating, lang, status, created_at FROM comments WHERE status = ? ORDER BY id DESC LIMIT 100'
    ).bind(st).all();
    return json({ comments: results });
  }

  const m2 = /^\/api\/admin\/comments\/(\d+)$/.exec(p);
  if (req.method === 'POST' && m2) {
    const b = await readJson(req);
    const id = Number(m2[1]);
    if (b && b.action === 'approve') {
      await env.DB.prepare("UPDATE comments SET status = 'approved', ip_hash = NULL WHERE id = ?").bind(id).run();
      return json({ ok: true });
    }
    if (b && b.action === 'delete') {
      await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
    return json({ error: 'bad' }, 400);
  }
  return (await adminExtra(req, env, url)) || json({ error: 'not-found' }, 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      const { pathname: p } = url, mth = req.method;
      if (p === '/api/hit') return mth === 'POST' ? await hit(req, env, url) : json({ error: 'method' }, 405);
      if (p === '/api/comments') {
        if (mth === 'GET') return await listComments(env);
        if (mth === 'POST') return await postComment(req, env, url);
        return json({ error: 'method' }, 405);
      }
      if (p.startsWith('/api/uye/')) return await member(req, env, url, ctx);
      if (p.startsWith('/api/admin/')) return await admin(req, env, url);
      return json({ error: 'not-found' }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: 'server' }, 500);
    }
  }
};
