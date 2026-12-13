// These links use stable HTML anchors, so filtering also works from a file on disk.
const chips=[...document.querySelectorAll('.chip')], msg=document.getElementById('traceMsg'),clr=document.getElementById('clearTrace'),results=document.getElementById('matches');
const work=[
 ['projects','market-map','U.S. Electricity Market Regions','markets gis viz research'],
 ['projects','modeling-atlas','Steady-State Modeling Atlas','planning viz research powerflow'],
 ['projects','news-outlook','Grid Interconnection News Outlook','ai interconnection research python'],
 ['projects','electric-grid','The Electric Grid','viz powerflow'],
 ['projects','queue-tracker','Interconnection Queue Tracker · in development','interconnection sql python gis'],
 ['projects','detection','Aerial substation detection','gis python ml infra'],
 ['projects','planning','Interconnection research','planning interconnection research'],
 ['projects','observability','IEEE 118-bus observability','matlab optimization research powerflow simulation'],
 ['career','landgate','LandGate · Transmission Products','powerworld powerflow planning interconnection markets sql python gis contingency infra'],
 ['career','vicor','Vicor · Power Electronics','hardware python'],
 ['career','northeastern','Northeastern · Power System Analysis','powerflow matlab contingency'],
 ['career','guardian','Guardian Life · Data Engineering','sql etl'],
 ['career','tcs','Tata Consultancy Services · Data Engineering','sql etl'],
 ['publications','papers','Distribution systems research','research optimization powerflow']
];
function trace(chip) {
 const active=chip&&chip.getAttribute('aria-pressed')!=='true';
 chips.forEach(c=>c.setAttribute('aria-pressed',String(!!active&&c===chip)));
 results.replaceChildren();clr.hidden=!active;
 if(!active){msg.textContent='Select a skill below.';return}
 const list=work.filter(entry=>entry[3].split(' ').includes(chip.dataset.skill));
 msg.textContent=chip.textContent+' · '+list.length+(list.length===1?' match':' matches');
 for(const [page,anchor,title] of list){
  const a=document.createElement('a'),small=document.createElement('small'),arrow=document.createElement('span'),detail=document.createElement('div');
  a.href=page+'.html#'+anchor;small.textContent=page;detail.textContent=title;arrow.textContent='→';a.append(small,detail,arrow);results.append(a);
 }
 if(matchMedia('(max-width:740px)').matches)msg.innerHTML+=' &nbsp; <a href="#matches">View results ↓</a>';
}
chips.forEach(c=>{c.type='button';c.setAttribute('aria-pressed','false');c.onclick=()=>trace(c)});
clr.onclick=()=>trace(null);
