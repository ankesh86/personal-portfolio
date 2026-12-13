const DETAILS={"overview":{"title":"How to read this map","color":"#12212e","body":"<p>Seven ISO/RTOs in saturated colors; the three bilateral (non-RTO) regions — Northwest, Southwest, Southeast — in muted tones. Southern Canada is context: those operators are key import/export partners for U.S. markets.</p><p><b>Click any region</b> for its footprint, net position, ties and recent changes. <b>Hover an arrow</b> for MW and dates. Use the <b>2024 baseline ⇄ December 2026</b> switch to see what changed in 2026.</p><p class=\"muted\">Arrows are schematic — they show who trades with whom, not tie locations. Boundaries are simplified, not service territories.</p>"},"CAISO":{"title":"CAISO — California ISO","color":"#1f9d55","body":"<p><b>Footprint:</b> most of California (~80% of load) and part of Nevada. Northern California, Sacramento (SMUD), Los Angeles (LADWP) and Imperial are outside.</p><p><b>Net position:</b> importer — up to about one-third of energy imported, principally from the Southwest and Pacific Northwest incl. B.C..</p><p><b>2026 developments:</b> EDAM (day-ahead) live May 1, 2026 with PacifiCorp; Portland General Electric joined Oct 1, 2026. WEIM (real-time) reached 24 balancing authorities / 12 states in May 2026. SunZia (3 GW, June 2026) now delivers New Mexico wind into Arizona, much of it on to California.</p><p><b>All-time peak:</b> 52.1 GW (Sep 2022).</p>"},"ERCOT":{"title":"ERCOT — Texas","color":"#d62828","body":"<p><b>Footprint:</b> most of Texas (~90% of load). Far-west Texas is Southwest/WECC, the Panhandle and northeast are SPP, east Texas is MISO. Not FERC-jurisdictional; its own interconnection, energy-only market.</p><p><b>Ties:</b> only asynchronous ties — North/Oklaunion 220 MW and East/Monticello 600 MW to SPP; Laredo VFT 100 MW and Railroad/McAllen 300 MW to Mexico. Total <b>1,220 MW</b> (Eagle Pass 36 MW retired).</p><p><b>Proposed:</b> Southern Spirit 3,000 MW HVDC to Mississippi — ERCOT restudy Nov 2026 assumes summer 2031.</p><p><b>All-time peak:</b> 91.1 GW (Jul 22, 2026).</p>"},"SPP":{"title":"SPP — Southwest Power Pool","color":"#7b2cbf","body":"<p><b>Footprint:</b> Great Plains from the Dakotas to the Texas Panhandle — and, since <b>April 1, 2026</b>, member areas in the West (hatched): parts of AZ, CO, MT, NE, NM, UT, WY. All or part of <b>17 states</b>; first RTO in both interconnections. WEIS was discontinued the same day.</p><p><b>East⇄West:</b> only three DC ties, 510 MW nominal — Miles City 200, Stegall 110, Sidney 200. Separately, the Blackwater (NM) tie to non-SPP utilities is on emergency outage until June 2027 (SPP DC Tie Viewer).</p><p><b>Net position:</b> both importer and exporter at times. Markets+ (day-ahead, no RTO membership) targets Oct 1, 2027.</p><p><b>All-time peak:</b> 58.0 GW (Jul 27, 2026, EIA hourly).</p>"},"MISO":{"title":"MISO — Midcontinent ISO","color":"#0096c7","body":"<p><b>Footprint:</b> parts of 15 states, Michigan/Indiana to Montana, Canadian border to Louisiana/Mississippi, plus Manitoba Hydro as a member (it operates its own grid; MISO coordinates reliability).</p><p><b>Net position:</b> net importer overall; interchange with PJM, SPP, Southern Company, TVA, Manitoba and Ontario flows either way with load and prices.</p><p><b>All-time peak:</b> 127.1 GW (Jul 2011, market footprint).</p>"},"PJM":{"title":"PJM Interconnection","color":"#3f37c9","body":"<p><b>Footprint:</b> all or part of 13 states + DC — including NE Illinois (ComEd), SW Michigan, east-central Kentucky (EKPC), NE North Carolina and a sliver of NE Tennessee.</p><p><b>Net position:</b> primarily a net exporter; occasionally a net importer under system stress. Interconnections with MISO and NYISO, plus Southeast seam.</p><p><b>Peak — read carefully:</b> metered all-time record is still <b>165.6 GW (Aug 2006)</b>. July 2, 2026 reached 162.6 GW hourly / 162.7 GW instantaneous <i>with</i> ~6 GW of demand response deployed; PJM's unrestricted estimate was 168.2 GW.</p>"},"NYISO":{"title":"NYISO — New York ISO","color":"#ef476f","body":"<p><b>Footprint:</b> the entire state of New York.</p><p><b>Ties:</b> ISO-NE, PJM, Ontario (IESO) and Québec. Since <b>May 13, 2026</b>, CHPE adds a 1,250 MW HVDC path from Québec directly into New York City.</p><p><b>All-time peak:</b> 34.0 GW (Jul 2013).</p>"},"ISO-NE":{"title":"ISO-NE — ISO New England","color":"#06b48a","body":"<p><b>Footprint:</b> six New England states (northern Maine is largely outside the ISO market — simplified here).</p><p><b>Net position:</b> importer, ~15% of annual energy, from Québec and New Brunswick plus NYISO. Since <b>Jan 16, 2026</b>, NECEC adds 1,200 MW HVDC from Québec into Lewiston, Maine.</p><p><b>All-time peak:</b> 28.1 GW (Aug 2006).</p>"},"Northwest":{"title":"Northwest — bilateral (non-RTO)","color":"#7d9b6a","body":"<p><b>Definition (FERC):</b> NWPP + Rocky Mountain Power Area + Nevada within WECC — WA, OR, ID, MT, WY, UT, CO, northern/central NV and a small part of northern California, plus B.C. and Alberta on the Canadian side.</p><p><b>Trade:</b> hydro exporter in late spring/early summer, especially to California; imports from Canada when prices favor it. Mid-Columbia is the main trading hub.</p><p><b>2026 developments:</b> the region is splitting three ways — SPP RTO West member areas (hatched, Apr 2026), CAISO EDAM/WEIM participants, and Markets+ commitments (incl. BPA) for Oct 2027 launch.</p>"},"Southwest":{"title":"Southwest — bilateral (non-RTO)","color":"#c9a13b","body":"<p><b>Definition (FERC):</b> Arizona, New Mexico and southern Nevada (AZ/NM/SNV within WECC), plus far-west Texas (El Paso). Eastern New Mexico is SPP; NW New Mexico and Page, AZ joined SPP RTO West in 2026 (hatched).</p><p><b>Trade:</b> major exporter to CAISO. SunZia (3 GW HVDC, June 2026) now moves New Mexico wind west into Arizona/California.</p><p><b>Next:</b> APS, SRP and Tucson Electric plan to join Markets+ at its Oct 2027 launch; PNM plans EDAM in 2027.</p>"},"Southeast":{"title":"Southeast — bilateral (non-RTO)","color":"#d97f36","body":"<p><b>Definition (FERC):</b> all or parts of FL, GA, AL, MS, NC, SC, MO and TN within SERC — TVA, Southern Company, Duke and neighbors, trading bilaterally (plus the SEEM platform).</p><p><b>Trade:</b> seams with MISO (west), PJM (north) and SPP/TVA. Southern Spirit would add a 3 GW DC path from ERCOT into Mississippi (proposed, ~2031/32).</p>"}};
const COLORS={"CAISO":"#1f9d55","ERCOT":"#d62828","SPP":"#7b2cbf","MISO":"#0096c7","PJM":"#3f37c9","NYISO":"#ef476f","ISO-NE":"#06b48a","Northwest":"#a9c29a","Southwest":"#ecc86b","Southeast":"#f2a65a"};
const NAMES={"CAISO":"CAISO","ERCOT":"ERCOT","SPP":"SPP","MISO":"MISO","PJM":"PJM","NYISO":"NYISO","ISO-NE":"ISO-NE","Northwest":"Northwest","Southwest":"Southwest","Southeast":"Southeast"};
const tip=document.getElementById('tip');
const shapes=[...document.querySelectorAll('.region-shape,.sppw-shape')];
let selected=null;
function highlight(r){shapes.forEach(s=>s.style.opacity=(!r||s.dataset.region===r)?'1':'0.25');}
function showDetail(key){
  const d=DETAILS[key]||DETAILS.overview;
  document.getElementById('d-title').textContent=d.title;
  document.getElementById('d-body').innerHTML=d.body;
  document.getElementById('detail').style.borderTopColor=key==="overview"?"var(--mint)":d.color;
  selected=key==='overview'?null:key; highlight(selected);
  document.querySelectorAll('[data-r]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.r===selected));
}
showDetail('overview');
shapes.forEach(s=>{
  s.addEventListener('click',()=>showDetail(selected===s.dataset.region?'overview':s.dataset.region));
  s.addEventListener('mouseenter',()=>{if(!selected)highlight(s.dataset.region);});
  s.addEventListener('mouseleave',()=>{if(!selected)highlight(null);});
});
document.querySelectorAll('.flow').forEach(f=>{
  f.addEventListener('mousemove',e=>{tip.textContent=f.dataset.tip;tip.style.left=Math.max(8,Math.min(e.clientX+14,innerWidth-tip.offsetWidth-10))+'px';tip.style.top=Math.min(e.clientY+14,innerHeight-tip.offsetHeight-10)+'px';tip.style.opacity='1';});
  f.addEventListener('mouseleave',()=>tip.style.opacity='0');
});
// legend
const order=['CAISO','ERCOT','SPP','MISO','PJM','NYISO','ISO-NE','Northwest','Southwest','Southeast'];
const lg=document.getElementById('legend');
lg.innerHTML='<span class="grp">ISO / RTO</span>'+order.slice(0,7).map(k=>'<span data-r="'+k+'"><i class="sw" style="background:'+COLORS[k]+'"></i>'+NAMES[k]+'</span>').join('')
 +'<span class="grp">BILATERAL</span>'+order.slice(7).map(k=>'<span data-r="'+k+'"><i class="sw" style="background:'+COLORS[k]+'"></i>'+NAMES[k]+'</span>').join('')
 +'<span><i class="sw hatch"></i>SPP RTO West areas (2026)</span><span><i class="sw" style="background:#e6ebef;border:1px solid #b9c4cd"></i>Canada (context)</span>';
lg.querySelectorAll('[data-r]').forEach(el=>el.addEventListener('click',()=>showDetail(selected===el.dataset.r?'overview':el.dataset.r)));
lg.querySelectorAll('[data-r]').forEach(el=>{el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-pressed','false');el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')showDetail('overview')});
// primer / 2026 toggle
const bp=document.getElementById('btn-primer'),b2=document.getElementById('btn-2026');
function setMode(primer){
  document.body.classList.toggle('primer',primer);
  bp.setAttribute('aria-pressed',primer);b2.setAttribute('aria-pressed',!primer);bp.classList.toggle('on',primer);b2.classList.toggle('on',!primer);
  document.getElementById('asof').textContent=primer?'2024 baseline (FERC Energy Primer)':'as of December 2026';
}
setMode(false);bp.onclick=()=>setMode(true);b2.onclick=()=>setMode(false);
// layer chips
document.querySelectorAll('[data-layer]').forEach(c=>c.onclick=()=>{
  c.classList.toggle('on');c.setAttribute('aria-pressed',c.classList.contains('on'));
  document.body.classList.toggle('no'+c.dataset.layer,!c.classList.contains('on'));
});
// downloads
function svgText(){const clone=document.getElementById('map').cloneNode(true);
  for(const [mode,selector] of Object.entries({primer:'.only-2026',noflows:'#flows',noproposed:'.proposed',nobadges:'.badge',nocanada:'.canada-labels'})){
   if(document.body.classList.contains(mode))clone.querySelectorAll(selector).forEach(n=>n.remove());
  }
  return new XMLSerializer().serializeToString(clone);}
