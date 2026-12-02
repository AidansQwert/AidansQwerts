const root=document.documentElement,$=s=>document.querySelector(s),
reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,
sleep=ms=>new Promise(r=>setTimeout(r,ms)),
NAMES={mocha:'Catppuccin Mocha',tokyo:'Tokyo Night',rose:'Rosé Pine',gruvbox:'Gruvbox',nord:'Nord',latte:'Catppuccin Latte'},
MAIL='halo@kays.my.id',USER='AidansQwert';

/* Toast dan penemuan kecil (sekali per kunjungan) */
const found=new Set();let tt;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
function win(id,m){if(!found.has(id)){found.add(id);toast(m)}}

/* Tema: tersimpan, transisi lingkaran dari titik klik */
const btns=[...document.querySelectorAll('.themes button')];
function paintTheme(t){root.dataset.theme=t;btns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  const n=$('#tn');if(n)n.textContent=NAMES[t];try{localStorage.setItem('theme',t)}catch(e){}}
function switchTheme(t,x=innerWidth/2,y=innerHeight/2){
  root.style.setProperty('--x',x+'px');root.style.setProperty('--y',y+'px');
  document.startViewTransition&&!reduce?document.startViewTransition(()=>paintTheme(t)):paintTheme(t)}
let saved='mocha';try{saved=localStorage.getItem('theme')||saved}catch(e){}
paintTheme(NAMES[saved]?saved:'mocha');
btns.forEach(b=>b.addEventListener('click',()=>{const r=b.getBoundingClientRect();switchTheme(b.dataset.t,r.left+r.width/2,r.top+r.height/2)}));

/* Hero: huruf menebal mengikuti kursor */
const letters=[...document.querySelectorAll('#word span')];
letters.forEach((l,i)=>l.style.setProperty('--i',i));
let px=-999,py=-999,raf;
function paint(){letters.forEach(l=>{const r=l.getBoundingClientRect(),d=Math.hypot(px-(r.left+r.width/2),py-(r.top+r.height/2)),k=Math.max(0,1-d/(innerWidth*.25));
  l.style.fontVariationSettings=`"wght" ${200+600*k},"wdth" ${75+25*k}`});raf=0}
if(!reduce){addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;raf||(raf=requestAnimationFrame(paint))});
  addEventListener('pointerleave',()=>{px=py=-999;paint()})}
else letters.forEach(l=>l.style.fontVariationSettings='"wght" 700,"wdth" 100');

/* Proyek langsung dari GitHub */
const LANG={JavaScript:'#f1e05a',TypeScript:'#3178c6',Python:'#3572A5',HTML:'#e34c26',CSS:'#563d7c',PHP:'#4F5D95',Java:'#b07219',Go:'#00ADD8',Shell:'#89e051','C++':'#f34b7d'},
rtf=new Intl.RelativeTimeFormat('id',{numeric:'auto'}),ul=$('#repos'),
esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ago(d){const s=(new Date(d)-Date.now())/1000;
  for(const[u,n]of[['year',31536e3],['month',2592e3],['day',86400],['hour',3600],['minute',60]])if(Math.abs(s)>=n)return rtf.format(Math.round(s/n),u);return 'baru saja'}
