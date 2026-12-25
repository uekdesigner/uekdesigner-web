const f=document.getElementById('f'),msg=document.getElementById('msg');
const post=(p,b)=>fetch('/api/uye/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b||{})});
async function derive(email,pw){
  const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('uek-uye|'+email),iterations:600000},k,256);
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function me(){
  const r=await fetch('/api/uye/ben');if(!r.ok)return;
  const m=await r.json();f.hidden=true;document.getElementById('me').hidden=false;document.getElementById('who').textContent=`Hoş geldiniz, ${m.name} (${m.email})`;
}
f.onsubmit=async ev=>{
  ev.preventDefault();
  const p=ev.submitter.value,d=Object.fromEntries(new FormData(f)),email=d.email.trim().toLowerCase();
  if(p==='kayit'&&(!d.kvkk||d.name.trim().length<2))return msg.textContent='Ad soyad yazın ve onay kutusunu işaretleyin.';
  msg.textContent='Bekleyin…';
  const r=await post(p,{email,name:d.name,phone:d.phone,kvkk:!!d.kvkk,key:await derive(email,d.pw)});
  msg.textContent=r.ok?(p==='kayit'?'Başvurunuz alındı. Onaylanınca giriş yapabilirsiniz.':''):({401:'E-posta veya parola hatalı.',403:'Üyeliğiniz henüz onaylı değil.',429:'Çok fazla deneme. 15 dakika sonra deneyin.'})[r.status]||'İşlem yapılamadı.';
  if(r.ok&&p==='giris')me();
};
document.getElementById('out').onclick=async()=>{await post('cikis');location.reload();};
me();
