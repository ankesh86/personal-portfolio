(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('yr').textContent = new Date().getFullYear();

const viewer=document.getElementById('viewer');
const openGrid=document.querySelector('.explore');
const player=document.getElementById('player');
let run=()=>{};
if(document.getElementById('loop')){
const motion=matchMedia('(prefers-reduced-motion: reduce)'),loop=document.getElementById('loop'),toggle=document.getElementById('pauseGrid');
let stopped=motion.matches,visible=true;
function displayControl(){
 const label=stopped?'Play background animation':'Pause background animation';
 toggle.setAttribute('aria-label',label);toggle.title=label;
 toggle.querySelector('path').setAttribute('d',stopped?'M5 3v14l12-7z':'M5 4h3.4v12H5zm6.6 0H15v12h-3.4z')
}
run=()=>{
 if(!stopped&&visible&&!viewer.open&&!document.hidden)loop.play().catch(err=>{if(err.name==='NotAllowedError'){stopped=true;displayControl()}});
 else loop.pause();
 displayControl();
}
loop.addEventListener('error',()=>{toggle.hidden=true;loop.style.visibility='hidden';loop.parentElement.classList.add('poster')});
toggle.addEventListener('click',()=>{stopped=!stopped;run()});
motion.addEventListener('change',()=>{stopped=motion.matches;run()});
document.addEventListener('visibilitychange',run);
if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()},{rootMargin:'60px'}).observe(loop);
run();

}
function launch(e){
 if(!viewer.showModal||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 e.preventDefault();viewer.showModal();run();
 const child=document.createElement('iframe');
 child.setAttribute('allow','autoplay; fullscreen');child.setAttribute('allowfullscreen','');child.title='The Electric Grid interactive story';
 child.src='grid/index.html?mode=story';player.replaceChildren(child);
 child.onload=()=>{try{child.contentWindow.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!child.contentDocument.fullscreenElement) viewer.close()})}catch{}};
}
document.querySelectorAll('[data-explore],.explore').forEach(a=>a.addEventListener('click',launch));
document.getElementById('dismiss').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{player.replaceChildren();run();openGrid?.focus({preventScroll:true})});
const navbar=document.querySelector('.nav'),hamburger=document.querySelector('.hamburger');
function menu(v){navbar.classList.toggle('shown',v);hamburger.setAttribute('aria-expanded',String(v))}
hamburger.onclick=()=>menu(!navbar.classList.contains('shown'));
document.addEventListener('click',e=>{if(!e.target.closest('.hamburger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
/* ---------- counters ---------- */
const counters = document.querySelectorAll('[data-count]');
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = reduce ? 1 : 1400;
  const step = now => { const k = Math.min(1, (now - t0) / dur), v = end * (1 - Math.pow(1 - k, 3));
    el.textContent = v.toLocaleString(undefined, {minimumFractionDigits: dec, maximumFractionDigits: dec}); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), {threshold: .4});
counters.forEach(c => cio.observe(c));

/* ---------- reveal on scroll ---------- */
const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), {threshold: .12, rootMargin: '0px 0px -40px 0px'});
document.querySelectorAll('.rv').forEach(el => rio.observe(el));

/* ---------- breaker closes when a feeder scrolls into view on touch devices ---------- */
if (matchMedia('(hover: none)').matches) {
  const fio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('closed', e.isIntersecting && !e.target.classList.contains('open'))), {threshold: .6});
  document.querySelectorAll('.feeder').forEach(f => fio.observe(f));
}

/* ---------- command palette ---------- */
const items = [
  ['Home', 'index.html', 'page'],['Monthly outlooks','outlooks.html','page'],
  ['Explore the grid', 'grid/index.html?mode=story', 'project'],
  ['Projects', 'projects.html', 'page'], ['Skills', 'skills.html', 'page'], ['Career', 'career.html', 'page'],
  ['Publications', 'publications.html', 'page'], ['Resume', 'resume.html', 'page'], ['Contact', 'contact.html', 'page'],
  ['U.S. Electricity Market Regions map', 'EnergyMarket/index.html', 'project'],
  ['Steady-State Modeling Atlas', 'TransmissionPlanning/index.html', 'project'],
  ['News Outlook: November 2026', 'NewsAuditOutlook/Nov2026_Grid_Interconnection_News_Outlook_AnkeshKumar.pdf', 'pdf'],
  ['News Outlook: October 2026', 'NewsAuditOutlook/Oct2026_Grid_Interconnection_News_Outlook_AnkeshKumar.pdf', 'pdf'],
  ['Resume PDF', 'Resume/Resume.pdf', 'pdf'], ['Email Ankesh', 'mailto:ak.email86@gmail.com', 'contact'],
  ['LinkedIn', 'https://www.linkedin.com/in/ankeshkumar88', 'link']
];
const pal = document.getElementById('pal'), pin = document.getElementById('palIn'), pl = document.getElementById('palList');
let sel = 0, shown = [], lastFocus;
function render() {
  const q = pin.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  shown = items.filter(i => !q || i[0].toLowerCase().includes(q) || i[2].includes(q));
  sel = Math.min(sel, Math.max(0, shown.length - 1));
  pl.innerHTML = shown.map((i, k) => `<li class="${k === sel ? 'sel' : ''}"><a href="${i[1]}"${/^(http|.*\.pdf)/.test(i[1]) ? ' target="_blank" rel="noopener"' : ''}>${i[0]}<span>${i[2]}</span></a></li>`).join('') || '<li style="padding:12px;color:var(--dim)">No matches</li>';
}
function openPal() { lastFocus = document.activeElement; pal.classList.add('on'); pin.value = ''; sel = 0; render(); pin.focus(); }
function closePal() { pal.classList.remove('on'); lastFocus && lastFocus.focus({preventScroll:true}); }
document.getElementById('palBtn').addEventListener('click', openPal);
document.getElementById('palLink').addEventListener('click', e => { e.preventDefault(); openPal(); });
pal.addEventListener('click', e => { if (e.target === pal) closePal(); if(e.target.closest('a')?.getAttribute('href')==='grid/index.html?mode=story'){closePal();launch(e)}else if(e.target.closest('a'))setTimeout(closePal,0); });
pin.addEventListener('input', () => { sel = 0; render(); });
addEventListener('keydown', e => {
  if(viewer.open)return;
  if(pal.classList.contains('on')&&e.key==='Tab'){
   const all=[pin,...pl.querySelectorAll('a')];e.preventDefault();all[(all.indexOf(document.activeElement)+(e.shiftKey?-1:1)+all.length)%all.length].focus();return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('on') ? closePal() : openPal(); return; }
  if (!pal.classList.contains('on')) return;
  if (e.key === 'Escape') closePal();else if(document.activeElement!==pin)return;
  else if (shown.length && e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % shown.length; render();pl.querySelector('.sel')?.scrollIntoView({block:'nearest'}); }
  else if (shown.length && e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; render();pl.querySelector('.sel')?.scrollIntoView({block:'nearest'}); }
  else if (e.key === 'Enter') { const a = pl.querySelectorAll('a')[sel]; if (a) {e.preventDefault();a.click();} }
});
})();
