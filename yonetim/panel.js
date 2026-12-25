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
  sessionStorage.setItem('t',T);localStorage.setItem('uek-sahip','1');stats=s;
  members=m.members;comments=[...p.comments,...a.comments];hubLinks=kv.hub||[];notes=kv.notes||[];
  $('stat-total-members').textContent=$('sidebar-member-count').textContent=members.length;
  $('stat-total-sent').textContent=s.today.uniques;
  renderMembers();renderComments();renderHub();renderNotes();
  if(window.growthChartInstance||typeof growthChartInstance!=='undefined'&&growthChartInstance)growthChartInstance.destroy();
  const d=[...s.last30].reverse();
  growthChartInstance=new Chart($('growthChart'),{type:'line',data:{labels:d.map(x=>x.day.slice(5)),datasets:[{label:'Görüntülenme',data:d.map(x=>x.views),borderColor:'#6366f1'},{label:'Tekil',data:d.map(x=>x.uniques),borderColor:'#10b981'}]},options:{maintainAspectRatio:false}});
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
  location.href=`mailto:?bcc=${list.map(m=>encodeURIComponent(m.email)).join(',')}&subject=${encodeURIComponent($('comm-subject').value)}&body=${encodeURIComponent(msg.replace(/\{ad_soyad\}/g,''))}`;
};
renderComments=function(){
  const n=comments.filter(c=>c.status==='pending').length,f=currentCommentFilter;
  $('sidebar-pending-comments').textContent=$('stat-pending-comments').textContent=n;
  $('comments-list').innerHTML=comments.filter(c=>f==='Tümü'||c.status===(f==='Beklemede'?'pending':f.startsWith('Onay')?'approved':'-')).map(c=>`<div class="rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-sm"><b>${esc(c.name)}</b> ${'★'.repeat(c.rating||0)} <span class="text-slate-400">${c.status==='pending'?'Beklemede':'Onaylı'}</span><p class="my-2 whitespace-pre-line">${esc(c.text)}</p>${c.status==='pending'?btn(`setCommentStatus(${+c.id})`,'Onayla','text-emerald-500'):''}${btn(`deleteComment(${+c.id})`,'Sil','text-rose-500')}</div>`).join('')||'<p class="text-center py-10 text-sm text-slate-500">Yorum yok.</p>';
};
setCommentStatus=async id=>{await api('comments/'+id,{action:'approve'});load();};
deleteComment=async id=>{if(confirm('Yorum silinsin mi?')){await api('comments/'+id,{action:'delete'});load();}};
const save=(k,v)=>api('kv',{k,v}).catch(()=>showToast('Kaydedilemedi','error'));
renderHub=function(){
  $('stat-active-sites').textContent=hubLinks.length;
  $('hub-grid').innerHTML=hubLinks.map(l=>`<div class="rounded-2xl border border-slate-200 dark:border-slate-700 p-5"><a href="${/^https?:/.test(l.url)?esc(l.url):'#'}" target="_blank" rel="noopener noreferrer" class="font-semibold text-indigo-500">${esc(l.name)}</a><p class="text-sm text-slate-500 my-2">${esc(l.desc)}</p>${btn(`deleteHubLink(${+l.id})`,'Sil','text-rose-500')}</div>`).join('');
};
addNewHubLink=function(){
  const name=$('hub-name').value.trim();let url=$('hub-url').value.trim();
  if(!name||!url)return showToast('Ad ve adres gerekli','error');
  if(!/^https?:\/\//.test(url))url='https://'+url;
  hubLinks.unshift({id:Date.now(),name,url,desc:$('hub-desc').value.trim()});save('hub',hubLinks);renderHub();closeModal('addHubModal');
};
deleteHubLink=id=>{hubLinks=hubLinks.filter(l=>l.id!==id);save('hub',hubLinks);renderHub();};
renderNotes=function(){$('notes-list').innerHTML=notes.map(n=>`<div class="flex justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-sm"><label><input type="checkbox" ${n.done?'checked':''} onchange="toggleNote(${+n.id})"> ${esc(n.text)}</label>${btn(`deleteNote(${+n.id})`,'Sil','text-rose-500')}</div>`).join('');};
addNote=()=>{const text=$('new-note-input').value.trim();if(!text)return;notes.unshift({id:Date.now(),text});$('new-note-input').value='';save('notes',notes);renderNotes();};
toggleNote=id=>{const n=notes.find(x=>x.id===id);n.done=!n.done;save('notes',notes);renderNotes();};
deleteNote=id=>{notes=notes.filter(n=>n.id!==id);save('notes',notes);renderNotes();};
/* Çalışmayan örnek içerikleri kaldır */
document.querySelectorAll('h3').forEach(h=>{if(h.textContent.includes('Son Aktiviteler'))h.parentElement.remove();});
$('page-settings').innerHTML='<p class="p-6 text-sm text-slate-500">SMTP ve WhatsApp Business API bu sürümde bağlı değil.</p>';
$('comm-history-body').innerHTML='';
lucide.createIcons();load();
