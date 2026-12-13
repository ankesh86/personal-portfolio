const by=id=>document.getElementById(id), el=by('theater'),world=by('world'),hud=by('annotations'),ctx=hud.getContext('2d'),movie=by('movie');
if(window.self!==window.top){by('identity').removeAttribute('href');by('identity').removeAttribute('title')}
const params=new URLSearchParams(location.search),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let ambient=params.get('mode')==='ambient',playing=!reduce.matches,seconds=reduce.matches?87:0,rate=1;
let w=0,h=0,quality=1,gpu,manual=null,drag=null,dirty=true,last=0,lastChapter=-1,avg=17,checks=0,lastAdjust=0,timer=0;
const duration=settings.duration,modeName=()=>ambient?'ambient':'story',clock=t=>String(floor(t/60)).padStart(2,'0')+':'+String(floor(t%60)).padStart(2,'0');
const fallback={story:'story.mp4',ambient:'ambient.mp4'};
function resetView(){manual=null;by('reset').hidden=true;dirty=true}
function markTime(){
 let t=seconds*90/duration,idx=chapterAt(t);
 if(idx!==lastChapter){
  lastChapter=idx;
  by('compact').querySelector('small').textContent='CHAPTER '+String(idx+1).padStart(2,'0')+'  /  09';
  by('compact').querySelector('h2').textContent=chapters[idx][2];
  by('accessible').textContent=ambient?'Ambient playback':chapters[idx][2];
  Array.from(by('chapters').querySelectorAll('button')).forEach((el,i)=>el.setAttribute('aria-current',i===idx));
 }
 if(!gpu&&w/h<.81){
  let m=model(t,false);
  by('compact').querySelector('p').textContent=[
   'An interconnected North American power system.',
   'Synchronous generation   ·   18 kV to 345 kV',
   'Wind, solar and battery storage   ·   34.5 kV collectors',
   'Cyan pulses trace net MW transfer across parallel paths.',
   'Bus voltage '+m.v.toFixed(2)+' pu   ·   '+round(m.mvar)+' MVAr (illustrative)',
   '13.8 kV feeders supply 120/240 V residential service.',
   round(m.campus)+' MW campus   ·   South circuit at '+round(m.f.South/2.75)+'%',
   (m.cut?'Central I open':'Central I online')+'   ·   South circuit at '+round(m.f.South/2.75)+'%',
   'PV '+round(m.gen.PV)+' MW   ·   Battery '+round(m.gen.BESS)+' MW'
  ][idx]
 }
 by('now').textContent=clock(seconds);by('seek').value=seconds;by('filled').style.width=100*seconds/duration+'%';
 by('seek').setAttribute('aria-valuetext',clock(seconds)+' '+chapters[idx][1])
}
function resize(){
 w=el.clientWidth;h=el.clientHeight;
 let pixel=min(2,window.devicePixelRatio||1,3840/max(w,1),2560/max(h,1));
 let ratio=pixel*quality;
 world.width=round(w*ratio);world.height=round(h*ratio);
 hud.width=round(w*pixel);hud.height=round(h*pixel);ctx.setTransform(pixel,0,0,pixel,0,0);dirty=true
}
function setPlaying(value){
 playing=value;let label=playing?'Pause':'Play';
 by('play').setAttribute('aria-label',label);by('play').title=label+' (Space)';
 by('play').querySelector('path').setAttribute('d',playing?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 3v18l15-9z');
 last=0;dirty=true;
 if(!gpu&&!movie.hidden){if(playing)movie.play().catch(()=>{});else movie.pause()}
}
function seek(sec){seconds=min(duration-.0001,max(0,sec));if(!gpu)movie.currentTime=seconds*90/duration;dirty=true;markTime();if(!by('notes').hidden)readModel()}
function modal(id,open){
 if(open&&by('notes').hidden&&by('chapters').hidden){el.dataset.resume=playing?'1':'0';setPlaying(false)}
 for(let k of ['notes','chapters']){
  let show=k===id&&open;by(k).hidden=!show;by(k==='notes'?'info':'nav').setAttribute('aria-expanded',show)
 }
 if(open&&id==='notes')readModel();
 if(!open&&el.dataset.resume){let resume=el.dataset.resume==='1';delete el.dataset.resume;setPlaying(resume)}
}
function readModel(){
 const t=seconds*90/duration,m=model(t),p=m.gen,flow=m.f,ratio=round(abs(flow.South)/275*100),charge=max(0,-p.BESS),sources=p.Nuclear+p.Gas+p.Hydro+p.PV+p.Wind+p.LV;
 const snapshot=by('snapshot');snapshot.replaceChildren();
 by('events').textContent='Central II closes at '+(71.9*duration/90).toFixed(1)+' s. Central I opens at '+(77.5*duration/90).toFixed(1)+' s and returns at '+(84.3*duration/90).toFixed(1)+' s.';
 by('equipment').textContent=[
  'The opening view shows the finished grid at night. The infrastructure then recedes to reveal the terrain.',
  'The exposed shaft drives a synchronous generator. Its step-up transformer connects the 18 kV terminals to the 345 kV switchyard.',
  'Grid-following wind and solar converters share a 34.5 kV collector. A bidirectional grid-forming converter ties the battery to a separate collector. The 220 MVA converter limits simultaneous MW and MVAr output.',
  'The central yard uses three breakers for every two circuit connections between the main buses. The miniature also shows disconnects, instrument transformers, surge arresters and line gantries.',
  'The capacitor bank, condenser, STATCOM and SVC inject reactive power in the low-voltage case. The shunt reactor absorbs MVAr during light load. The tap changer adjusts transformer ratio.',
  'The urban and industrial buses serve aggregated feeders. The homes use a split-phase 120/240 V equivalent. A negative net demand on that service is exported rooftop generation.',
  'Two 230 kV sources feed a common customer bus. Two 360 MVA transformers supply 34.5 kV switchgear, UPS units, battery backup, racks and cooling. Standby generators remain off. The load uses a fixed 0.97 lagging power factor.',
  'Operators monitor telemetry and estimated flows, compare demand forecasts and coordinate dispatch. The outage changes the network equations. Battery discharge then reduces the generation needed west of the constraint.',
  'As sunlight fades, PV output approaches zero. Storage discharges and gas generation increases. The post-event network has both central circuits available.'
 ][chapterAt(t)];
 let row=(label,value)=>{
  let e=document.createElement('div'),q=document.createElement('span');q.textContent=value;e.append(label,q);snapshot.append(e)
 };
 const plant=round(sources),load=round(m.total);
 if(t>=37.2||t<2.92){
  row('Generation dispatched',plant+' MW');
  row(charge?'Battery charging':'Battery discharge',abs(round(p.BESS))+' MW');
  row('Customer demand',load+' MW');
  row('South circuit',abs(flow.South).toFixed(1)+' MW  /  '+ratio+'%');
  row('Central I',m.cut?'Open':abs(round(flow.Central))+' MW');
  row('Central II',!m.reinf?'Offline':abs(round(flow['Central II']))+' MW');
  row('Campus demand',round(m.campus)+' MW');
  row('BESS inverter support',round(m.qibr)+' MVAr');
  row('Central bus voltage',m.v.toFixed(3)+' pu');
  row('Nominal frequency','60 Hz');
 }else{
  row('Nuclear and gas terminals','18 kV');row('Renewable collector','34.5 kV');row('Battery power / energy','200 MW / 800 MWh');row('Converter rating','220 MVA')
 }
 by('cameraNote').hidden=!gpu
}
function wake(){
 el.classList.remove('idle');clearTimeout(timer);
 if(ambient)timer=setTimeout(()=>{if(ambient)el.classList.add('idle')},2450)
}
function mode(next,initial=false){
 ambient=next;modal('',false);resetView();
 if(!initial){lastChapter=-1;seconds=reduce.matches?87:0;last=0;setPlaying(!reduce.matches);rate=1;by('speed').textContent='1×';
  try{let url=new URL(location.href);url.searchParams.set('mode',modeName());history.replaceState(null,'',url)}catch{}
 }
 el.classList.toggle('ambient',ambient);el.classList.toggle('idle',ambient);
 by('story').setAttribute('aria-pressed',!ambient);by('ambient').setAttribute('aria-pressed',ambient);
 if(!gpu){
  el.classList.add('videoMode');world.hidden=true;hud.hidden=true;movie.hidden=false;
  by('status').hidden=true;movie.src=fallback[modeName()];movie.currentTime=seconds*90/duration;movie.playbackRate=rate*90/duration;
 }
 if(ambient){lastChapter=-1;by('accessible').textContent='Ambient playback';clearTimeout(timer);document.activeElement?.blur()}
 setPlaying(playing);markTime();dirty=true
}
function full(){
 if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
 if(el.requestFullscreen)el.requestFullscreen().catch(()=>el.classList.toggle('expanded'));
 else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();
 else if(!gpu&&movie.webkitEnterFullscreen)movie.webkitEnterFullscreen();
 else el.classList.toggle('expanded')
}
function draw(now){
 if(!document.hidden&&(playing||dirty)){
  if(playing&&last){
   let dt=now-last;
   if(gpu){
    seconds=(seconds+min(.45,dt*.001)*rate)%duration;
    if(dt>2&&dt<400){
     avg=avg*.94+.06*dt;checks++;
     if(checks>35&&now-lastAdjust>1800){
      let next=avg>26&&quality>.56?max(.55,quality-.15):avg<18&&quality<.999?min(1,quality+.08):quality;
      if(next!==quality){quality=next;resize();lastAdjust=now;avg=18;checks=0}
     }
    }
   }else seconds=movie.currentTime*duration/90
  }
  if(gpu){
   let f=frame(seconds*90/duration,ambient,w,h,manual);
   gpu(f);paint(ctx,f.ops,w,h,ambient);
   let top=rgb(0x214964),low=rgb(0x0c243d);
   el.style.background='radial-gradient(ellipse at 50% 41%,rgb('+top.map((x,i)=>round(mix(x,low[i],f.night))).join(',')+'),#050d19 75%)'
  }
  if(!ambient)markTime();dirty=false
 }
 last=now;requestAnimationFrame(draw)
}
function attach(){
 by('total').textContent=clock(duration);by('seek').max=duration;
 for(let [s,label] of chapters){
  let b=document.createElement('button'),time=document.createElement('span');
  time.textContent=clock(s*duration/90);b.append(time,label);by('chapters').appendChild(b);
  b.onclick=()=>{modal('',false);resetView();seek((s+.01)*duration/90);setPlaying(true)};
  if(s>0){let m=document.createElement('i');m.className='mark';m.style.left=s/90*100+'%';by('track').append(m)}
 }
 for(let [k,label] of Object.entries({power:'Net active power',vars:'Reactive support',green:'Renewables',storage:'Storage',demand:'Customers',alert:'Above 90%',over:'Above limit',off:'Circuit open'})){
  let a=document.createElement('div'),i=document.createElement('i');i.style.background=css(palette[k]);a.append(i,label);document.querySelector('.legend').append(a)
 }
 by('nav').onclick=()=>modal('chapters',by('chapters').hidden);by('info').onclick=()=>modal('notes',by('notes').hidden);
 document.querySelector('.close').onclick=()=>modal('',false);
 by('play').onclick=()=>setPlaying(!playing);
 by('restart').onclick=()=>{resetView();seek(0);setPlaying(true)};
 by('story').onclick=()=>{if(ambient)mode(false)};by('ambient').onclick=()=>{if(!ambient)mode(true)};
 by('reset').onclick=resetView;
 by('speed').onclick=()=>{
  rate=({1:1.25,1.25:1.5,1.5:2,2:.5,.5:.75,.75:1})[rate];
  by('speed').textContent=rate+'×';if(!gpu)movie.playbackRate=rate*90/duration
 };
 by('full').onclick=full;
 document.addEventListener('fullscreenchange',()=>{
  let on=!!document.fullscreenElement;by('full').setAttribute('aria-label',on?'Exit full screen':'Full screen');
  by('full').querySelector('path').setAttribute('d',on?'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');resize()
 });
 by('seek').oninput=e=>seek(+e.target.value);
 let was=false;by('seek').onpointerdown=e=>{was=playing;setPlaying(false);e.target.setPointerCapture(e.pointerId)};
 by('seek').onpointerup=by('seek').onpointercancel=()=>{if(was)setPlaying(true)};
 by('seek').onpointermove=e=>{
  let r=e.target.getBoundingClientRect(),x=e.clientX-r.left,sec=duration*sat(x/r.width),tip=by('hoverTime');
  tip.textContent=clock(sec)+'  ·  '+chapters[chapterAt(sec*90/duration)][1];tip.hidden=false;
  tip.style.left=min(r.width-tip.offsetWidth,max(0,x-tip.offsetWidth/2))+'px'
 };
 by('seek').onpointerleave=()=>by('hoverTime').hidden=true;
 addEventListener('pointermove',()=>{if(ambient)wake()},{passive:true});
 addEventListener('pointerdown',e=>{if(ambient)wake();if(!e.target.closest('.pop,#info,#nav'))modal('',false)});
 world.onpointerdown=e=>{
  if(ambient)return;
  drag={x:e.clientX,y:e.clientY,yaw:manual?.yaw||0,pitch:manual?.pitch||0};world.setPointerCapture(e.pointerId)
 };
 world.onpointermove=e=>{
  if(!drag||ambient)return;
  let x=e.clientX-drag.x,y=e.clientY-drag.y;if(hypot(x,y)<3)return;
  manual={zoom:manual?.zoom||1,yaw:drag.yaw-x*.006,pitch:drag.pitch+y*.005};by('reset').hidden=false;dirty=true
 };
 world.onpointerup=world.onpointercancel=()=>drag=null;
 world.onwheel=e=>{if(ambient)return;e.preventDefault();manual=manual||{zoom:1,yaw:0,pitch:0};manual.zoom=max(.23,min(2.6,manual.zoom*exp(e.deltaY*.001)));by('reset').hidden=false;dirty=true};
 world.ondblclick=resetView;
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Escape'){modal('',false);resetView();return}
  if(e.code==='Tab'&&ambient)wake();
  if(e.code==='KeyA')mode(!ambient);if(e.code==='KeyF')full();
  if(!by('chapters').hidden||!by('notes').hidden)return;
  if(e.code==='Space'){if(e.target.closest('button')&&e.target.id!=='play')return;e.preventDefault();setPlaying(!playing)}
  if(e.code==='Home'){e.preventDefault();seek(0);resetView()}
  if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();seek(seconds+(e.code==='ArrowRight'?1:-1)*(e.shiftKey?1:5))}
 });
 addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{last=0;if(!gpu){if(document.hidden)movie.pause();else if(playing)movie.play().catch(()=>{})}});
 reduce.addEventListener('change',()=>setPlaying(!reduce.matches));
 movie.onloadeddata=()=>{by('status').hidden=true};movie.onerror=()=>{by('status').hidden=false;by('status').textContent='Video playback is unavailable. Open this page in a WebGL 2 browser.'};
 world.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;mode(ambient,true)});
}
function start(){
 buildWorld();
 try{gpu=renderer(world)}catch(error){console.error(error)}
 resize();attach();mode(ambient,true);by('status').hidden=true;
 document.fonts.ready.then(()=>dirty=true);requestAnimationFrame(draw)
}
start();
