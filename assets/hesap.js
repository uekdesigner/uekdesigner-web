/* Üyelik penceresi: giriş, kayıt, şifre sıfırlama */
(()=>{
const en=document.documentElement.lang==='en',L=(t,e)=>en?e:t,$=s=>box.querySelector(s);
const KOD='AC247 AD376 AE971 AF93 AG1 AI1 AL355 AM374 AO244 AR54 AS1 AT43 AU61 AW297 AX358 AZ994 BA387 BB1 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BL590 BM1 BN673 BO591 BQ599 BR55 BS1 BT975 BW267 BY375 BZ501 CA1 CC61 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237 CN86 CO57 CR506 CU53 CV238 CW599 CX61 CY357 CZ420 DE49 DJ253 DK45 DM1 DO1 DZ213 EC593 EE372 EG20 EH212 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44 GD1 GE995 GF594 GG44 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 GR30 GT502 GU1 GW245 GY592 HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IM44 IN91 IO246 IQ964 IR98 IS354 IT39 JE44 JM1 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KN1 KP850 KR82 KW965 KY1 KZ7 LA856 LB961 LC1 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MF590 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MP1 MQ596 MR222 MS1 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 NA264 NC687 NE227 NF672 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 PG675 PH63 PK92 PL48 PM508 PR1 PS970 PT351 PW680 PY595 QA974 RE262 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 SJ47 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SX1 SY963 SZ268 TA290 TC1 TD235 TG228 TH66 TJ992 TK690 TL670 TM993 TN216 TO676 TR90 TT1 TV688 TW886 TZ255 UA380 UG256 US1 UY598 UZ998 VA39 VC1 VE58 VG1 VI1 VN84 VU678 WF681 WS685 XK383 YE967 YT262 ZA27 ZM260 ZW263'.split(' ');
const css=`.hs-btn{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 14px;border:1px solid var(--line2);border-radius:99px;background:none;color:var(--ink);font:600 14px inherit;cursor:pointer}.hs-btn svg{width:18px;height:18px;fill:none;stroke:var(--gold);stroke-width:2}@media(max-width:700px){.hs-btn span{display:none}}
.hs{margin:auto;width:min(440px,calc(100% - 24px));max-height:calc(100dvh - 24px);padding:26px 24px;border:1px solid var(--gold);border-radius:24px;background:linear-gradient(165deg,var(--s2),var(--bg) 70%);color:var(--ink);overflow:auto;box-shadow:0 24px 80px rgba(0,0,0,.55)}.hs[open]{animation:hs-grow .45s cubic-bezier(.2,.9,.25,1.15)}.hs::backdrop{background:rgba(5,9,18,.72);backdrop-filter:blur(4px)}
@keyframes hs-grow{from{opacity:0;transform:scale(.25)}}@keyframes hs-shut{to{transform:scaleY(.02);filter:brightness(2.2)}}@keyframes hs-open{from{transform:scaleY(.02);filter:brightness(2.2)}}.hs.shut{animation:hs-shut .16s ease-in forwards}.hs.wake{animation:hs-open .24s ease-out}@keyframes hs-up{from{opacity:0;transform:translateY(12px)}}.hs form>*{animation:hs-up .35s both}@media(prefers-reduced-motion:reduce){.hs,.hs *{animation:none!important;transition:none!important}}
.hs h2{font-size:28px;margin:8px 0 18px}.hs label{display:block;margin:12px 0 5px;font-size:13px;color:var(--mute)}.hs input:not([type=checkbox]),.hs select{width:100%;min-height:48px;padding:10px 14px;border:1px solid var(--line2);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit}.hs input:focus,.hs select:focus{outline:2px solid var(--gold);outline-offset:1px}
.hs .tel{display:flex;gap:8px}.hs .tel select{width:42%}.hs .go{width:100%;margin-top:18px;justify-content:center}.hs .x{float:right;background:none;border:0;color:var(--mute);font-size:28px;cursor:pointer}.hs .ln{display:block;margin:14px auto 0;background:none;border:0;color:var(--gold);cursor:pointer;font:inherit}
.hs .meter{--p:0;--c:#e5484d;padding:2px;border-radius:14px;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--line2) 0);transition:--p .4s}.hs .meter input{border:0!important}@property --p{syntax:'<number>';inherits:false;initial-value:0}
.hs ul{list-style:none;padding:0;margin:8px 0;display:grid;grid-template-columns:1fr 1fr;gap:3px;font-size:13px;color:var(--dim)}.hs li.ok{color:#4cc38a}.hs li.ok::before{content:"✓ "}.hs li::before{content:"○ "}.hs a{color:var(--gold)}.hs .msg{min-height:1.5em;margin-top:10px;text-align:center}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
const box=document.createElement('dialog');box.className='hs';document.body.append(box);
const inp=(n,t,l,x='')=>`<label for="hs-${n}">${l}</label><input id="hs-${n}" name="${n}" type="${t}" required ${x}>`;
const mail=()=>inp('email','email',L('E-posta','Email'),'autocomplete="off" readonly');
const pass=(strong)=>strong?`<label for="hs-pw">${L('Şifre','Password')}</label><div class="meter"><input id="hs-pw" name="pw" type="password" required autocomplete="new-password"></div><div class="lv" aria-live="polite"></div><ul>${[L('10+ karakter','10+ characters'),L('Büyük harf','Uppercase'),L('Küçük harf','Lowercase'),L('Rakam','Number'),L('Simge','Symbol')].map(x=>`<li>${x}</li>`).join('')}</ul>`:inp('pw','password',L('Şifre','Password'),'autocomplete="new-password" readonly');
const tel=()=>{const n=new Intl.DisplayNames([en?'en':'tr'],{type:'region'});return `<label for="hs-tel">${L('Telefon (isteğe bağlı)','Phone (optional)')}</label><div class="tel"><select name="cc" aria-label="${L('Ülke kodu','Country code')}">${KOD.map(k=>[n.of(k.slice(0,2)),k]).sort((a,b)=>a[0].localeCompare(b[0])).map(([a,k])=>`<option value="${k.slice(2)}"${k==='TR90'?' selected':''}>${a} +${k.slice(2)}</option>`).join('')}</select><input id="hs-tel" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="5XX XXX XX XX"></div>`};
const V={
giris:()=>[L('Hoş geldiniz','Welcome back'),mail()+pass(),L('Giriş Yap','Sign in'),[['unuttum',L('Şifremi unuttum','Forgot password')],['kayit',L('Hesabınız yok mu? Üye olun','No account? Sign up')]]],
kayit:()=>[L('Aramıza katılın','Join us'),inp('name','text',L('Ad Soyad','Full name'),'maxlength="60" autocomplete="name"')+mail()+tel()+pass(true)+`<label><input type="checkbox" name="kvkk" required> <a href="/uyelik-sozlesmesi/" target="_blank">${L('Üyelik Sözleşmesi','Membership terms (Turkish)')}</a> ${L('ve','and')} <a href="/gizlilik/" target="_blank">${L('Aydınlatma Metni','privacy notice')}</a> ${L('okudum ve kabul ediyorum.','– I have read and accept them.')}</label>`,L('Üye Ol','Sign up'),[['giris',L('Zaten üye misiniz? Giriş yapın','Already a member? Sign in')]]],
unuttum:()=>[L('Şifre sıfırlama','Reset password'),mail(),L('Bağlantı gönder','Send link'),[['giris',L('Girişe dön','Back to sign in')]]],
sifirla:()=>[L('Yeni şifre','New password'),pass(true),L('Kaydet','Save'),[]]};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function derive(email,pw){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('uek-uye|'+email),iterations:6e5},k,256));}
const post=(p,b)=>fetch('/api/uye/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b||{})});
const score=p=>[p.length>=10,/\p{Lu}/u.test(p),/\p{Ll}/u.test(p),/\d/.test(p),/[^\p{L}\d]/u.test(p)];
let reset;
const x=`<button class="x" type="button" aria-label="${L('Kapat','Close')}">×</button>`;
const still=matchMedia('(prefers-reduced-motion:reduce)');
function show(v){
  if(!box.open||still.matches)return draw(v);
  if(box.classList.contains('shut'))return;
  box.classList.remove('wake');box.classList.add('shut');
  setTimeout(()=>{draw(v);box.classList.replace('shut','wake');},170);
}
function draw(v){
  const [h,f,b,links]=V[v]();
  box.innerHTML=`${x}<h2>${h}</h2><form>${f}<button class="btn gold go">${b}</button><p class="msg" role="status"></p></form>${links.map(([k,t])=>`<button class="ln" type="button" data-v="${k}">${t}</button>`).join('')}`;
  if(!box.open){box.classList.remove('shut','wake');box.showModal();}
  box.querySelectorAll('input[readonly]').forEach(i=>i.onfocus=i.onpointerdown=()=>i.removeAttribute('readonly'));
  const form=$('form'),msg=$('.msg'),m=$('.meter');
  if(m)form.pw.oninput=()=>{const s=score(form.pw.value),n=s.filter(Boolean).length;m.style.setProperty('--p',n*20);m.style.setProperty('--c',n<3?'#e5484d':n<5?'#f5a524':'#4cc38a');$('.lv').textContent=n<3?L('Zayıf şifre','Weak'):n<5?L('Orta şifre','Medium'):L('Güçlü şifre','Strong');box.querySelectorAll('li').forEach((l,i)=>l.classList.toggle('ok',s[i]));};
  form.onsubmit=async ev=>{
    ev.preventDefault();
    const d=Object.fromEntries(new FormData(form)),email=(v==='sifirla'?reset.e:d.email).trim().toLowerCase();
    if(m&&!score(d.pw).every(Boolean))return msg.textContent=L('Tüm şifre koşullarını sağlayın.','Meet all password rules.');
    let tel=(d.phone||'').replace(/\D/g,'').replace(/^0/,'');
    if(tel&&(tel.length<6||tel.length>14||(d.cc==='90'&&tel.length!==10)))return msg.textContent=L('Telefon numarasını kontrol edin.','Check the phone number.');
    msg.textContent=L('Bekleyin…','Please wait…');
    const r=await post(v,{email,name:d.name,phone:tel&&`+${d.cc}${tel}`,kvkk:!!d.kvkk,lang:en?'en':'tr',token:reset?.t,key:d.pw&&await derive(email,d.pw)});
    if(r.ok&&v==='giris')return me(true);
    msg.textContent=r.ok?{kayit:L('Başvurunuz alındı. Onaylanınca giriş yapabilirsiniz.','Received. You can sign in once approved.'),unuttum:L('Kayıtlıysanız e-posta gönderildi. Gereksiz klasörüne de bakın.','If registered, an email was sent. Check spam too.'),sifirla:L('Şifreniz değişti. Giriş yapabilirsiniz.','Password changed. You can sign in.')}[v]:({401:L('E-posta veya şifre hatalı.','Wrong email or password.'),403:L('Üyeliğiniz henüz onaylı değil.','Not approved yet.'),429:L('Çok fazla deneme, 15 dakika sonra.','Too many attempts, wait 15 minutes.'),503:L('E-posta servisi henüz kurulu değil.','Email is not set up yet.')})[r.status]||L('İşlem yapılamadı.','Something went wrong.');
    if(r.ok&&v==='sifirla'){reset=null;setTimeout(()=>show('giris'),1500);}
  };
}
async function me(open){
  const r=await fetch('/api/uye/ben');if(!r.ok)return open&&show('giris');
  const u=await r.json();box.innerHTML=`${x}<h2></h2><p></p><button class="btn ghost go" type="button" data-out>${L('Çıkış yap','Sign out')}</button>`;
  $('h2').textContent=u.name;$('p').textContent=u.email;if(!box.open){box.classList.remove('shut','wake');box.showModal();}
}
box.onclick=async e=>{const t=e.target;if(t.closest('.x')||t===box&&((r=>e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)(box.getBoundingClientRect())))box.close();else if(t.dataset.v)show(t.dataset.v);else if('out' in t.dataset){await post('cikis');box.close();}};
if(!en)document.querySelector('.foot')?.insertAdjacentHTML('beforeend',`<p class="wrap" style="font-size:13px;padding-bottom:16px"><a href="/gizlilik/">Gizlilik ve KVKK</a> · <a href="/uyelik-sozlesmesi/">Üyelik Sözleşmesi</a> · <a href="/hizmet-sozlesmesi/">Hizmet Sözleşmesi</a> · <a href="/teslimat-politikasi/">Teslimat Politikası</a> · <a href="/iade-ve-iptal/">İade ve İptal Koşulları</a></p>`);
const r=document.querySelector('.nav-r');
r?.querySelector('.btn.gold')?.insertAdjacentHTML('beforebegin',`<button class="hs-btn" type="button" aria-label="${L('Giriş Yap','Sign in')}"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/></svg><span>${L('Giriş Yap','Sign in')}</span></button>`);
document.addEventListener('click',e=>{if(e.target.closest('.hs-btn,a[href$="/uye/"],[data-giris]')){e.preventDefault();me(true);}});
const q=new URLSearchParams(location.hash.slice(1));
if(q.get('sifre')){reset={t:q.get('sifre'),e:q.get('e')||''};history.replaceState(null,'',location.pathname);show('sifirla');}
})();
