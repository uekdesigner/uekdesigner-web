/* Üyelik ve yönetim panelinin üye/bağlantı/not uçları */
import { mail, mailMany } from './mail.js';
const HEAD={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'};
const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{...HEAD,...h}});
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const txt=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,n):'';
const body=async r=>{try{const t=await r.text();return t.length>20000?{}:JSON.parse(t)||{}}catch{return{}}};
const cookie=(v,age)=>({'set-cookie':`__Host-uye=${v}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`});
const STATUS=['Aktif','Beklemede','Engelli'];
/* Parola tarayıcıda PBKDF2 ile güçlendirilir (ücretsiz plan CPU sınırı); burada gizli anahtarla özetlenir. */
const stored=(env,k)=>sha(`${env.HASH_SALT||env.ADMIN_TOKEN}|${k}`);
const sid=r=>/(?:^|; )__Host-uye=([a-f0-9]{64})/.exec(r.headers.get('cookie')||'')?.[1];

export async function member(req,env,url,ctx){
  const p=url.pathname.slice(9),db=env.DB,now=Date.now();
  if(!env.ADMIN_TOKEN)return J({error:'not-configured'},503);
  if(req.method==='POST'&&req.headers.get('origin')!==url.origin)return J({error:'origin'},403);
  const s=sid(req);
  const me=s&&await db.prepare("SELECT m.name,m.email,m.phone FROM sessions s JOIN members m ON m.id=s.member_id WHERE s.h=? AND s.exp>? AND m.status='Aktif'").bind(await sha(s),now).first();
  if(p==='ben'&&req.method==='GET')return me?J(me):J({error:'auth'},401);
  if(req.method!=='POST')return J({error:'method'},405);
  if(p==='cikis'){if(s)await db.prepare('DELETE FROM sessions WHERE h=?').bind(await sha(s)).run();return J({ok:true},200,cookie('',0));}
  const b=await body(req),email=txt(b.email,120).toLowerCase(),key=txt(b.key,64),en=b.lang==='en';
  const later=x=>ctx?ctx.waitUntil(x):x;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||(p!=='unuttum'&&!/^[a-f0-9]{64}$/.test(key)))return J({error:'bad'},400);
  const ip=await sha(`${p}|${req.headers.get('cf-connecting-ip')}`);
  await db.prepare('DELETE FROM tries WHERE at<?').bind(now-9e5).run();
  if((await db.prepare('SELECT COUNT(*) c FROM tries WHERE k=?').bind(ip).first()).c>=8)return J({error:'rate'},429);
  await db.prepare('INSERT INTO tries VALUES(?,?)').bind(ip,now).run();
  if(p==='kayit'){
    const name=txt(b.name,60);if(name.length<2||!b.kvkk)return J({error:'bad'},400);
    /* e-posta zaten varsa da aynı yanıt: kimin üye olduğu anlaşılmasın */
    const ins=await db.prepare("INSERT OR IGNORE INTO members(name,email,phone,pass,created_at) VALUES(?,?,?,?,?)").bind(name,email,txt(b.phone,20),await stored(env,key),new Date().toISOString()).run();
    if(ins.meta?.changes)await later(mail(env,email,en?'Application received':'Üyelik başvurunuz alındı',en?'Your UEK Designer membership application was received. We will email you once approved.':'UEK Designer üyelik başvurunuz alındı. Onaylandığında size e-posta göndereceğiz.'));
    if(ins.meta?.changes)await later(mail(env,env.ADMIN_EMAIL||'uek@uekdesigner.com','Yeni üyelik başvurusu',`${name} (${email}) onay bekliyor: ${url.origin}/yonetim/`));
    return J({ok:true},201);
  }
  if(p==='unuttum'){
    if(!env.RESEND_API_KEY)return J({error:'mail'},503);
    const m=await db.prepare('SELECT id FROM members WHERE email=?').bind(email).first();
    if(m){
      const t=[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
      await db.batch([db.prepare('DELETE FROM resets WHERE member_id=? OR exp<?').bind(m.id,now),db.prepare('INSERT INTO resets VALUES(?,?,?)').bind(await sha(t),m.id,now+18e5)]);
      const link=`${url.origin}${en?'/en/':'/'}#sifre=${t}&e=${encodeURIComponent(email)}`;
      await later(mail(env,email,en?'Reset your password':'Şifre sıfırlama',(en?'Set a new password within 30 minutes:\n':'30 dakika içinde yeni şifrenizi belirleyin:\n')+link+(en?"\n\nIf you didn't ask for this, ignore this email.":'\n\nBu isteği siz yapmadıysanız bu e-postayı yok sayın.')));
    }
    return J({ok:true});
  }
  if(p==='sifirla'){
    const th=await sha(txt(b.token,64));
    const m=await db.prepare('SELECT m.id FROM resets r JOIN members m ON m.id=r.member_id WHERE r.h=? AND r.exp>? AND m.email=?').bind(th,now,email).first();
    if(!m)return J({error:'link'},400);
    await db.batch([db.prepare('UPDATE members SET pass=? WHERE id=?').bind(await stored(env,key),m.id),db.prepare('DELETE FROM resets WHERE member_id=?').bind(m.id),db.prepare('DELETE FROM sessions WHERE member_id=?').bind(m.id)]);
    return J({ok:true});
  }
  if(p==='giris'){
    const m=await db.prepare('SELECT id,pass,status FROM members WHERE email=?').bind(email).first();
    if(!m||m.pass!==await stored(env,key))return J({error:'auth'},401);
    if(m.status!=='Aktif')return J({error:'pending'},403);
    const t=[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
    await db.batch([db.prepare('DELETE FROM sessions WHERE exp<?').bind(now),db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await sha(t),m.id,now+6048e5)]);
    return J({ok:true},200,cookie(t,604800));
  }
  return J({error:'not-found'},404);
}

