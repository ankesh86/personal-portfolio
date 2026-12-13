// Editable presentation settings. The internal clock uses authored 90-second cues.
const settings={duration:90,orbit:.077,colors:{power:0x57f8e2,vars:0xb494ff,green:0x54efb0,storage:0x56e3dc,demand:0xffc77e,alert:0xff983e,over:0xff5448,off:0x8694a2}};
const palette=settings.colors;
const chapters=[
 [0,'The foundation','How the Electric Grid Works'],
 [6,'Conventional generation','Conventional generation'],
 [16,'Inverter-based resources','Inverter-based resources'],
 [27,'Transmission network','The transmission network'],
 [41,'Voltage support','Voltage and reactive power'],
 [52,'Distribution','From substations to customers'],
 [63,'Large loads','Connecting a data center'],
 [74,'Grid operations','Grid operations and reliability'],
 [84,'The operating grid','Generation. Transmission. Distribution. Demand.']
];
const chapterAt=t=>chapters.reduce((k,c,i)=>c[0]<=t?i:k,0);
const shots=[ // sec, target X Y Z, world width, azimuth, elevation
 [0,0,3.7,1,150,.285,.535],[3,0,3.5,1,141,.285,.55],[5,-14,0,-5,105,.29,.63],
 [8,-35,1,-11,54,.36,.52],[10,-34,1,-11,49,.36,.53],[12.3,-41.4,1,-9,19,.18,.45],[14.6,-40.3,1,-9,18,-.18,.42],
 [17.7,-36,1,14,49,-.31,.61],[20.9,-34,1,13,46,-.13,.51],[22,-31,1,13,48,-.02,.54],
 [24.45,-9,.8,16,34,.32,.65],[26,-6,1,16,33,.34,.64],
 [29,-18,0,-3,87,.42,.58],[34,-1,.6,-4,92,.29,.63],[37,5,.8,1,79,.17,.58],[39,4,1,1,74,.13,.54],
 [41.55,1,1,2,25,.31,.58],[44,1,1,2,23,.4,.612],[47,1,.9,3,21,.26,.617],[50,1.3,.76,3.5,22,-.21,.51],
 [52,10,1,5,46,-.36,.59],[55,23,1,5,65,-.29,.7],[57,23,2,10,60,-.28,.68],[60,17,.7,25,29,.3,.51],[61.8,18,.6,26,28,.37,.47],
 [64.46,35,1,11,37,.48,.57],[66,36,1,12,30,.44,.47],[68.8,21,1,9,59,.19,.56],[72.6,18,1,8,64,.07,.63],
 [75,10,1,-8,24,-.29,.5],[75.9,10,1,-8,25,-.32,.51],[78.3,9,.6,4,62,-.37,.54],[81.5,7,1,6,67,-.23,.59],[83.2,6,1,5,81,.02,.56],
 [86.6,0,3.5,1,147,.28,.55],[90,0,3.7,1,150,.285,.535]
];
function camera(t,ambient,aspect,manual){
 let v;
 if(ambient){let p=t*tau/90;v=[0,3.3,1,137+3*cos(p),.253+settings.orbit*sin(p),.518+.025*cos(p)]}
 else{
  let i=min(shots.length-2,shots.findLastIndex(a=>a[0]<=t)),a=shots[i],b=shots[i+1],u=sat((t-a[0])/(b[0]-a[0]));
  v=a.slice(1).map((s,j)=>mix(s,b[j+1],mix(smooth(u),u,.17)))
 }
 if(manual){v[3]*=manual.zoom;v[4]+=manual.yaw;v[5]=min(1.28,max(.23,v[5]+manual.pitch))}
 v[3]*=max(.92,aspect/1.87);if(aspect<1.2)v[3]*=max(.81,.65+.28*aspect);
 return v
}
function project(v,w,h){
 const [x,y,z,width,a,b]=v,k=w/width,s=sin(a),c=cos(a),p=sin(b),q=cos(b);
 return (X,Y,Z)=>{let u=X-x,r=Z-z;return [w*.5+k*(c*u-s*r),h*.477+k*(p*(s*u+c*r)-q*(Y-y))]}
}
function occMap(){
 // Soft, directionally offset occlusion in the ground plane. Separate layers for staged construction.
 const size=1536,buf=new Uint8Array(size*size*4);
 function stamp(x,z,w,d,s,c,blur){
  let X=(x+64)*12,Z=(z+64)*12,a=w*6,b=d*6,bw=blur*12;
  for(let j=max(0,floor(Z-b-bw));j<min(size,Z+b+bw);j++)for(let i=max(0,floor(X-a-bw));i<min(size,X+a+bw);i++){
   let f=max(0,abs(i-X)-a),g=max(0,abs(j-Z)-b),l=4*(i+size*j)+c;
   buf[l]=max(buf[l],round(255*s*sat(1-(f*f+g*g)/(bw*bw))))
  }
 }
 for(let [x,z,w,d,h,s,t] of shadows){
  let c=t<0?0:t<27?1:t<52?2:3;
  stamp(x,z,w,d,s,c,.19+min(1,h*.24));
  let n=1+floor(h*2);for(let j=0;j<=n;j++)stamp(x+h*.55*j/n,z+h*.37*j/n,w*.87,d*.85,s*(.98-.37*j/n),c,.11+h*.08*j/n)
 }
 return buf
}
function frame(t,ambient,w=1920,h=1080,manual){
 let m=model(t,ambient),v=camera(t,ambient,w/h,manual),P=project(v,w,h),k=w/v[3],scaleUI=min(w/1600,h/900),sec=m.t,ops=[],night=m.night;
 let sc=ambient?99:sec,begin=m.loop;
 let line=(x,y,u,v,r,c,o=1)=>ops.push([1,x,y,u,v,r,c,o]),dot=(x,y,r,c,o=1)=>ops.push([2,x,y,r,c,o]),glow=(x,y,r,c,o=1)=>ops.push([3,x,y,r,c,o]),rect=(x,y,a,b,c,o=1)=>ops.push([4,x,y,a,b,c,o]),text=(x,y,txt,size,c,o=1,font=0,space=0)=>ops.push([5,x,y,txt,size,c,o,font,space]);
 let C=palette,alpha=(start,span=.5)=>max(begin,ease(start,start+span,sc));
 let angles=rotors.map(([x,y,z,a,q],i)=>a+tau*(q?120:16+i%3)*t/90);
 let weights=[1,alpha(7,13),alpha(28,10),alpha(54,11)];
 // Atmospheric sprites, anchored to physical sources.
 for(let [X,Y,Z,r,start] of spouts){
  let vis=alpha(start);if(vis<.01)continue;
  for(let j=0;j<32;j++){
   let q=(j/32+t*18/90)%1,dx=r*(q*q*4+sin(j*7.15)*(.56+.49*q));
   let [x,y]=P(X+dx,(begin>0?Y*begin:Y)+r*q*6.65,Z+cos(j*8.3)*r*.44);
   glow(x,y,k*r*(1.21+q*1.7),0xe4f4ff,vis*(1-q)*.23*(1-.54*night))
  }
 }
 for(let j=0;j<11;j++){
  let a=(j/11+t/90)%1;let [x,y]=P(-87+a*174,13+2*sin(j),-20-11*cos(j*4));
  let op=.059*ease(0,.19,a)*ease(1,.81,a);
  for(let i=-2;i<=2;i++)glow(x+k*i*3,y+.69*k*sin(i+j),k*(5+cos(j+i)),0xd3e7fd,op)
 }
 for(let [X,Y,Z,c,r,st] of lamps){
  let op=night*alpha(st);if(op>.01){let [x,y]=P(X,begin>0?Y*begin:Y,Z);glow(x,y,k*r*1.6,c,op*.39);dot(x,y,k*.071,c,op*.91)}
 }
 // Direction comes from solved bus angles. Pulses indicate net transfer, not individual charge carriers.
 for(let [id,points,start,dur] of routes){
  let f=m.f[id],l=lines.find(a=>a.id===id),ratio=abs(f)/l.limit,vis=alpha(start,dur);
  let pre=sec<37&&!ambient&&begin===0&&l.style==='xf'&&start<27;
  let dead=m.cut&&id==='Central',boost=id==='Central II'&&!m.reinf;
  if(!vis||(!pre&&!dead&&abs(f)<.08)||boost)continue;
  let c=dead?C.off:ratio>1?C.over:ratio>.9?C.alert:C.power;
  if(pre)c=id.includes('Coll')?C.green:id.includes('Battery')?C.storage:0xffebc9;
  let wgt=min(1.39,.571+sqrt(abs(f)/340)*.69),s=max(.68,scaleUI)*min(1.45,sqrt(k/14));
  if(!pre&&l.style==='xf'&&ratio<=.9){
   if(id.includes('Coll'))c=C.green;
   if(id.includes('Battery'))c=C.storage;
   if(['W_Nuclear','G_Gas','H_Hydro'].includes(id))c=0xffe9b7;
 }
 let p=points.map(([x,y,z])=>P(x,begin>0?y*begin:y,z)),length=[0];
  for(let j=1;j<p.length;j++)length.push(length[j-1]+hypot(...sub(p[j],p[j-1])));
  let dist=length.at(-1);
  if(dist<1)continue;
  let a=vis*(dead?.76:pre?.68:.96)*(sec<4&&!ambient?begin:1);
  for(let j=1;j<p.length;j++){
   let u=p[j-1],v=p[j],r=s*wgt;line(...u,...v,r*5,c,.115*a);line(...u,...v,r*1.52,c,a*.95)
  }
  if(dead)continue;
  let count=max(1,round(dist/(s*84))),rate=round(90*(.41+min(1,abs(f)/440)*.41)/count);
  for(let j=0;j<count;j++){
   let q=((j/count+t*rate/90)%1);if(pre||f<0)q=1-q;
   let d=dist*q,b=max(1,length.findIndex(x=>x>=d)),u=(d-length[b-1])/(length[b]-length[b-1]||1);
   let [x,y]=p[b].map((v,i)=>mix(p[b-1][i],v,u));
   glow(x,y,s*9*wgt,c,a*.75);dot(x,y,s*2.13*wgt,0xf3ffff,a)
  }
 }
 if(!ambient&&sec>=41&&sec<52.8){
  for(let [X,Z,r] of [[-4,5.4,m.q],[3.39,5.8,m.q],[.52,5.8,m.q],[5.44,5.8,m.q],[-1.6,5.7,m.absorb]]){
   if(r<.01)continue;
   let [x,y]=P(X,1.8,Z),[u,b]=P(X*.7,2,3.81),d=(sec*1.5)%1;if(m.absorb>.1)d=1-d;
   glow(x,y,k*1.67,C.vars,r*.63);line(x,y,u,b,2*scaleUI,C.vars,r);dot(mix(x,u,d),mix(y,b,d),5*scaleUI,0xe5c8ff,r)
  }
 }
 if(!ambient)annotations({t,sec,w,h,m,P,line,dot,glow,text,rect,k,scaleUI,manual});
 return {v,t,sc,night:.2+night*.71,angles,weights,begin,ops,m}
}
function annotations({t,w,h,m,P,line,dot,glow,text,rect,k,scaleUI,manual}){
 let C=palette,idx=chapterAt(t),[start,name,title]=chapters[idx],end=chapters[idx+1]?.[0]||90;
 let s=max(.78,scaleUI),mobile=w<830||h<520,white=0xf5fbff,alpha=ease(start,start+.47,t)*ease(end,end-.37,t);
 if(idx===0)alpha=ease(0,.53,t)*ease(6,5.56,t);
 let pct=round(abs(m.f.South)/275*100),pwr=round(m.gen.BESS),fmt=v=>(v>0?'+':'')+round(v);
 let detail=[
 '',
 t<10.6?'Steam, gas and water turn turbine shafts.':'A rotating magnetic field induces voltage in the stator.',
 t<21.8?'PV modules  →  DC bus  →  inverter  →  34.5 kV collector':'200 MW / 800 MWh   ·   220 MVA converter   ·   P² + Q² ≤ S²',
 t<32?'345 kV interconnection  ·  Three circuits meet at the line tap.':t<37?'Autotransformers connect the 765, 500 and 345 kV buses.':'Net MW transfer splits across parallel paths to regional loads.' ,
 t<44?'Rising demand depresses local voltage.':t<46.95?'Local injection includes +'+round(m.qibr)+' MVAr of battery inverter support.':'Light load  ·  A shunt reactor absorbs reactive power.',
 t<57.6?'345 kV  →  138 kV  →  34.5 kV industrial or 13.8 kV local feeders':'13.8 kV  →  120/240 V   ·   Surplus rooftop PV reverses local flow.',
 t<66?'Two 230 kV feeds supply redundant 34.5 kV transformer banks.':t<68.65?'Campus demand rises from 100 to 500 MW across both feeds.':t<71.9?'Generation is available. The South circuit limits delivery.':'A parallel 345 kV circuit relieves the South circuit.',
 t<77.5?'SCADA / EMS   ·   State estimation, forecasting, dispatch and AGC':t<79.9?'N−1   ·   Central I opens. Power shifts to the remaining paths.':pwr<0?'The battery stops charging. Gas output starts to fall.':'Corrective dispatch   ·   The battery discharges as gas output falls.',
 ''
 ][idx];
 if(mobile)detail=['','18 kV generator  →  345 kV grid','34.5 kV collector  ·  Bidirectional storage','Cyan pulses show net MW transfer.',m.v.toFixed(2)+' pu   ·   '+fmt(m.mvar)+' MVAr  ·  Illustrative','13.8 kV  →  120/240 V',round(m.campus)+' MW load   ·   South circuit at '+pct+'%',t<77.5?'SCADA / EMS   ·   Dispatch and AGC':'N−1    ·    South circuit at '+pct+'%',''][idx];
 let left=mobile?20:48*scaleUI,bottom=h-(mobile?(h<450?79:108):max(115,127*s)),sz=mobile?min(28,w/(title.length*.545)):min(48,2030/title.length)*s;
 if(mobile&&idx===8)title='The operating grid';
 if(mobile&&idx===8)sz=26;
 let yy=bottom-(detail?34*s:0)+10*s*(1-alpha);
 let label=(idx===0?'THE FOUNDATION':idx===8?'THE OPERATING GRID':'CHAPTER '+String(idx+1).padStart(2,'0')+'   /   09');
 line(left,yy-sz-16*s,left+31*s,yy-sz-16*s,2.1*s,C.power,alpha);
 text(left+44*s,yy-sz-11*s,label,14*s,C.power,alpha,2,1.82*s);
 text(left,yy,title,sz,white,alpha,1,-.91*s);
 if(detail)text(left,bottom,detail,(mobile?15.3:19)*s,0xd0e2eb,alpha,0);
 let places=[];
 function tag(a,b,x,y,z,txt,dx,dy,c=C.power,sub='',rank=1){
  if(t<=a||t>=b||(mobile&&places.length>=1)||(manual&&manual.hide))return;
  let opacity=ease(a,a+.32,t)*ease(b,b-.31,t);
  let [u,v]=P(x,y,z);if(u<0||v<0||u>w||v>h*.84)return;
  let width=(max(txt.length*9.82,sub.length*8.61)+27)*s,height=(sub?59:36)*s;
  let xx=max(12,min(w-width-12,u+dx*s-(dx<0?width:0))),yy=max(mobile?79:91*s,min(h*.71-height,v+dy*s-height));
  if(places.some(r=>r[0]<xx+width+6&&r[1]>xx-6&&r[2]<yy+height+6&&r[3]>yy-6)){
   yy-=height+12*s;
   if(yy<75*s||places.some(r=>r[0]<xx+width+6&&r[1]>xx-6&&r[2]<yy+height+6&&r[3]>yy-6))return
  }
  places.push([xx,xx+width,yy,yy+height]);
  let px=dx<0?xx+width:xx,py=yy+height*.5;
  line(u,v,px,py,1.25*s,c,.89*opacity);dot(u,v,4.65*s,c,opacity);dot(u,v,2*s,0x0c2336,opacity);
  rect(xx,yy,width,height,0x061624,.92*opacity);rect(xx,yy,2.4*s,height,c,opacity);
  text(xx+13*s,yy+23.3*s,txt,16.5*s,white,opacity,0);
  if(sub)text(xx+13*s,yy+46*s,sub,14*s,c,opacity,2)
 }
 let W=0xffdda5;
 tag(6.85,11,-46,7,-16,'Nuclear station',-45,-30,W);
 tag(8.35,11.4,-31,4,-10,'Combined cycle',67,-64,W);
 tag(9.3,11.34,-22,3,-20,'Hydroelectric dam',-42,-48,W);
 tag(10.86,14.9,-43.7,1.8,-8,'Turbine shaft',-56,-90,W,'Mechanical input');
 tag(11.51,15.3,-41.91,1.63,-8,'Synchronous generator',40,136,W,'18 kV terminals');
 tag(12.39,16,-39.6,2,-9,'Step-up transformer',35,-68,W,'18 kV → 345 kV');
 tag(16.53,21.87,-30,1.2,17,'Solar PV  ·  IBR',42,-80,C.green,'Grid-following inverter');
 tag(18.45,22,-44.64,6.5,8.99,'Wind farm',-26,-46,C.green,'Converter + unit transformer');
 tag(20.52,23.84,-23,1.8,12,'Point of Interconnection',42,-85,C.green,'POI  ·  34.5 → 345 kV');
 tag(22.74,27.7,-4,1.6,18,'BESS',-51,-115,C.storage,'Grid-forming inverter');
 tag(24.25,27.52,-2.9,2,14,'Collector bus',75,-83,C.storage,'Bidirectional PCS');
 tag(27.61,32.6,-24,2,-5,'345 kV line tap',38,-62);
 tag(29.92,34,-14,4,-1,'Single circuit',-60,-51);
 tag(32.95,37.32,4,7.493,-21,'765 kV',-54,-23);
 tag(33.7,37.68,11,6.39,-13.67,'500 kV',66,-72);
 tag(35.3,40,5.1,4.29,12.33,'345 kV double circuit',40,-76);
 tag(36.85,41.71,.2,2,1.6,'Breaker-and-a-half',-60,-77,C.power,'Two buses · Three breakers');
 tag(38.33,41.9,5,2.7,2,'Autotransformers',67,-69);
 tag(41.38,52,1,2.31,.4,'Bus voltage   '+m.v.toFixed(2)+' pu',-26,-88,C.vars,'Illustrative   '+fmt(m.mvar)+' MVAr');
 tag(41.45,45.15,-4,1.55,5.4,'Capacitor banks',-40,-84,C.vars);
 tag(42.13,45.6,.6,1.45,5.7,'Synchronous condenser',-42,-34,C.vars);
 tag(42.98,47.27,3.4,2.2,5.7,'STATCOM',48,-72,C.vars,'Fast VAR injection');
 tag(44,47.36,5.44,1.74,5.7,'SVC',59,-25,C.vars);
 tag(46.05,49.18,5.3,2.66,1.32,'On-load tap changer',24,-66);
 tag(47.65,51.88,-1.58,1.55,5.71,'Shunt reactors',-43,-75,C.vars,'Absorbing '+round(70*m.absorb)+' MVAr');
 tag(52.32,56,21,2,-14,'345 / 138 kV',-45,-40);
 tag(53.15,57.09,32,2,-9,'138 / 13.8 kV',45,-55,C.demand,'Three-phase service');
 tag(54.1,57.9,34,3,-1,'69 kV',68,-48);
 tag(55.7,59,13,2,22,'Voltage regulators',-60,-69);
 tag(57.45,61.95,18.2,2.5,27,'Pole transformer',-41,-86,C.demand,'13.8 kV → 120/240 V');
 tag(58.2,61.67,24.6,1.4,22.4,'EV charging',49,-67,C.demand,'Underground feeder');
 tag(59.03,63,20,1.41,26.98,'Rooftop PV + storage',52,-82,C.green,(m.f.Homes_LV<0?'Export  ':'Import  ')+abs(m.f.Homes_LV).toFixed(1)+' MW');
 tag(63.34,66.81,31.9,2,8.3,'Customer substation',-32,-72,C.power,'2 × 360 MVA');
 tag(64.4,74,40,3,11.77,'Campus  ·  '+round(m.campus)+' MW',-41,-106,C.demand,round(m.mv)+' MVAr  /  '+m.vd.toFixed(2)+' pu*');
 tag(65.25,67.6,32,1,15,'UPS + battery backup',-38,-47,C.storage);
 tag(65.51,67.7,45,1.45,13,'Standby units',18,-74,W,'Offline  ·  0 MW');
 function thermal(a,b){tag(a,b,10.28,5.437,8.67,'South  ·  '+pct+'%',-48,-75,pct>100?C.over:C.power,round(m.f.South)+' / 275 MW')}
 thermal(67.65,73.82);thermal(77.56,84);
 tag(70.18,74,13.93,5.437,4.05,'Central II',48,-65,C.green,m.reinf?'In service':'New 345 kV circuit');
 tag(66.7,69.42,29.75,2.24,8,'Dual 230 kV feeds',48,-47,C.power,round(m.f['Feed A'])+' / '+round(m.f['Feed B'])+' MW');
 tag(74.35,77.51,9.6,2.3,-8,'Regional control center',53,-64,C.power,'60.00 Hz  ·  '+round(m.total)+' MW');
 tag(77.5,82.45,13.52,5.437,-.55,'Central I  ·  Open',59,-82,C.off,'0 MW');
 tag(79.07,84,-3,1.8,16,'BESS  ·  '+fmt(pwr)+' MW',-26,-80,C.storage,pwr<0?'Charging':'Discharging');
 tag(84.41,87.99,-29,1,18,'Solar   '+round(m.gen.PV)+' MW',-40,-86,C.green);
 tag(84.6,87.99,-3,2,16,'Battery   '+fmt(m.gen.BESS)+' MW',41,-43,C.storage);
 tag(84.74,87.99,-31,4,-9,'Gas   '+round(m.gen.Gas)+' MW',-50,-52,W);
 if((idx===6||idx===4)&&!mobile)text(w-315*s,h-127*s,'* Illustrative voltage and MVAr',13.5*s,0xc7d1e3,alpha*.88,2);
}
