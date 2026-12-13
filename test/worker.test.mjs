// Worker mantığını Node'un yerleşik SQLite'ı ile sahte D1 üzerinde sınar: npm test
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

function makeDB() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) })
  });
  return {
    prepare: sql => stmt(sql),
    batch: async list => {
      db.exec('BEGIN');
      try { const out = []; for (const s of list) out.push(await s.run()); db.exec('COMMIT'); return out; }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    }
  };
}

const env = { DB: makeDB(), ASSETS: { fetch: async () => new Response('asset') }, ADMIN_TOKEN: 'gizli' };
const HOST = 'https://www.uekdesigner.com';
const call = (path, { method = 'GET', body, ip = '1.1.1.1', ua = 'Mozilla/5.0 Test', origin = HOST, token } = {}) =>
  worker.fetch(new Request(HOST + path, {
    method,
    headers: {
      'content-type': 'application/json', 'user-agent': ua, 'cf-connecting-ip': ip,
      ...(origin ? { origin } : {}), ...(token ? { authorization: 'Bearer ' + token } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  }), env);
const stats = async () => (await call('/api/admin/stats', { token: 'gizli' })).json();
const ok = (name) => console.log('ok  -', name);

// Statik dosyalar Worker'a takılmaz
assert.equal(await (await call('/index.html')).text(), 'asset'); ok('/api dışı istek statik dosyaya gider');

// Sayaç
assert.equal((await call('/api/hit', { method: 'POST', body: { p: '/' } })).status, 204);
assert.equal((await call('/api/hit', { method: 'POST', body: { p: '/muhur/index.html' } })).status, 204);
assert.equal((await call('/api/hit', { method: 'POST', body: { p: '/' }, ip: '2.2.2.2' })).status, 204);
let s = await stats();
assert.equal(s.today.views, 3); assert.equal(s.today.uniques, 2); assert.equal(s.total.views, 3); ok('görüntülenme 3, tekil 2 (aynı kişi iki kez sayılmadı)');
assert.ok(s.topPages.some(p => p.path === '/muhur/'), 'index.html sadeleşmeli'); ok('/muhur/index.html -> /muhur/');
await call('/api/hit', { method: 'POST', body: { p: '/' }, ua: 'Googlebot/2.1' });
await call('/api/hit', { method: 'POST', body: { p: '/' }, origin: 'https://baska.example' });
await call('/api/hit', { method: 'POST', body: { p: '../etc/passwd' }, ip: '3.3.3.3' });
s = await stats(); assert.equal(s.today.views, 3); ok('bot, yabancı origin ve geçersiz yol sayılmadı');

// Yorum gönderimi
const good = { ad: 'Ayşe Yılmaz', yorum: 'Site çok hızlı açılıyor, teşekkürler.', puan: 5, web: '', lang: 'tr' };
let r = await call('/api/comments', { method: 'POST', body: good, ip: '9.9.9.9' });
assert.equal(r.status, 201);
assert.deepEqual((await (await call('/api/comments')).json()).comments, []); ok('yorum onaya düştü, herkese açık listede görünmüyor');
assert.equal((await call('/api/comments', { method: 'POST', body: good, origin: null })).status, 403); ok('origin başlığı olmayan gönderim reddedildi');
assert.equal((await (await call('/api/comments', { method: 'POST', body: { ...good, yorum: 'bak https://spam.com' }, ip: '8.8.8.8' })).json()).error, 'link'); ok('bağlantılı yorum reddedildi');
assert.equal((await (await call('/api/comments', { method: 'POST', body: { ...good, ad: 'A' }, ip: '8.8.8.8' })).json()).error, 'name');
assert.equal((await (await call('/api/comments', { method: 'POST', body: { ...good, yorum: 'x'.repeat(601) }, ip: '8.8.8.8' })).json()).error, 'text'); ok('uzunluk sınırları çalışıyor');
for (const puan of [undefined, 0, 6, 3.5, 'abc']) assert.equal((await (await call('/api/comments', { method: 'POST', body: { ...good, puan }, ip: '6.6.6.6' })).json()).error, 'rating');
ok('puansız veya geçersiz puanlı yorum reddedildi');
await call('/api/comments', { method: 'POST', body: { ...good, web: 'http://bot.example' }, ip: '7.7.7.7' });
assert.equal((await stats()).pendingComments, 1); ok('bal küpü dolu gelen gönderim sessizce yutuldu, kaydedilmedi');
await call('/api/comments', { method: 'POST', body: good, ip: '9.9.9.9' });
await call('/api/comments', { method: 'POST', body: good, ip: '9.9.9.9' });
assert.equal((await call('/api/comments', { method: 'POST', body: good, ip: '9.9.9.9' })).status, 429); ok('aynı kişiden saatte 3 yorum sınırı (4.sü 429)');

// Yönetim
assert.equal((await call('/api/admin/stats')).status, 401);
assert.equal((await call('/api/admin/stats', { token: 'yanlis' })).status, 401); ok('şifresiz ve yanlış şifreli yönetim isteği 401');
const pend = (await (await call('/api/admin/comments?status=pending', { token: 'gizli' })).json()).comments;
assert.equal(pend.length, 3);
assert.equal((await call(`/api/admin/comments/${pend[0].id}`, { method: 'POST', body: { action: 'approve' }, token: 'gizli' })).status, 200);
const pub = (await (await call('/api/comments')).json()).comments;
assert.equal(pub.length, 1); assert.equal(pub[0].name, 'Ayşe Yılmaz'); assert.equal(pub[0].rating, 5);
const sm = (await (await call('/api/comments')).json()).summary; assert.deepEqual(sm, { count: 1, avg: 5 }); ok('yıldız puanı ve ortalama listede'); assert.ok(!('ip_hash' in pub[0])); ok('onaylanan yorum yayında, IP özeti açığa çıkmıyor');
assert.equal(env.DB && (await env.DB.prepare('SELECT ip_hash FROM comments WHERE id = ?').bind(pend[0].id).first()).ip_hash, null); ok('onayda IP özeti silindi');
await call(`/api/admin/comments/${pend[1].id}`, { method: 'POST', body: { action: 'delete' }, token: 'gizli' });
assert.equal((await (await call('/api/admin/comments?status=pending', { token: 'gizli' })).json()).comments.length, 1); ok('silme çalışıyor');

env.ADMIN_TOKEN = undefined;
assert.equal((await call('/api/admin/stats', { token: 'x' })).status, 503); ok('şifre tanımsızsa yönetim kapalı (503)');
assert.equal((await call('/api/bilinmeyen')).status, 404);
console.log('\nTüm testler geçti.');