let downloadURL;
const note=document.getElementById('exportNote');
function saveMap(blob,ext){
 if(!blob){note.textContent='The map could not be encoded. Try SVG instead.';return}
 if(downloadURL)URL.revokeObjectURL(downloadURL);
 const a=document.createElement('a');
 const year=document.body.classList.contains('primer')?2024:2026;
 downloadURL=URL.createObjectURL(blob);
 a.href=downloadURL;a.download='iso-rto-import-export-map-'+year+'.'+ext;
 a.textContent='Save '+ext.toUpperCase()+' again';
 note.replaceChildren('Map ready. ',a);a.click();
}
const svgBlob=()=>new Blob([svgText()],{type:'image/svg+xml;charset=utf-8'});
document.getElementById('dl-svg').onclick=()=>saveMap(svgBlob(),'svg');
document.getElementById('dl-png').onclick=()=>{
 const img=new Image(),svgURL=URL.createObjectURL(svgBlob());
 note.textContent='Preparing PNG…';
 img.onerror=()=>{note.textContent='PNG conversion failed. Try downloading the SVG.';URL.revokeObjectURL(svgURL)};
 img.onload=()=>{
  const c=document.createElement('canvas');c.width=3000;c.height=2080;
  const x=c.getContext('2d');x.fillStyle='#dcebf3';x.fillRect(0,0,c.width,c.height);
  x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(svgURL);
  try{c.toBlob(b=>saveMap(b,'png'),'image/png')}catch{note.textContent='PNG export is unavailable in this browser. Try the SVG.'}
 };
 img.src=svgURL;
};
