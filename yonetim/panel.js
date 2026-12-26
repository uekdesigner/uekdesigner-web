/* Örnek panelin veri işlevleri gerçek API'ye bağlanır */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let T=sessionStorage.getItem('t')||'';
async function api(p,b){
  const r=await fetch('/api/admin/'+p,{method:b?'POST':'GET',headers:{authorization:'Bearer '+T,'content-type':'application/json'},body:b&&JSON.stringify(b)});
  if(r.status===401){sessionStorage.removeItem('t');gate('Şifre hatalı');}
  if(!r.ok)throw new Error(r.status);
  return r.json();
}
function gate(msg=''){
  if($('gate'))return;
  document.body.insertAdjacentHTML('beforeend',`<div id="gate" class="fixed inset-0 z-[100] grid place-items-center bg-slate-950 p-4"><div class="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-6 space-y-3"><h2 class="text-white font-bold text-lg">Yönetici girişi</h2><input id="gate-t" type="password" placeholder="Yönetim şifresi" class="w-full rounded-xl bg-slate-800 border border-slate-700 text-white p-3"><button id="gate-b" class="w-full rounded-xl bg-indigo-600 text-white p-3 font-medium">Giriş</button><p class="text-rose-400 text-sm">${esc(msg)}</p></div></div>`);
  const go=()=>{T=$('gate-t').value;$('gate').remove();load();};
  $('gate-b').onclick=go;$('gate-t').onkeydown=e=>e.key==='Enter'&&go();
}
let stats;
async function load(){
  if(!T)return gate();
  const [s,m,p,a,kv]=await Promise.all(['stats','members','comments?status=pending','comments?status=approved','kv'].map(x=>api(x)));
  const info=await api('info');
  sessionStorage.setItem('t',T);localStorage.setItem('uek-sahip','1');stats=s;
  members=m.members;comments=[...p.comments,...a.comments];hubLinks=kv.hub||[];notes=kv.notes||[];
  $('stat-total-members').textContent=$('sidebar-member-count').textContent=members.length;
  $('stat-total-sent').textContent=s.today.uniques;
  renderMembers();renderComments();renderHub();renderNotes();
  if(window.growthChartInstance||typeof growthChartInstance!=='undefined'&&growthChartInstance)growthChartInstance.destroy();
  const d=[...s.last30].reverse();
  growthChartInstance=new Chart($('growthChart'),{type:'line',data:{labels:d.map(x=>x.day.slice(5)),datasets:[{label:'Görüntülenme',data:d.map(x=>x.views),borderColor:'#6366f1'},{label:'Tekil',data:d.map(x=>x.uniques),borderColor:'#10b981'}]},options:{maintainAspectRatio:false}});
  info.hubSaved='hub' in kv;extras(info);
  lucide.createIcons();
}
const btn=(f,t,c='text-indigo-500')=>`<button onclick="${f}" class="text-xs font-medium ${c} px-2 py-1">${t}</button>`;
renderMembers=function(){
  const q=$('member-search').value.toLowerCase(),f=$('member-filter').value;
  $('members-table-body').innerHTML=members.filter(m=>(m.name+m.email+m.phone).toLowerCase().includes(q)&&(f==='Tümü'||m.status===f)).map(m=>`<tr class="border-t border-slate-200 dark:border-slate-800 text-sm"><td class="p-3"><input type="checkbox" class="pick" value="${+m.id}" onchange="count()"></td><td class="p-3">${esc(m.name)}</td><td class="p-3">${esc(m.email)}<br>${esc(m.phone)}</td><td class="p-3">${esc(m.role)}</td><td class="p-3">${esc(m.created_at.slice(0,10))}</td><td class="p-3">${esc(m.status)}</td><td class="p-3 whitespace-nowrap">${m.status!=='Aktif'?btn(`setM(${+m.id},'Aktif')`,'Onayla','text-emerald-500'):btn(`setM(${+m.id},'Engelli')`,'Engelle','text-amber-500')}${btn(`quickMessageMember(${+m.id})`,'WhatsApp')}${btn(`deleteMember(${+m.id})`,'Sil','text-rose-500')}</td></tr>`).join('');
  count();
};
const picked=()=>[...document.querySelectorAll('.pick:checked')].map(c=>members.find(m=>m.id==c.value));
function count(){const n=picked().length;$('selected-count').textContent=n;$('bulk-action-btn').disabled=!n;$('bulk-action-btn').classList.toggle('hidden',!n);}
toggleSelectAllMembers=function(){const on=$('select-all-members').checked;document.querySelectorAll('.pick').forEach(c=>c.checked=on);count();};
async function setM(id,status){await api('members/'+id,{status});load();}
deleteMember=async id=>{if(confirm('Üye kalıcı olarak silinsin mi?')){await api('members/'+id,{action:'delete'});load();}};
addNewMember=async function(){
  const v=k=>$('new-member-'+k).value.trim();
  if(!v('name')||!v('email'))return showToast('Ad ve e-posta gerekli','error');
  await api('members',{name:v('name'),email:v('email'),phone:v('phone'),role:v('role'),status:v('status')});closeModal('addMemberModal');load();
};
const wa=(m,t)=>{let n=(m.phone||'').replace(/\D/g,'').replace(/^0/,'90');if(!n)return showToast('Telefon yok','error');open(`https://wa.me/${n}?text=${encodeURIComponent(t.replace(/\{ad_soyad\}/g,m.name))}`,'_blank','noopener');};
quickMessageMember=id=>wa(members.find(m=>m.id===id),'Merhaba {ad_soyad}, ');
let chosen=[];
sendBulkToSelected=()=>{chosen=picked();navigateTo('communication');};
sendBulkMessage=function(){
  const t=$('comm-recipients').value.toLowerCase(),msg=$('comm-message').value;
  const list=/seçil/.test(t)?chosen:members.filter(m=>/bekle|onay/.test(t)?m.status==='Beklemede':/aktif/.test(t)?m.status==='Aktif':true);
  if(!list.length||!msg)return showToast('Alıcı veya mesaj yok','error');
  if(currentCommTab==='whatsapp'){showToast(`WhatsApp tek tek açılır: ${list[0].name}. Diğerleri için üye listesindeki düğmeyi kullanın.`,'success');return wa(list[0],msg);}
  const subject=$('comm-subject').value.trim();
  if(!subject)return showToast('Konu yazın','error');
  if(list.length>100)return showToast('Tek seferde en fazla 100 alıcı','error');
  if(!confirm(`${list.length} kişiye e-posta gönderilsin mi?`))return;
  api('send',{ids:list.map(m=>m.id),subject,text:msg}).then(r=>{showToast(`${r.total} e-posta gönderime alındı`,'success');load();}).catch(()=>showToast('Gönderilemedi. Sistem Durumu sayfasına bakın.','error'));
};
renderComments=function(){
  const n=comments.filter(c=>c.status==='pending').length,f=currentCommentFilter;
  $('sidebar-pending-comments').textContent=$('stat-pending-comments').textContent=n;
  $('comments-list').innerHTML=comments.filter(c=>f==='Tümü'||c.status===(f==='Beklemede'?'pending':f.startsWith('Onay')?'approved':'-')).map(c=>`<div class="rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-sm"><b>${esc(c.name)}</b> ${'★'.repeat(c.rating||0)} <span class="text-slate-400">${c.status==='pending'?'Beklemede':'Onaylı'}</span><p class="my-2 whitespace-pre-line">${esc(c.text)}</p>${c.status==='pending'?btn(`setCommentStatus(${+c.id})`,'Onayla','text-emerald-500'):''}${btn(`deleteComment(${+c.id})`,'Sil','text-rose-500')}</div>`).join('')||'<p class="text-center py-10 text-sm text-slate-500">Yorum yok.</p>';
};
setCommentStatus=async id=>{await api('comments/'+id,{action:'approve'});load();};
deleteComment=async id=>{if(confirm('Yorum silinsin mi?')){await api('comments/'+id,{action:'delete'});load();}};
const save=(k,v)=>api('kv',{k,v}).catch(()=>showToast('Kaydedilemedi','error'));
let editHub=null,hubView='list';
try{hubView=localStorage.getItem('uek-hub')||'list';}catch{}
renderHub=function(){
  $('stat-active-sites').textContent=hubLinks.length;
  const g=$('hub-grid'),list=hubView==='list';
  if(!$('hub-view'))g.insertAdjacentHTML('beforebegin','<div id="hub-view" class="flex justify-end gap-1 mb-3"></div>');
  $('hub-view').innerHTML=[['list','Liste'],['grid','Kutu']].map(([v,t])=>`<button onclick="setHubView('${v}')" class="text-xs rounded-lg px-3 py-1.5 border border-slate-200 dark:border-slate-700 ${hubView===v?'bg-indigo-600 text-white':''}">${t}</button>`).join('');
  g.className=list?'flex flex-col gap-2':'grid gap-3 sm:grid-cols-2 lg:grid-cols-4';
  g.innerHTML=hubLinks.map(l=>`<div class="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 ${list?'flex items-center gap-3':''}"><div class="min-w-0 flex-1"><a href="${/^https?:/.test(l.url)?esc(l.url):'#'}" target="_blank" rel="noopener noreferrer" class="block truncate text-sm font-semibold text-indigo-500">${esc(l.name)}</a><p class="truncate text-xs text-slate-500">${esc(l.desc||l.url)}</p></div><div class="shrink-0 ${list?'':'mt-1 -ml-2'}">${btn(`editHubLink(${+l.id})`,'Düzenle')}${btn(`deleteHubLink(${+l.id})`,'Sil','text-rose-500')}</div></div>`).join('')||'<p class="text-sm text-slate-500">Henüz bağlantı yok.</p>';
};
function setHubView(v){hubView=v;try{localStorage.setItem('uek-hub',v);}catch{}renderHub();}
/* aynı pencere hem ekleme hem düzenleme için kullanılır */
const open0=openModal;
openModal=function(id){
  if(id==='addHubModal'){editHub=null;['name','url','desc'].forEach(k=>$('hub-'+k).value='');}
  open0(id);
};
function editHubLink(id){
  const l=hubLinks.find(x=>x.id===id);openModal('addHubModal');editHub=id;
  ['name','url','desc'].forEach(k=>$('hub-'+k).value=l[k]||'');
}
addNewHubLink=function(){
  const name=$('hub-name').value.trim();let url=$('hub-url').value.trim();
  if(!name||!url)return showToast('Ad ve adres gerekli','error');
  if(!/^https?:\/\//.test(url))url='https://'+url;
  const item={id:editHub||Date.now(),name,url,desc:$('hub-desc').value.trim()};
  if(editHub)hubLinks=hubLinks.map(l=>l.id===editHub?item:l);else hubLinks.unshift(item);
  save('hub',hubLinks);renderHub();closeModal('addHubModal');
};
deleteHubLink=id=>{if(!confirm('Bağlantı silinsin mi?'))return;hubLinks=hubLinks.filter(l=>l.id!==id);save('hub',hubLinks);renderHub();};
renderNotes=function(){$('notes-list').innerHTML=notes.map(n=>`<div class="flex justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-sm"><label><input type="checkbox" ${n.done?'checked':''} onchange="toggleNote(${+n.id})"> ${esc(n.text)}</label>${btn(`deleteNote(${+n.id})`,'Sil','text-rose-500')}</div>`).join('');};
addNote=()=>{const text=$('new-note-input').value.trim();if(!text)return;notes.unshift({id:Date.now(),text});$('new-note-input').value='';save('notes',notes);renderNotes();};
toggleNote=id=>{const n=notes.find(x=>x.id===id);n.done=!n.done;save('notes',notes);renderNotes();};
deleteNote=id=>{notes=notes.filter(n=>n.id!==id);save('notes',notes);renderNotes();};
function extras(info){
  const row=(ok,t,h)=>`<div class="flex gap-2"><span>${ok?'✅':'⚠️'}</span><span>${t}${ok?'':` <span class="text-slate-500">– ${h}</span>`}</span></div>`;
  $('health').innerHTML=row(info.access,'Cloudflare Access koruması','Zero Trust > Access ile /yonetim ve /api/admin yollarını koruyun')+row(info.mail,'E-posta servisi (Resend)','RESEND_API_KEY ekleyin')+row(info.salt,'Şifre gizli anahtarı','HASH_SALT ekleyin')+row(!info.failed,`Hatalı yönetici girişi (15 dk): ${+info.failed}`,'Siz değilseniz yönetim şifresini değiştirin');
  $('comm-history-body').innerHTML=info.sends.map(x=>`<tr class="text-sm"><td class="py-3 px-5">${esc(x.at.slice(0,16).replace('T',' '))}</td><td class="px-5">E-posta</td><td class="px-5">${esc(x.subject)}</td><td class="px-5">${+x.total} alıcı</td><td class="px-5">Gönderime alındı</td></tr>`).join('');
  const act=[...members.map(m=>[m.created_at,'Yeni üye kaydı: '+m.name]),...comments.map(c=>[c.created_at,'Yorum: '+c.name]),...info.sends.map(x=>[x.at,'Toplu e-posta: '+x.subject])].sort((a,b)=>String(b[0]).localeCompare(a[0])).slice(0,6);
  $('activity').innerHTML=act.map(([d,t])=>`<div class="text-xs"><div>${esc(t)}</div><div class="text-slate-500">${esc(String(d).slice(0,10))}</div></div>`).join('')||'<p class="text-xs text-slate-500">Henüz hareket yok.</p>';
  /* zil yalnızca bekleyen iş varsa işaretlenir */
  const wait=members.filter(m=>m.status==='Beklemede').length,pc=comments.filter(c=>c.status==='pending').length;
  const bell=document.querySelector('[data-lucide="bell"],.lucide-bell')?.closest('button');
  if(bell){const dot=bell.querySelector('span');if(dot)dot.hidden=!(wait+pc);bell.title=`${wait} üye, ${pc} yorum onay bekliyor`;bell.onclick=()=>navigateTo(wait?'members':'comments');}
  if(!hubLinks.length&&!info.hubSaved){hubLinks=[['GitHub','https://github.com/uekdesigner'],['Cloudflare','https://dash.cloudflare.com'],['Resend','https://resend.com/emails'],['Google Search Console','https://search.google.com/search-console'],['Google Play Console','https://play.google.com/console']].map(([name,url],i)=>({id:i+1,name,url,desc:''}));save('hub',hubLinks);renderHub();}
}
async function backup(){
  const data={tarih:new Date().toISOString(),members,comments,hubLinks,notes};
  const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),download:`uek-yedek-${data.tarih.slice(0,10)}.json`});
  a.click();URL.revokeObjectURL(a.href);
}
lucide.createIcons();load();