export async function adminExtra(req,env,url){
  const p=url.pathname.slice(11),db=env.DB,get=req.method==='GET';
  const all=async q=>(await db.prepare(q).all()).results;
  if(p==='members'&&get)return J({members:await all('SELECT id,name,email,phone,role,status,created_at FROM members ORDER BY id DESC LIMIT 2000')});
  if(p==='kv'&&get)return J(Object.fromEntries((await all('SELECT k,v FROM kv')).map(r=>[r.k,JSON.parse(r.v)])));
  if(p==='info'&&get)return J({access:!!req.headers.get('cf-access-jwt-assertion'),mail:!!env.RESEND_API_KEY,salt:!!env.HASH_SALT,
    failed:(await db.prepare("SELECT COUNT(*) c FROM tries WHERE k='admin' AND at>?").bind(Date.now()-9e5).first()).c,
    sends:await all('SELECT at,subject,total FROM sends ORDER BY at DESC LIMIT 10')});
  if(req.method!=='POST')return null;
  if(p==='send'){
    const b=await body(req),ids=new Set((Array.isArray(b.ids)?b.ids:[]).map(Number)),subject=txt(b.subject,150),text=String(b.text||'').slice(0,5000).trim();
    if(!env.RESEND_API_KEY)return J({error:'mail'},503);
    const to=(await all("SELECT id,name,email FROM members WHERE status!='Engelli'")).filter(m=>ids.has(m.id));
    if(!subject||!text||!to.length||to.length>100)return J({error:'bad'},400);
    if(!await mailMany(env,to.map(m=>({to:m.email,subject,text:text.replaceAll('{ad_soyad}',m.name)}))))return J({error:'send'},502);
    await db.prepare('INSERT INTO sends VALUES(?,?,?)').bind(new Date().toISOString(),subject,to.length).run();
    return J({ok:true,total:to.length});
  }
  const m=/^members\/(\d+)$/.exec(p);
  if(p!=='members'&&p!=='kv'&&!m)return null;
  const b=await body(req);
  if(p==='kv'){if(!['hub','notes'].includes(b.k)||!Array.isArray(b.v))return J({error:'bad'},400);
    await db.prepare('INSERT INTO kv VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(b.k,JSON.stringify(b.v)).run();return J({ok:true});}
  if(p==='members'){
    await db.prepare('INSERT OR IGNORE INTO members(name,email,phone,role,status,created_at) VALUES(?,?,?,?,?,?)')
      .bind(txt(b.name,60),txt(b.email,120).toLowerCase(),txt(b.phone,20),txt(b.role,20)||'Üye',STATUS.includes(b.status)?b.status:'Beklemede',new Date().toISOString()).run();
    return J({ok:true});}
  const id=+m[1],kill=db.prepare('DELETE FROM sessions WHERE member_id=?').bind(id);
  if(b.action==='delete')await db.batch([kill,db.prepare('DELETE FROM members WHERE id=?').bind(id)]);
  else if(STATUS.includes(b.status)){
    const old=await db.prepare('SELECT email,status,pass FROM members WHERE id=?').bind(id).first();
    await db.batch([kill,db.prepare('UPDATE members SET status=? WHERE id=?').bind(b.status,id)]);
    if(b.status==='Aktif'&&old?.status==='Beklemede'&&old.pass)await mail(env,old.email,'Üyeliğiniz onaylandı','UEK Designer üyeliğiniz onaylandı. Giriş: https://www.uekdesigner.com/');
  }
  else return J({error:'bad'},400);
  return J({ok:true});
}