let setCount;const countReady=new Promise(r=>setCount=r);
async function loadRepos(){
  ul.innerHTML='<li class="sk"></li><li class="sk"></li><li class="sk"></li>';
  try{
    const r=await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=30`);
    if(!r.ok)throw 0;
    const d=(await r.json()).filter(x=>!x.fork);
    setCount(d.length+' repositori publik');
    if(!d.length){ul.innerHTML='<li class="empty">Belum ada proyek publik. Repositori pertama akan muncul di sini.</li>';return}
    ul.innerHTML=d.slice(0,8).map((r,i)=>`<li><a class="repo${i?'':' feat'}" href="${esc(r.html_url)}"><b>${esc(r.name)}</b><small>${esc(r.description||'Belum ada deskripsi.')}</small><span class="meta">${r.language?`<span><i class="dot" style="background:${LANG[r.language]||'var(--mu)'}"></i>${esc(r.language)}</span>`:''}${r.stargazers_count?`<span>★ ${r.stargazers_count}</span>`:''}<time>${ago(r.pushed_at)}</time></span></a></li>`).join('');
  }catch(e){
    setCount('tidak diketahui');
    ul.innerHTML=`<li class="empty">Gagal memuat dari GitHub, mungkin karena batas akses. <button id="retry">Coba lagi</button> atau buka <a href="https://github.com/${USER}">GitHub</a> langsung.</li>`;
    $('#retry').onclick=loadRepos}}
ul.addEventListener('pointermove',e=>{const a=e.target.closest('.repo');if(!a)return;const r=a.getBoundingClientRect();
  a.style.setProperty('--mx',e.clientX-r.left+'px');a.style.setProperty('--my',e.clientY-r.top+'px')});
loadRepos();

/* Terminal: isinya data nyata (jumlah repo, tema aktif) */
(async()=>{
  const tty=$('#tty'),put=t=>tty.append(t);
  const steps=[['whoami',async()=>'kays, developer'],['ls proyek | wc -l',()=>countReady],['theme --now',async()=>{const s=document.createElement('span');s.id='tn';s.textContent=NAMES[root.dataset.theme];return s}]];
  for(const[cmd,out]of steps){
    const p=document.createElement('b');p.textContent='$ ';put(p);
    for(const c of cmd){put(c);await sleep(reduce?0:45)}
    put('\n');put(await out());put('\n');await sleep(reduce?0:250)}
  const p=document.createElement('b');p.textContent='$ ';put(p);
  const c=document.createElement('i');c.className='caret';put(c)})();

/* Email: salin dengan umpan balik */
async function copyMail(){
  try{await navigator.clipboard.writeText(MAIL);$('#hint').textContent='Tersalin ✓';toast('Email tersalin')}
  catch(e){$('#hint').textContent='Salin manual: '+MAIL}}
$('#mail').onclick=copyMail;

/* Palet perintah (Ctrl+K atau /) */
const dlg=$('#dlg'),q=$('#q'),list=$('#cmds');
const CMDS=[...Object.entries(NAMES).map(([k,n])=>({t:'Tema: '+n,f:()=>switchTheme(k)})),
  {t:'Lihat proyek',f:()=>location.hash='proyek'},{t:'Ke kontak',f:()=>location.hash='kontak'},
  {t:'Buka GitHub',f:()=>open('https://github.com/'+USER,'_blank','noopener')},{t:'Salin email',f:copyMail}];
let sel=0,view=CMDS;
function draw(){list.innerHTML=view.map((c,i)=>`<li role="option" data-i="${i}" aria-selected="${i===sel}">${c.t}</li>`).join('')||'<li class="none">Tidak ada perintah yang cocok.</li>'}
function openPal(){q.value='';view=CMDS;sel=0;draw();dlg.showModal();q.focus();win('pal','Penjelajah: kamu menemukan palet perintah ⌨️')}
function run(i){const c=view[i];if(!c)return;dlg.close();c.f()}
q.oninput=()=>{const s=q.value.toLowerCase();view=CMDS.filter(c=>c.t.toLowerCase().includes(s));sel=0;draw()};
q.onkeydown=e=>{if(e.key==='ArrowDown'){sel=Math.min(sel+1,view.length-1);draw();e.preventDefault()}
  else if(e.key==='ArrowUp'){sel=Math.max(sel-1,0);draw();e.preventDefault()}else if(e.key==='Enter')run(sel)};
list.onclick=e=>{const li=e.target.closest('li[data-i]');if(li)run(+li.dataset.i)};
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
$('#pal').onclick=openPal;

/* Rahasia: Konami dan klik logo 5x */
const KON='ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a';let ks=[];
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg.open?dlg.close():openPal();return}
  if(dlg.open||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
  if(e.key==='/'){e.preventDefault();openPal();return}
  ks=[...ks,e.key.length>1?e.key:e.key.toLowerCase()].slice(-10);
  if(ks.join()===KON){root.classList.add('rainbow');win('kon','Rahasia ditemukan: mode pelangi 🌈');setTimeout(()=>root.classList.remove('rainbow'),8000)}});
function burst(x,y){if(reduce)return;for(let i=0;i<24;i++){const s=document.createElement('span'),a=Math.random()*6.283,d=60+Math.random()*120;
  s.className='cf';s.style.cssText=`left:${x}px;top:${y}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px;background:var(${i%2?'--ac':'--a2'})`;
  document.body.append(s);setTimeout(()=>s.remove(),900)}}
let bc=[];$('#brand').addEventListener('click',e=>{const n=Date.now();bc=[...bc.filter(t=>n-t<2000),n];
  if(bc.length>=5){bc=[];e.preventDefault();burst(e.clientX,e.clientY);win('burst','Kamu menemukan konfeti 🎉')}});

$('#yr').textContent=new Date().getFullYear();
