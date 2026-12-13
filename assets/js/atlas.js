{
const S={view:"start",region:"pjm",ic:"east",hov:null,hovR:null,item:"gen",role:"to",rtab:"roles",cmp:["pjm","miso","ercot"],topic:"cases",lib:"all",gq:"",decoder:"28LSP1S"};
const VIEWS=["home","equipment","regions","journey","series","compare","calendar","library"];
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const col=id=>D.color[id]||"#2dd4bf";
const EQN=id=>(D.equip.find(e=>e.id===id)||{}).n||id;
const ROLEN={to:"Transmission owner",go:"Generator owner",ic:"Developer"};
const ICORD=[["east",["pjm","miso","spp","nyiso","isone"]],["texas",["ercot"]],["west",["wecc","caiso"]]];
const RORD=ICORD.flatMap(x=>x[1]);
const ICCOL={east:0x4f7896,texas:0x96525e,west:0x9a8457};
const lvTag=lv=>lv==="deep"?'<span class="tag">Traced to source</span>':lv==="outline"?'<span class="tag o">Outline</span>':'<span class="tag n">Not captured yet</span>';
const regChips=(sel,act,multi)=>RORD.map(R).map(r=>`<button class="chip" data-act="${act}" data-id="${r.id}" aria-pressed="${multi?sel.includes(r.id):sel===r.id}"><span class="dot" style="background:${col(r.id)}"></span>${esc(r.name)}</button>`).join("");
function answer(r,tid){const t=r.T[tid];
 if(!t||t.lv==="none")return `<p class="mut sm">Not captured yet for ${esc(r.name)}. Use the region's documents in the library.</p>`;
 let h="";if(t.tbl)h+=`<div class="scroll"><table class="stack"><thead><tr>${t.tbl.h.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${t.tbl.r.map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 if(t.pts)h+=`<ul class="t">${t.pts.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>`;if(t.src)h+=`<p class="src">Source: ${esc(t.src)}</p>`;return h}

/* ---------- equipment catalogue: each object maps to one of the atlas's nine element types ---------- */
const ITEMS=[
 ["gen","Thermal plant","gen","Generation","A synchronous unit with its own step-up transformer. The rules below are the region's generator rules."],
 ["nuke","Nuclear plant","gen","Generation","Modeled like any synchronous unit: gross seasonal Pmax and Pmin, Q limits, step-up transformer and station service."],
 ["hydro","Hydro dam","gen","Generation","A synchronous unit whose seasonal capability follows water. The same generator rules apply."],
 ["ss","Station service","ss","Generation","The plant's auxiliary load. Whether it is explicit or netted from output differs by region."],
 ["wind","Wind farm","ibr","Inverter-based","Modeled as one equivalent machine behind a collector system, not turbine by turbine."],
 ["solar","Solar farm","ibr","Inverter-based","An equivalent machine behind an equivalent collector branch and step-up transformers."],
 ["bess","Battery storage","ibr","Inverter-based","Inverter-based storage. Some regions set Pmin to the charging rate as a negative MW value."],
 ["xfmr","Step-up transformer","xfmr","Substation","Impedance, taps, controlled bus and ratings on the stated MVA base."],
 ["bus","Substation bus","bus","Substation","Every node: a number from the owner's assigned range, nominal kV, area, zone and owner."],
 ["brk","Breakers and bus ties","line","Substation","In bus-branch planning cases these become zero-impedance branches, covered by the line rules."],
 ["pst","Phase-shifting transformer","xfmr","Substation","A transformer with angle control. Phase-shifter rules sit with the transformer rules."],
 ["cap","Capacitor bank","shunt","Reactive support","Fixed or switched shunt capacitors, modeled explicitly and never buried in load."],
 ["statcom","SVC / STATCOM","shunt","Reactive support","Usually modeled as a continuous switched shunt."],
 ["reactor","Shunt reactor","shunt","Reactive support","A shunt with negative Mvar. The same shunt rules apply."],
 ["line","AC transmission line","line","Transmission","R, X and B in per unit on 100 MVA, with the region's rating fields."],
 ["scap","Series capacitor","line","Transmission","Lowers the line's net reactance. Some regions require series devices to be explicit."],
 ["tie","Tie line","tie","Interties","A line that crosses into another area. Both owners agree its data and who submits it."],
 ["hvdc","HVDC converter","tie","Interties","A DC link between areas or interconnections. ERCOT represents its DC ties as resources injecting the tie flow."],
 ["load","City load","load","Load","Bus-level demand by season and year, with conforming and interruptible flags."],
 ["dc","Data center (large load)","load","Load","Large loads are getting their own rules: ERCOT IDs for 75 MW and up, SPP's offline CHILL loads, MISO nodes for 25 MW and up."],
 ["dist","Distribution substation","load","Load","Load sits at the bus where a step-down transformer feeds distribution."]
].map(([k,n,eq,g,note])=>({k,n,eq,g,note}));
const IT=k=>ITEMS.find(i=>i.k===k);
const IGROUPS=[...new Set(ITEMS.map(i=>i.g))];

/* ---------- 3D world ---------- */
const DX=45,MX=45;
const LB=[];
function addLabel(cls,html,pos,views,act,id){const b=document.createElement("button");b.className="lb "+cls;b.innerHTML=html;b.dataset.act=act;b.dataset.id=id;$("#labels").appendChild(b);LB.push({el:b,pos,views,id,cls});return b}
let W=null;
function initWorld(){const cv=$("#bg");if(!window.THREE)return null;let rd;try{rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return null}
 const T=THREE,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 rd.setPixelRatio(Math.min(2,devicePixelRatio||1));rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.outputEncoding=T.sRGBEncoding;
 const sc=new T.Scene();sc.fog=new T.Fog(0x0e2128,150,330);const cam=new T.PerspectiveCamera(34,1,1,800);
 const hemi=new T.HemisphereLight(0xcfe8ff,0x1b2c33,.85);sc.add(hemi);
 const sun=new T.DirectionalLight(0xffe9d2,1.05);sun.position.set(-40,70,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-90,right:90,top:50,bottom:-50,near:1,far:220});sun.shadow.bias=-.0006;sun.shadow.camera.updateProjectionMatrix();sc.add(sun);
 const rim=new T.DirectionalLight(0x7fd6ff,.35);rim.position.set(50,30,-60);sc.add(rim);
 /* floor grid and drifting dust */
 const grid=new T.GridHelper(600,120,0x2c5560,0x1a3840);grid.position.y=-3.2;grid.material.transparent=true;grid.material.opacity=.45;sc.add(grid);
 {const g=new T.BufferGeometry(),n=500,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*400;p[i*3+1]=Math.random()*120+5;p[i*3+2]=(Math.random()-.5)*300}g.setAttribute("position",new T.BufferAttribute(p,3));sc.add(new T.Points(g,new T.PointsMaterial({color:0xbfe8ff,size:.6,transparent:true,opacity:.55,fog:false})))}
 const meshes=[],G={};let cur=sc,curK=null;
 const mat=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:.05},o));
 /* procedural surface textures: drawn on canvas, no image downloads */
 const rnd=Math.random,TX={},tcache={},TN=256;
 const cvs=f=>{const c=document.createElement("canvas");c.width=c.height=TN;const g=c.getContext("2d");f(g,TN);return c};
 const speck=(g,n,count,a,b,s,al)=>{for(let i=0;i<count;i++){const v=a+rnd()*(b-a)|0;g.fillStyle=`rgba(${v},${v},${v},${al||.35})`;g.fillRect(rnd()*n,rnd()*n,1+rnd()*s,1+rnd()*s)}};
 const blobs=(g,n,count,cols,r0,r1,al)=>{g.globalAlpha=al;for(let i=0;i<count;i++){g.fillStyle=cols[i%cols.length];g.beginPath();g.ellipse(rnd()*n,rnd()*n,r0+rnd()*(r1-r0),r0+rnd()*(r1-r0),rnd()*3,0,7);g.fill()}g.globalAlpha=1};
 const vgrad=(g,x,y,w,h,a,b)=>{const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(x,y,w,h)};
 const concrete=(g,n)=>{g.fillStyle="#ededea";g.fillRect(0,0,n,n);speck(g,n,6000,165,255,2);blobs(g,n,10,["#8d8a84"],10,40,.07);g.strokeStyle="rgba(0,0,0,.1)";g.lineWidth=2;g.beginPath();g.moveTo(0,n/2);g.lineTo(n,n/2);g.moveTo(n/2,0);g.lineTo(n/2,n);g.stroke()};
 const T2=(f,o={})=>{const t=new T.CanvasTexture(cvs(f));t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(8,rd.capabilities.getMaxAnisotropy());return Object.assign({map:t},o)};
 TX.concrete=T2(concrete);
 TX.streak=T2((g,n)=>{concrete(g,n);for(let i=0;i<16;i++){const x=rnd()*n;vgrad(g,x,0,2+rnd()*7,n*(.3+rnd()*.7),"rgba(55,52,48,.22)","rgba(55,52,48,0)")}});
 TX.steel=T2((g,n)=>{g.fillStyle="#e6e6e3";g.fillRect(0,0,n,n);speck(g,n,3500,150,255,2);g.fillStyle="rgba(0,0,0,.12)";for(let y=n/4;y<n;y+=n/4)g.fillRect(0,y,n,2);vgrad(g,0,n*.68,n,n*.32,"rgba(80,62,45,0)","rgba(80,62,45,.38)");for(let i=0;i<10;i++)vgrad(g,rnd()*n,n*.2+rnd()*n*.4,2,n*.4,"rgba(90,70,50,.18)","rgba(90,70,50,0)")});
 TX.galv=T2((g,n)=>{g.fillStyle="#e7e9e8";g.fillRect(0,0,n,n);blobs(g,n,50,["#a7adab","#c9cecc"],6,26,.18);speck(g,n,3000,170,255,2)});
 TX.lattice=T2((g,n)=>{g.clearRect(0,0,n,n);g.strokeStyle="#eef1f0";g.lineCap="square";g.lineWidth=n*.07;g.strokeRect(0,0,n,n);g.lineWidth=n*.04;g.beginPath();g.moveTo(0,0);g.lineTo(n,n);g.moveTo(n,0);g.lineTo(0,n);g.moveTo(0,n/2);g.lineTo(n,n/2);g.stroke()},{alpha:true});
 TX.gravel=T2((g,n)=>{g.fillStyle="#c6c3b9";g.fillRect(0,0,n,n);speck(g,n,14000,95,235,3,.6)});
 TX.grass=T2((g,n)=>{g.fillStyle="#6f8b56";g.fillRect(0,0,n,n);blobs(g,n,320,["#7f9c60","#5c7746","#8d9c63","#687a4c","#99a46c","#7a7150"],4,18,.35);speck(g,n,5000,30,90,2,.25)});
 TX.field=T2((g,n)=>{g.fillStyle="#93a565";g.fillRect(0,0,n,n);for(let y=0;y<n;y+=8){g.fillStyle=y%16?"rgba(70,85,40,.28)":"rgba(160,150,90,.18)";g.fillRect(0,y,n,4)}speck(g,n,3000,60,140,2,.2)});
 TX.asphalt=T2((g,n)=>{g.fillStyle="#565b5e";g.fillRect(0,0,n,n);speck(g,n,10000,55,150,2,.5);g.strokeStyle="rgba(25,25,25,.35)";g.lineWidth=1.5;for(let i=0;i<5;i++){g.beginPath();let x=rnd()*n,y=rnd()*n;g.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd()*30-15;y+=rnd()*30-15;g.lineTo(x,y)}g.stroke()}});
 TX.water=T2((g,n)=>{vgrad(g,0,0,n,n,"#2b6c8b","#3f8aa8");g.strokeStyle="rgba(255,255,255,.16)";g.lineWidth=1.5;for(let i=0;i<220;i++){const x=rnd()*n,y=rnd()*n;g.beginPath();g.arc(x,y,4+rnd()*10,3.6,5.8);g.stroke()}});
 const corr=(g,n)=>{for(let x=0;x<n;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,"#f4f4f2");gr.addColorStop(.5,"#c3c6c4");gr.addColorStop(1,"#f4f4f2");g.fillStyle=gr;g.fillRect(x,0,16,n)}speck(g,n,1500,170,255,2,.25);vgrad(g,0,n*.8,n,n*.2,"rgba(70,60,50,0)","rgba(70,60,50,.25)")};
 TX.corrugated=T2(corr);
 TX.container=T2((g,n)=>{corr(g,n);g.strokeStyle="rgba(0,0,0,.35)";g.lineWidth=12;g.strokeRect(0,0,n,n);g.fillStyle="rgba(0,0,0,.25)";g.fillRect(n/2-2,0,4,n)});
 TX.porcelain=T2((g,n)=>{for(let y=0;y<n;y+=16){vgrad(g,0,y,n,16,"#d7d2c8","#8e877c")}});
 TX.solar=T2((g,n)=>{g.fillStyle="#0f2a44";g.fillRect(0,0,n,n);const gr=g.createLinearGradient(0,0,n,n);gr.addColorStop(0,"rgba(120,170,220,.25)");gr.addColorStop(.5,"rgba(120,170,220,0)");g.fillStyle=gr;g.fillRect(0,0,n,n);g.strokeStyle="#7f97ad";g.lineWidth=2;for(let i=1;i<6;i++){g.beginPath();g.moveTo(i*n/6,0);g.lineTo(i*n/6,n);g.stroke()}for(let j=1;j<10;j++){g.beginPath();g.moveTo(0,j*n/10);g.lineTo(n,j*n/10);g.stroke()}g.strokeStyle="#cdd5da";g.lineWidth=10;g.strokeRect(0,0,n,n)});
 {const wins=[];for(let c=0;c<4;c++)for(let r=0;r<6;r++)wins.push([c*TN/4+TN*.045,r*TN/6+TN*.035,TN/4*.64,TN/6*.58,rnd()<.42]);
  TX.facade=T2((g,n)=>{g.fillStyle="#d8dedc";g.fillRect(0,0,n,n);speck(g,n,2000,170,255,2,.25);wins.forEach(([x,y,w,h])=>{vgrad(g,x,y,w,h,"#2a3e4b","#58788a");g.fillStyle="rgba(255,255,255,.12)";g.fillRect(x,y,w*.35,h)})},
   {em:T2((g,n)=>{g.fillStyle="#000";g.fillRect(0,0,n,n);wins.forEach(([x,y,w,h,on])=>{if(on){g.fillStyle="#fff";g.fillRect(x,y,w,h)}})}).map})}
 const SK={};const sk=(t,S,hexes,o={})=>hexes.forEach(h=>SK[h]=Object.assign({t,S},o));
 sk("concrete",2.5,[0xd8d4cb,0xbfb9ae,0xcfcac0,0xc8c2b8,0xd2cec5,0xbdb8ad,0xb4c1bc]);sk("concrete",6,[0xe9e6df],{r:.85});
 sk("streak",3,[0xe6e2da],{r:.9});
 sk("steel",1.6,[0x5f7571,0x51655f,0x6b7f7a,0x4d625d,0x43564f,0x3f524d,0x7f9a93,0x7c8b87,0x9aa8a3,0xa9b6b2,0xaab7b3],{r:.55,mt:.35});
 sk("galv",1.5,[0x8a9893,0xb0bcb8],{r:.45,mt:.55});sk("lattice",1,[0x8a9894,0x8d9995],{r:.5,mt:.5});
 sk("gravel",1.6,[0xcfcfc6,0xb9c4bf],{r:.95});
 sk("grass",7,[0xe4e8e0],{white:1,r:.95});sk("field",4,[0xd8e4d2,0xdde7d6],{white:1,r:.95});sk("asphalt",3,[0xc5c9c1],{white:1,r:.9});
 sk("water",4,[0x3f86a8,0x5aa3c2],{white:1,r:.12,mt:.3});
 sk("corrugated",1.4,[0xd3dcd8,0xdde3e1,0xd6dbd8,0xc6cecb,0xdfe3e0],{r:.5,mt:.3});sk("container",2.2,[0xf0f1ee],{r:.55,mt:.25});
 sk("facade",1.6,[0xe9ece7,0xcfe2dd,0xe2e6e0,0xd9e4e0,0xeef0ec,0xbfd8d1,0xe5e9e4,0xdce6e2],{r:.35,mt:.2});
 sk("solar",1.5,[0x1f4f73],{white:1,r:.25,mt:.45});sk("porcelain",.35,[0xb9c5c1],{r:.4});
 function skin(m,c,geo){const s=SK[c],t=s&&TX[s.t];if(!t)return;
  geo.computeBoundingBox();const b=geo.boundingBox,sx=b.max.x-b.min.x,sy=b.max.y-b.min.y,sz=b.max.z-b.min.z;
  const round=geo.type==="CylinderGeometry"||geo.type==="LatheGeometry"||geo.type==="SphereGeometry";let rx,ry;
  if(s.t==="lattice"){rx=round?4:1;ry=sy/(round?1.1:.6)}
  else if(round){rx=Math.PI*Math.max(sx,sz)/s.S;ry=sy/s.S}
  else if(sy<.3*Math.min(sx,sz)){rx=sx/s.S;ry=sz/s.S}else{rx=Math.max(sx,sz)/s.S;ry=sy/s.S}
  rx=Math.max(1,Math.round(rx*2)/2);ry=Math.max(1,Math.round(ry*2)/2);
  const key=s.t+rx+"x"+ry,get=(src,k)=>{let x=tcache[k];if(!x){x=src.clone();x.repeat.set(rx,ry);x.needsUpdate=true;tcache[k]=x}return x};
  const M=m.material;M.map=get(t.map,key);if(s.white)M.color.setHex(0xffffff);
  if(t.alpha){M.alphaTest=.5;M.side=T.DoubleSide}
  if(t.em){M.emissiveMap=get(t.em,key+"e");M.emissive.setHex(0xffd49a);M.emissiveIntensity=.85}
  if(s.r!=null)M.roughness=s.r;if(s.mt!=null)M.metalness=s.mt;M.needsUpdate=true}

 const add=(geo,c,x,y,z,o)=>{const m=new T.Mesh(geo,mat(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;cur.add(m);skin(m,c,geo);m.userData.e0=m.material.emissive.getHex();m.userData.ei0=m.material.emissiveIntensity;m.userData.em0=m.material.emissiveMap;if(curK){m.userData.k=curK;meshes.push(m)}return m};
 const box=(w,h,d,c,x,y,z,o)=>add(new T.BoxGeometry(w,h,d),c,x,y+h/2,z,o);
 const cyl=(rt,rb,h,c,x,y,z,s=14,o)=>add(new T.CylinderGeometry(rt,rb,h,s),c,x,y+h/2,z,o);
 const dio=new T.Group();dio.position.x=-DX;sc.add(dio);
 const grp=(k,ax,ay,az)=>{const g=new T.Group();dio.add(g);G[k]={g,a:new T.Vector3(ax-DX,ay,az)};cur=g;curK=k};
 const end=()=>{cur=dio;curK=null};cur=dio;
 /* platform */
 box(60,2.4,42,0x22383f,0,-3.2,0);box(58,1,40,0xe4e8e0,0,-.9,0);
 box(16,.06,12,0xd8e4d2,-15,.1,9);box(12,.06,10,0xd8e4d2,-17,.1,-9);
 box(58,.05,1.6,0xc5c9c1,0,.1,2.4);box(1.6,.05,15,0xc5c9c1,6.5,.1,-6);
 const ring=[box(58.4,.3,.4,0x2dd4bf,0,-.2,20.1),box(58.4,.3,.4,0x2dd4bf,0,-.2,-20.1),box(.4,.3,40.4,0x2dd4bf,29.1,-.2,0),box(.4,.3,40.4,0x2dd4bf,-29.1,-.2,0)];
 const Y0=.1;
 /* thermal plant */
 grp("gen",-15,10,-8);box(6.5,3.6,4.2,0xd8d4cb,-15,Y0,-7.5);box(6.5,.5,4.4,0xbfb9ae,-15,3.7,-7.5);box(2.6,2.2,3,0xcfcac0,-18.6,Y0,-7.5);
 cyl(.42,.55,9,0xc8c2b8,-17.4,Y0,-10.4);cyl(.42,.55,9,0xc8c2b8,-16.2,Y0,-10.4);cyl(.45,.45,.5,0xd9480f,-17.4,8.2,-10.4);cyl(.45,.45,.5,0xd9480f,-16.2,8.2,-10.4);
 {const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new T.Vector2(1.45+.94*Math.pow(2*t-1.15,2),t*6.4))}add(new T.LatheGeometry(pts,28),0xe6e2da,-11.6,Y0,-10.4,{side:T.DoubleSide})}end();
 /* nuclear */
 grp("nuke",-23,8,-15);cyl(2.4,2.4,3.4,0xe9e6df,-24,Y0,-15,28);add(new T.SphereGeometry(2.4,28,14,0,Math.PI*2,0,Math.PI/2),0xe9e6df,-24,3.5,-15);
 box(4,2.6,3,0xd2cec5,-19.6,Y0,-15.6);{const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new T.Vector2(1.9+1.2*Math.pow(2*t-1.15,2),t*7.6))}add(new T.LatheGeometry(pts,28),0xe6e2da,-25,Y0,-8.8,{side:T.DoubleSide})}
 box(1.6,1.6,1.2,0x5f7571,-17,Y0,-15.6,{metalness:.2});end();
 /* hydro */
 grp("hydro",-23,4,15);box(5,.12,8,0x3f86a8,-26.4,Y0,15.6,{roughness:.2,metalness:.2});box(10,.1,2.4,0x5aa3c2,-18.8,Y0,17.6,{roughness:.2});
 box(1.4,2.6,8.4,0xbdb8ad,-23.4,Y0,15.6);box(2.2,1.4,2.4,0xcfcac0,-21.8,Y0,13.2);end();
 /* station service */
 grp("ss",-15,3.8,-2.4);box(2.6,1.7,2,0xd3dcd8,-15,Y0,-2.4);box(2.8,.25,2.2,0xb4c1bc,-15,1.8,-2.4);box(.9,.8,.7,0x5f7571,-13,Y0,-2.4,{metalness:.2});end();
 /* GSU */
 grp("xfmr",-9,4.4,-7.5);box(1.9,1.9,1.5,0x5f7571,-9,Y0,-7.5,{metalness:.2});for(let i=0;i<4;i++)box(.08,1.5,1.7,0x51655f,-9.7+i*.45,.25,-7.5);
 [-9.5,-9,-8.5].forEach(x=>cyl(.07,.12,1,0xb9c5c1,x,2,-7.5,8));box(.9,.9,.9,0x6b7f7a,-9,2,-8.3);end();
 /* substation bus, breakers, phase shifter */
 box(9,.1,10,0xcfcfc6,-2.5,Y0,-8.5);
 grp("bus",-2.5,6,-7.5);[[-6,-10],[-6,-5],[1,-10],[1,-5]].forEach(([x,z])=>box(.22,4.2,.22,0x8d9995,x,Y0,z));[-10,-5].forEach(z=>box(7.2,.2,.2,0x8d9995,-2.5,4.2,z));
 [-8.7,-7.5,-6.3].forEach(z=>{const b=add(new T.CylinderGeometry(.07,.07,7.2,8),0xb0bcb8,-2.5,3.7,z,{metalness:.3});b.rotation.z=Math.PI/2});end();
 grp("brk",-2.5,3,-7.5);for(let i=0;i<4;i++){box(.6,1.2,.6,0x7c8b87,-5+i*1.6,Y0,-7.5);cyl(.06,.1,1.4,0xb9c5c1,-5+i*1.6,1.3,-7.5,8)}end();
 grp("pst",-2.5,4,-12);box(3.2,2.2,1.8,0x4d625d,-2.5,Y0,-12,{metalness:.25});for(let i=0;i<6;i++)box(.08,1.8,2,0x43564f,-3.9+i*.55,.3,-12);[-3.3,-2.5,-1.7].forEach(x=>cyl(.08,.14,1.3,0xb9c5c1,x,2.3,-12,8));box(.8,.5,.8,0xd9480f,-.6,2.3,-12);end();
 /* reactive */
 box(12,.1,3,0xcfcfc6,-2.5,Y0,-1.4);
 grp("cap",-2.5,3,-1.4);box(3,.2,1.6,0x8d9995,-2.5,.6,-1.4);for(let i=0;i<3;i++)for(let j=0;j<2;j++)cyl(.22,.22,.9,0x7f9a93,-3.4+i*.9,.8,-1.8+j*.8,10);end();
 grp("statcom",2.2,3.6,-1.4);box(2.8,1.9,2.2,0xdde3e1,2.2,Y0,-1.4);box(3,.2,2.4,0xaab7b3,2.2,2,-1.4);[1.5,2.9].forEach(x=>cyl(.4,.4,.3,0x6b7f7a,x,2.2,-1.4,14));end();
 grp("reactor",-7,3.4,-1.4);cyl(.9,.9,1.8,0x3f524d,-7,Y0,-1.4,18,{metalness:.25});[-7.3,-6.7].forEach(x=>cyl(.07,.12,1.1,0xb9c5c1,x,1.9,-1.4,8));end();
 /* lines */
 const tower=(x,z,h,dir)=>{const m=add(new T.CylinderGeometry(.14,.62,h,4),0x8a9894,x,Y0+h/2,z,{metalness:.25});m.rotation.y=Math.PI/4;
  const p=new T.Vector3(-dir.z,0,dir.x).normalize(),ang=Math.atan2(p.x,p.z);[[h-.7,2.8],[h-1.8,2.1]].forEach(([y,w])=>{const a=add(new T.BoxGeometry(.14,.14,w),0x8a9893,x,y,z);a.rotation.y=ang});
  return[-1.3,1.3].map(o=>new T.Vector3(x+p.x*o,h-.85,z+p.z*o))};
 const wires=tops=>{const paths=[[],[]];for(let i=0;i<tops.length-1;i++)for(let k=0;k<2;k++){const a=tops[i][k],b=tops[i+1][k],m=a.clone().lerp(b,.5);m.y-=.9;add(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),16,.035,5),0x2e3a37,0,0,0);paths[k].push(a,m);if(i===tops.length-2)paths[k].push(b)}return paths[0]};
 const run=(pts,h)=>{const tops=pts.map((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)];return tower(p[0],p[1],h,new T.Vector3(q[0]-o[0],0,q[1]-o[1]).normalize())});return wires(tops)};
 grp("line",7,8,-3.6);const mainPath=run([[2.6,-6.6],[7,-4.6],[11.8,-2.6],[16,-.6]],7.2);end();
 grp("scap",9.4,3.6,-3.6);box(2.6,.25,1.2,0x9aa8a3,9.4,1.6,-3.8);[[8.4,-4.2],[10.4,-4.2],[8.4,-3.4],[10.4,-3.4]].forEach(([x,z])=>cyl(.1,.14,1.6,0xb9c5c1,x,Y0,z,8));for(let i=0;i<4;i++)cyl(.16,.16,.6,0x7f9a93,8.5+i*.6,1.85,-3.8,10);end();
 grp("tie",14,8.2,-13.4);const tiePath=run([[2.6,-10.4],[9,-12.6],[16,-14.6],[25,-17.4]],7.4);add(new T.CylinderGeometry(.06,.06,2.2,6),0x8a9893,27,1.2,-17);const sg=box(1.6,.9,.08,0xd9480f,27,1.7,-17);sg.rotation.y=-.3;end();
 grp("hvdc",23,5.6,-3);box(6,3.2,4,0xd6dbd8,23,Y0,-3);box(6.2,.3,4.2,0xa9b6b2,23,3.3,-3);box(2.4,2,3,0xc6cecb,19.4,Y0,-3);
 for(let i=0;i<3;i++)box(.9,1.2,.9,0x4d625d,20.2+i*1.5,Y0,.6,{metalness:.2});[25.8,27.6].forEach(x=>{cyl(.1,.14,4,0x8a9893,x,Y0,-6.4,6);box(1.6,.12,.12,0x8a9893,x,4,-6.4)});
 add(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(24,3.2,-5),new T.Vector3(25.8,3.8,-6.4),new T.Vector3(27.6,3.8,-6.4),new T.Vector3(29.4,3.4,-6.6)]),20,.05,5),0x2e3a37,0,0,0);end();
 /* load */
 grp("dist",16,3.2,-.2);box(3.2,.1,2.6,0xcfcfc6,16,Y0,-.2);for(let i=0;i<2;i++)box(.8,1,.8,0x6b7f7a,15.3+i*1.4,Y0,-.2);[[13.4,1.8],[11.6,3.4]].forEach(([x,z])=>cyl(.07,.09,2.6,0x8a7a64,x,Y0,z,6));end();
 grp("load",15,9,7);
 [[12,5,2,4.2,0xe9ece7],[14.6,5,2.2,6.5,0xcfe2dd],[17.2,4.6,2,3.2,0xe2e6e0],[12.4,8.4,2.4,2.4,0xd9e4e0],[15.2,8.6,2.2,4.8,0xeef0ec],[18,8.4,2.2,2.8,0xbfd8d1],[19.6,5,1.6,5.4,0xe5e9e4],[21.6,8,2,3.8,0xdce6e2],[22,4.6,1.8,6,0xcfe2dd]].forEach(([x,z,w,h,c])=>{box(w,h,w,c,x,Y0,z,{emissive:0xffc98a,emissiveIntensity:.05});box(w*.6,.25,w*.6,0xb9c4bf,x,h+Y0,z)});end();
 grp("dc",7.5,4,10);box(6,1.8,3.6,0xdfe3e0,7.5,Y0,10);for(let i=0;i<5;i++)box(.8,.45,.8,0x9aa8a3,5.3+i*1.1,1.9,10);box(1.6,1.4,1.2,0x6b7f7a,3.4,Y0,10,{metalness:.2});end();
 /* inverter-based */
 grp("solar",-15,4.2,8);for(let r=0;r<5;r++)for(let c=0;c<6;c++){const p=box(1.5,.06,.95,0x1f4f73,-20+c*1.9,1.1,4.4+r*1.6,{metalness:.35,roughness:.4});p.rotation.x=-.45;box(.08,.9,.08,0x8a9893,-20+c*1.9,Y0,4.4+r*1.6)}box(1.2,1,.9,0x5f7571,-8.6,Y0,5.6,{metalness:.2});
 const colC=new T.CatmullRomCurve3([[-8,4.6],[-7,1.6],[-6,-1.4],[-5.6,-4.4]].map(([x,z])=>new T.Vector3(x-DX,2.9,z)));
 [[-8,4.6],[-7,1.6]].forEach(([x,z])=>cyl(.07,.09,3,0x8a7a64,x,Y0,z,6));{const c2=new T.CatmullRomCurve3(colC.points.map(p=>p.clone().setX(p.x+DX)));add(new T.TubeGeometry(c2,40,.03,5),0x2e3a37,0,0,0)}end();
 const blades=[];
 grp("wind",-6,9.5,15);[[-11,16.4],[-6,13.6],[-1.6,17]].forEach(([x,z])=>{cyl(.14,.3,8,0xf3f4f1,x,Y0,z,10);box(.5,.5,1.2,0xf3f4f1,x,8.1,z-.3);const hub=new T.Group();hub.position.set(x,8.35,z+.35);cur.add(hub);
  for(let k=0;k<3;k++){const b=new T.Mesh(new T.BoxGeometry(.22,3.4,.06),mat(0xf6f7f4));b.geometry.translate(0,1.7,0);b.rotation.z=k*2*Math.PI/3;b.castShadow=true;b.userData.k="wind";meshes.push(b);hub.add(b)}blades.push(hub)});end();
 grp("bess",0,3,9);for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(2.2,1.1,.9,0xf0f1ee,-2.4+i*2.4,Y0,8+j*1.6);box(1,.9,1,0x5f7571,3.2,Y0,8.8,{metalness:.2});end();
 /* energized flow */
 const off=v=>new T.Vector3(v[0]-DX,v[1],v[2]);
 const genC=new T.CatmullRomCurve3([[-12,2.5,-7.5],[-9.8,2.5,-7.5],[-8.2,3.5,-7.5],[-6,3.7,-7.5],[-2.5,3.7,-7.5],[1.6,3.7,-6.6]].map(off));
 const sh=p=>p.map(v=>v.clone().setX(v.x-DX));
 const flows=[[genC,6],[new T.CatmullRomCurve3(sh(mainPath)),9],[new T.CatmullRomCurve3(sh(tiePath)),9],[colC,5]];
 const fm=new T.MeshBasicMaterial({color:0xff7a3d}),fg=new T.SphereGeometry(.17,10,8),dots=[];
 flows.forEach(([c,n])=>{for(let i=0;i<n;i++){const s=new T.Mesh(fg,fm);sc.add(s);dots.push({c,o:i/n,s})}});
 /* map world: real state outlines when the outline file loads, tiles otherwise */
 const mapG=new T.Group();mapG.position.x=MX;sc.add(mapG);
 const mp=new T.Mesh(new T.BoxGeometry(56,2.4,38),mat(0x1d3238));mp.position.y=-2.1;mp.receiveShadow=true;mapG.add(mp);
 const states=[],rc={};
 const addRc=(ids,x,z)=>ids.forEach(id=>(rc[id]=rc[id]||[]).push(new T.Vector3(x+MX,0,z)));
 const real=(()=>{try{
  const topo=window.Datamap&&window.Datamap.prototype&&window.Datamap.prototype.usaTopo;if(!topo||typeof topo!=="object"||!window.topojson)return false;
  const obj=topo.objects.usa||topo.objects[Object.keys(topo.objects)[0]];const fc=topojson.feature(topo,obj);if(!fc.features||fc.features.length<40)return false;
  const alb=o=>{const r=Math.PI/180,n=(Math.sin(o.p1*r)+Math.sin(o.p2*r))/2,C=Math.cos(o.p1*r)**2+2*n*Math.sin(o.p1*r),rho0=Math.sqrt(C-2*n*Math.sin(o.lat0*r))/n;return(lon,lat)=>{const t=n*(lon-o.lon0)*r,rho=Math.sqrt(Math.max(0,C-2*n*Math.sin(lat*r)))/n;return[rho*Math.sin(t),rho0-rho*Math.cos(t)]}};
  const P={L:alb({lon0:-96,lat0:38,p1:29.5,p2:45.5}),AK:alb({lon0:-154,lat0:58,p1:55,p2:65}),HI:alb({lon0:-157,lat0:20,p1:8,p2:18})};
  const rings=f=>!f.geometry?[]:f.geometry.type==="Polygon"?[f.geometry.coordinates]:f.geometry.type==="MultiPolygon"?f.geometry.coordinates:[];
  const feats=fc.features.map(f=>{const st=String(f.id||(f.properties&&(f.properties.postal||f.properties.code))||"");const g=st==="AK"||st==="HI"?st:"L";
   return{st,g,polys:rings(f).map(poly=>poly.map(ring=>ring.map(([lon,lat])=>P[g](lon>0?lon-360:lon,lat))))}});
  const B={};feats.forEach(f=>f.polys.forEach(p=>p.forEach(r=>r.forEach(([x,y])=>{const b=B[f.g]=B[f.g]||[1e9,1e9,-1e9,-1e9];b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}))));
  if(!B.L)return false;
  const fit=(g,w,cx,cz)=>{const b=B[g],s=w/(b[2]-b[0]),mx=(b[0]+b[2])/2,my=(b[1]+b[3])/2;return([x,y])=>[(x-mx)*s+cx,(y-my)*s-cz]};
  const F={L:fit("L",48,0,0),AK:B.AK?fit("AK",9,-19,12.5):null,HI:B.HI?fit("HI",4.5,-10.5,15):null};
  const bm=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.4});
  feats.forEach(f=>{const fn=F[f.g];if(!fn||!f.polys.length)return;const key=D.states[f.st]||"",ids=key?key.split("+"):[],m=ids[0];
   const shapes=[];let cx=0,cz=0,cnt=0;
   f.polys.forEach(poly=>{const pts=poly.map(r=>r.map(p=>{const q=fn(p);return new T.Vector2(q[0],q[1])}));if(pts[0].length<3)return;const sh=new T.Shape(pts[0]);pts.slice(1).forEach(h=>sh.holes.push(new T.Path(h)));shapes.push(sh);pts[0].forEach(v=>{cx+=v.x;cz-=v.y;cnt++})});
   if(!shapes.length)return;
   const me=new T.Mesh(new T.ExtrudeGeometry(shapes,{depth:1,bevelEnabled:false}),mat(0x2b4148,{roughness:.6}));me.rotation.x=-Math.PI/2;me.position.y=-.9;me.castShadow=me.receiveShadow=true;
   f.polys.forEach(poly=>{me.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(poly[0].map(p=>{const q=fn(p);return new T.Vector3(q[0],q[1],1.003)})),bm))});
   mapG.add(me);cx/=cnt;cz/=cnt;const o={mesh:me,ax:"z",ids,ic:m?R(m).ic:null,st:f.st};states.push(o);
   if(m){me.userData={reg:m,ic:o.ic,st:f.st};meshes.push(me);addRc(ids,cx,cz)}});
  return states.length>40}catch(e){return false}})();
 if(!real){states.length=0;const TS=3.8,tg=new T.BoxGeometry(3.3,1,3.3);tg.translate(0,.5,0);
  Object.entries(TILE).forEach(([st,[cx,cy]])=>{const key=D.states[st]||"",ids=key?key.split("+"):[],m=ids[0];const x=(cx-5.5)*TS,z=(cy-3.5)*TS;
   const t=new T.Mesh(tg,mat(0x2b4148,{roughness:.55}));t.position.set(x,-.9,z);t.castShadow=t.receiveShadow=true;mapG.add(t);
   const o={mesh:t,ax:"y",ids,ic:m?R(m).ic:null,st};states.push(o);if(m){t.userData={reg:m,ic:o.ic,st};meshes.push(t);addRc(ids,x,z)}})}
 const cen=id=>{const a=rc[id]||[];const v=new T.Vector3();a.forEach(p=>v.add(p));return a.length?v.multiplyScalar(1/a.length):new T.Vector3(MX,0,0)};
 const icC={};ICORD.forEach(([ic,ids])=>{const v=new T.Vector3();let n=0;ids.forEach(id=>(rc[id]||[]).forEach(p=>{v.add(p);n++}));icC[ic]=n?v.multiplyScalar(1/n):new T.Vector3(MX,0,0)});
 const icCol={},regCol={},regMut={},dimC=new T.Color(0x22343a),wht=new T.Color(0xffffff);
 ICORD.forEach(([ic])=>icCol[ic]=new T.Color(HL[ic].c));RORD.forEach(id=>{regCol[id]=new T.Color(col(id)).lerp(wht,.18);regMut[id]=regCol[id].clone().lerp(dimC,.6)});
 /* labels */
 ITEMS.forEach(it=>addLabel("eq",`<span>${esc(it.n)}</span><i></i>`,G[it.k].a,["equip"],"item",it.k));
 RORD.forEach(id=>{addLabel("reg",`<span>${esc(R(id).name)}</span>`,cen(id).clone().setY(4.4),["region","spot","cal"],"region",id);LB[LB.length-1].rid=id});
 ICORD.forEach(([ic])=>addLabel("ic",`<span><b>${HL[ic].n}</b><br>${esc(D.ic[ic].body)}</span>`,icC[ic].clone().setY(4.6),["start","grid"],"ic",ic));
 addLabel("home",`<span>By equipment<small>Fly into the grid model</small></span>`,new T.Vector3(-DX,15,0),["start"],"go","equip");
 /* camera rig */
 const C={x:0,y:2,z:0,r:150,th:0,ph:.42},v3=new T.Vector3();let tw=null,drag=null,moved=0,vis=true,last=performance.now(),idle=true;
 const fly=(to,ms=1400)=>{const f={...C},t={...C,...to};let d=t.th-f.th;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;t.th=f.th+d;tw={f,t,t0:performance.now(),ms:reduce?1:ms}};
 const size=()=>{const w=innerWidth,h=innerHeight;rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};addEventListener("resize",size);size();
 const ray=new T.Raycaster(),pm=new T.Vector2();
 const pick=e=>{pm.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(pm,cam);const h=ray.intersectObjects(meshes,false)[0];return h&&h.object.userData};
 cv.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,th:C.th,ph:C.ph};moved=0;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener("pointermove",e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>4){tw=null;idle=false;C.th=drag.th-dx*.006;C.ph=Math.min(1.35,Math.max(.12,drag.ph+dy*.004))}}else{const u=pick(e);cv.style.cursor=u&&(u.k||u.reg)?"pointer":"grab"}});
 cv.addEventListener("pointerup",e=>{if(drag&&moved<5){const u=pick(e);if(u&&u.k)openItem(u.k);else if(u&&u.reg)pickState(u)}drag=null});
 document.addEventListener("visibilitychange",()=>{vis=!document.hidden});
 const hemiTarget=new T.Color(0xcfe8ff),hemiBase=new T.Color(0xcfe8ff);
 function frame(now){requestAnimationFrame(frame);if(!vis)return;const dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;
  if(tw){const k=Math.min(1,(now-tw.t0)/tw.ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;for(const key in C)C[key]=tw.f[key]+(tw.t[key]-tw.f[key])*e;if(k>=1)tw=null}
  else if(idle&&!reduce&&["start","cases","sources"].includes(S.view))C.th+=dt*.03;
  cam.position.set(C.x+C.r*Math.cos(C.ph)*Math.sin(C.th),C.y+C.r*Math.sin(C.ph),C.z+C.r*Math.cos(C.ph)*Math.cos(C.th));cam.lookAt(C.x,C.y,C.z);
  if(!reduce){blades.forEach(b=>b.rotation.z=t*1.4);dots.forEach(d=>d.s.position.copy(d.c.getPointAt((d.o+t*.09)%1)))}else dots.forEach(d=>d.s.position.copy(d.c.getPointAt(d.o)));
  const v=S.view,kk=Math.min(1,dt*4),kh=Math.min(1,dt*5);
  states.forEach(o=>{let h=.5,c=dimC;
   if(!o.ic&&o.st!=="HI"&&o.st!=="AK"&&v==="grid"){c=icCol.east;h=.8}
   if(o.ic){const inR=o.ids.includes(S.region),inI=o.ic===S.ic;
    if(v==="start"||v==="cases"||v==="sources"){c=icCol[o.ic];h=1.1}
    else if(v==="grid"){c=icCol[o.ic];h=o.ic===(S.hov||S.ic)?2.1:.8}
    else if(v==="region"){c=inI?regCol[o.ids[0]]:dimC;h=inI?(o.ids.includes(S.hovR||S.region)?2.6:1.2):.4}
    else{c=inR?regCol[S.region]:(inI?regMut[o.ids[0]]:dimC);h=inR?3.2:(inI?1:.4)}}
   const sc2=o.mesh.scale;if(o.ax==="z")sc2.z+=(h-sc2.z)*kh;else sc2.y+=(h-sc2.y)*kh;o.mesh.material.color.lerp(c,kk)});
  hemi.color.lerp(hemiTarget,Math.min(1,dt*2));
  rd.render(sc,cam);
  const w=innerWidth,hh=innerHeight;
  LB.forEach(l=>{if(!l.views.includes(S.view)||(l.rid&&R(l.rid).ic!==S.ic)){l.el.style.display="none";return}v3.copy(l.pos).project(cam);if(v3.z>1||Math.abs(v3.x)>1.1||Math.abs(v3.y)>1.1){l.el.style.display="none";return}l.el.style.display="";l.el.style.transform=`translate(${(v3.x*.5+.5)*w}px,${(-v3.y*.5+.5)*hh}px) translate(-50%,-100%)`})}
 requestAnimationFrame(frame);
 return{
  fly,G,cen,icC,DX,MX,C,stopIdle(){idle=false},startIdle(){idle=true},
  select(k){meshes.forEach(m=>{if(!m.userData.k)return;const on=Array.isArray(k)?k.includes(m.userData.k):m.userData.k===k;const M=m.material,em=on?null:(m.userData.em0||null);if(M.emissiveMap!==em){M.emissiveMap=em;M.needsUpdate=true}M.emissive.setHex(on?0xff5a1f:m.userData.e0);M.emissiveIntensity=on?.35:m.userData.ei0})},
  theme(c){const cc=new T.Color(c);hemiTarget.copy(hemiBase).lerp(cc,.35);ring.forEach(m=>m.material.color.copy(cc))}}}

/* ---------- highlights (public figures, with their source) ---------- */
const HL={
 east:{n:"Eastern",c:"#4f9be8",big:"Largest",bl:"of North America's two major AC grids: central Canada to the Atlantic, south to Florida, west to the Great Plains",f:["Tied to the Western grid and to Texas only through DC ties","Five of the regions in this atlas sit on it: PJM, MISO, SPP East, NYISO and ISO-NE"],src:"Wikipedia, Eastern Interconnection"},
 texas:{n:"Texas",c:"#ef5b5b",big:"27M+",bl:"customers, about 90% of Texas electric load, on one grid run by ERCOT",f:["Record hourly peak of 91.1 GW on July 22, 2026","Linked to its neighbours only by DC ties"],src:"ERCOT fact sheet; EIA, Aug 2026"},
 west:{n:"Western",c:"#f0a73c",big:"1.8M sq mi",bl:"across all or part of 14 states, British Columbia, Alberta and northern Baja California",f:["Serves over 80 million people","About 136,000 miles of transmission"],src:"WECC, State of the Interconnection"}};
const RHL={
 pjm:{big:"1927",bl:"the year three utilities formed PJM, the world's first continuing power pool",f:["67+ million people in all or parts of 13 states and D.C.","88,333 miles of transmission and 182,036 MW of generation at the end of 2024"],src:"PJM history page; PJM 2024 annual report"},
 miso:{big:"15 + 1",bl:"15 US states and Manitoba: the largest footprint of any North American RTO",f:["About 45 million people served","77,000 miles of lines; record demand 127.1 GW on July 20, 2011"],src:"MISO presentations to state legislatures, 2024"},
 spp:{big:"2 grids",bl:"first RTO operating in both the Eastern and Western Interconnections, since April 1, 2026",f:["Founded in 1941 by 11 utilities to support the WWII effort","Now 732,000 square miles, all or part of 17 states, 20 million people"],src:"SPP news release, Oct 2024; POWER Magazine"},
 nyiso:{big:"1965",bl:"the Northeast Blackout that led to the New York Power Pool, NYISO's predecessor",f:["Took control of New York's grid on December 1, 1999","Dispatches power over about 11,000 miles of high-voltage lines"],src:"FERC; NYISO FAQ"},
 isone:{big:"28 GW",bl:"New England's all-time peak load, set in summer 2006",f:["Created as an ISO by FERC in 1997, designated an RTO in 2005","Largely spared in the August 2003 blackout"],src:"FERC; ISO-NE history"},
 ercot:{big:"91.1 GW",bl:"record hourly peak load, July 22, 2026, 6% above the 2023 record",f:["More than 27 million customers, about 90% of Texas load","Its own grid: the SSWG cases are the interconnection-wide cases"],src:"EIA, Aug 3, 2026; ERCOT 2025 annual report"},
 caiso:{big:"32M",bl:"consumers served, about 80% of California's demand",f:["Runs the Western Energy Imbalance Market, launched in 2014","15,824 MW of batteries installed as of March 1, 2026"],src:"CAISO key statistics, 2026"},
 wecc:{big:"136,000 mi",bl:"of transmission lines across the Western Interconnection",f:["Regional Entity for the whole West since 2007","Data flows owner → TP or PC → Area Coordinator → WECC staff"],src:"WECC"}};

/* ---------- snaps, content and drawer ---------- */
const SNAPS=[...document.querySelectorAll(".snap")].map(s=>s.id);
const ROLEITEMS={to:["line","bus","brk","xfmr","pst","cap","statcom","reactor","scap","tie","hvdc","load","dist","dc"],go:["gen","nuke","hydro","ss","xfmr"],ic:["wind","solar","bess","xfmr"]};
const first=s=>String(s||"").split(/(?<=\.)\s/)[0];
const seriesOffs=(r,s)=>s.kind==="matrix"?s.years:r.id==="ercot"?["+1","+2","+4","+7"]:r.id==="wecc"?["+1","+6","+11"]:r.id==="caiso"?["0","+1","+10"]:["+1","+2","+5","+10"];
const icIds=ic=>ICORD.find(x=>x[0]===ic)[1];

function rGrid(){
 $("#gridCards").innerHTML=ICORD.map(([ic,ids])=>{const h=HL[ic];return `<article class="wcard ${S.ic===ic?"cur":""}" style="--wc:${h.c}" data-hic="${ic}">
 <button class="wmain" data-act="icgo" data-id="${ic}" aria-label="${h.n} grid, ${esc(D.ic[ic].body)}: open its regions"><span class="tag">${h.n} Interconnection</span><h3>${esc(D.ic[ic].body)}</h3><span class="stat">${esc(h.big)}</span></button>
 <p>${esc(h.bl)}</p><div class="chips">${ids.map(id=>`<button class="chip" data-act="rgo" data-id="${id}"><span class="dot" style="background:${col(id)}"></span>${esc(R(id).name)}</button>`).join("")}</div>
 <p class="src" style="margin:10px 0 0">Source: ${esc(h.src)}</p></article>`}).join("")}
function rSub(){const ids=icIds(S.ic),h=HL[S.ic];
 $("#regHead").innerHTML=`<p class="kick"><span class="dot" style="background:${h.c}"></span>${h.n} grid · ${esc(D.ic[S.ic].body)}</p><h2>${ids.length>1?`${ids.length} regions on the ${h.n} grid`:"One region runs this grid"}</h2><p class="mut sm">${esc(h.f[0])}. Pick a card for its spotlight, or <a href="#grid">change grid</a>.</p>`;
 $("#regCards").innerHTML=ids.map(id=>{const r=R(id),d=depth(r);return `<article class="wcard ${S.region===id?"cur":""}" style="--wc:${col(id)}" data-hr="${id}">
 <button class="wmain" data-act="rgo" data-id="${id}" aria-label="${esc(r.name)} spotlight"><span class="tag">${esc(r.kind)}</span><h3>${esc(r.name)}</h3></button>
 <p>${esc(r.full)}. ${esc(r.foot)}.</p>
 <div class="dep" aria-hidden="true"><i style="width:${100*d.deep/d.total}%;background:${col(id)}"></i><i style="width:${100*d.outline/d.total}%;background:rgba(255,122,61,.6)"></i></div>
 <p class="src" style="margin:0 0 8px">${d.deep} of ${d.total} questions traced · ${d.outline} outline</p><span class="go">Spotlight →</span></article>`}).join("")}
function rSpot(){const r=R(S.region),d=depth(r),x=RHL[r.id];
 $("#spotCol").innerHTML=`<p class="kick"><span class="dot" style="background:${col(r.id)}"></span>${esc(r.full)}</p><h2>${esc(r.name)}</h2>
 <div class="big">${esc(x.big)}</div><p class="sm mut">${esc(x.bl)}</p>
 <ul class="facts">${x.f.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
 <p class="sm" style="margin-top:12px"><span class="tag">${d.deep}/${d.total} questions traced</span> <b>Watch out.</b> ${esc(first(r.watch))}</p>
 <div class="row"><button class="btn" data-act="open" data-id="region">Region details</button><a class="btn g" href="#role">Your route</a></div><p class="src" style="margin-top:12px">Highlights: ${esc(x.src)}</p>`}
function rRole(){const r=R(S.region),steps=r.path[S.role]||[];
 $("#roleCol").innerHTML=`<p class="kick">Your route in ${esc(r.name)}</p><h2>I am a…</h2>
 <div class="chips">${["to","go","ic"].map(k=>`<button class="chip" data-act="role" data-id="${k}" aria-pressed="${S.role===k}">${ROLEN[k]}</button>`).join("")}</div>
 <div class="steps">${steps.map((s,i)=>`<button class="st" data-act="open" data-id="route" data-i="${i}"><div><b>${esc(s.t)}</b><span>${esc(s.w)}</span></div></button>`).join("")||'<p class="mut sm">No route captured for this role yet.</p>'}</div>
 <div class="row"><button class="btn" data-act="open" data-id="route">Full route</button><a class="btn g" href="#equip">Equipment</a></div>`}
function rEquip(){const r=R(S.region),it=IT(S.item),rules=(r.eq&&r.eq[it.eq])||[];
 $("#equipCol").innerHTML=`<p class="kick">${esc(it.g)} · modeled as ${esc(EQN(it.eq))}</p><h2>${esc(it.n)}</h2><p class="mut sm">${esc(it.note)}</p>
 <div class="sel"><button class="btn g" data-act="step" data-id="-1" aria-label="Previous equipment">‹</button><select id="itemSel" aria-label="Equipment">${IGROUPS.map(g=>`<optgroup label="${esc(g)}">${ITEMS.filter(i=>i.g===g).map(i=>`<option value="${i.k}" ${i.k===S.item?"selected":""}>${esc(i.n)}</option>`).join("")}</optgroup>`).join("")}</select><button class="btn g" data-act="step" data-id="1" aria-label="Next equipment">›</button></div>
 ${rules.length?`<ul class="rules sm">${rules.slice(0,2).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:`<p class="sm" style="margin-top:12px"><b style="color:#ffb08a">Not captured yet for ${esc(r.name)}.</b> The drawer lists the data to prepare.</p>`}
 <div class="row"><button class="btn" data-act="open" data-id="equip">${rules.length?`All ${rules.length} ${esc(r.name)} rules`:"Data to prepare"}</button><label class="sm mut" style="display:flex;gap:8px;align-items:center">Rules for <select id="eqReg" style="width:auto">${RORD.map(id=>`<option value="${id}" ${id===S.region?"selected":""}>${esc(R(id).name)}</option>`).join("")}</select></label></div>`}
function verdicts(){const r=R(S.region);return projectVerdicts(r,SERIES[r.id])}
function rCases(){const r=R(S.region),s=SERIES[r.id],Y=state.seriesYear,offs=seriesOffs(r,s),v=verdicts(),f=v.find(x=>x.cls==="good"||x.cls==="warn");
 const fy=f?parseInt(f.label):null;
 $("#casesCol").innerHTML=`<p class="kick">${esc(r.name)} · ${Y} series</p><h2>Will your project make the cases?</h2>
 <div class="yrs">${offs.map(o=>{const y=Y+parseInt(o);return `<div class="yr ${fy===y?"in":""}"><i></i><b>${y}</b><span>Year ${esc(o)}</span></div>`}).join("")}</div>
 <div class="row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;align-items:end">
 <div><label class="f" for="pD">In service</label><input type="date" id="pD" value="${esc(state.proj.date)}"></div>
 <div><label class="f" for="pS">Status</label><select id="pS">${["Approved / committed","Executed agreement (ISA/GIA)","In service","Proposed / under study","Exploratory"].map(t=>`<option ${state.proj.status===t?"selected":""}>${t}</option>`).join("")}</select></div></div>
 <div class="verdict sm">${v.length?(f?`First case: <b>${esc(f.label)}</b>${f.cls==="warn"?", if the status gate is met":""}.`:"Misses every case in this series."):`Cutoffs by case aren't captured for ${esc(r.name)} yet.`}</div>
 <div class="row"><button class="btn" data-act="open" data-id="cases">Seasons and cutoffs</button><a class="btn g" href="#cal">Calendar</a></div>`}
function nextMs(r){const cm=new Date().getMonth()+1;return [...(r.cal||[])].map(c=>({c,k:(c.s-cm+12)%12})).sort((a,b)=>a.k-b.k)[0]}
function rCal(){const r=R(S.region),n=nextMs(r),now=new Date(),tx=100*(now.getMonth()+(now.getDate()-1)/31)/12;
 $("#calCol").innerHTML=`<p class="kick">${esc(r.name)} build calendar</p>${n?`<h2>Next: ${esc(n.c.k)}</h2><p class="mut">${MON[n.c.s-1]}${n.c.e!==n.c.s?"–"+MON[n.c.e-1]:""}. ${esc(first(n.c.t))}</p>`:`<h2>No dated milestones yet</h2><p class="mut">Not captured for ${esc(r.name)}.</p>`}
 <div class="months" aria-hidden="true"><div class="ax"></div>${MON.map((m,i)=>i%2===0?`<span class="m" style="left:${100*(i+.5)/12}%">${m}</span>`:"").join("")}${(r.cal||[]).map(c=>`<i class="ms" style="left:${100*(c.s-.5)/12}%" title="${esc(c.k)}"></i>`).join("")}<div class="td" style="left:${tx}%"><span>Today</span></div></div>
 <p class="src">${(r.cal||[]).length} milestones, schedule folded onto one year.</p>
 <div class="row"><button class="btn" data-act="open" data-id="cal">All calendars</button><a class="btn g" href="#sources">Sources</a></div>`}
function rSources(){const tot=D.regions.reduce((a,r)=>a+depth(r).deep,0),all=D.regions.length*D.topics.length;
 const rs=[...D.regions].sort((a,b)=>depth(b).deep-depth(a).deep||depth(b).outline-depth(a).outline);
 $("#srcCol").innerHTML=`<p class="kick">Coverage</p><h2>${tot} of ${all} answers trace to a source</h2>
 <div class="bars">${rs.map(r=>{const d=depth(r);return `<button class="br" data-act="region" data-id="${r.id}" aria-label="${esc(r.name)}: ${d.deep} traced, ${d.outline} outline"><b>${esc(r.name)}</b><span class="tr"><i style="width:${100*d.deep/d.total}%;background:${col(r.id)}"></i><i style="width:${100*d.outline/d.total}%;background:rgba(255,122,61,.55)"></i></span><em>${d.deep}/${d.total}</em></button>`}).join("")}</div>
 <p class="src" style="margin-top:10px">Coloured: traced · orange: outline · empty: open. Not yet covered: the non-RTO Southeast.</p>
 <div class="row"><button class="btn" data-act="open" data-id="lib">${D.docs.length} documents</button><button class="btn g" data-act="open" data-id="cmp">Compare regions</button></div>`}
function renderAll(){rGrid();rSub();rSpot();rRole();rEquip();rCases();rCal();rSources();if(D_open)openDrawer(D_open,D_i,true)}
/* drawer */
let D_open=null,D_i=0,D_ret=null;
function dRegion(r){const d=depth(r),ic=D.ic[r.ic],t=D.topics.find(x=>x.id===S.rtab);
 return [`${esc(ic.n)} Interconnection · ${esc(ic.body)}`,esc(r.name),esc(r.full)+" · "+esc(r.kind),
 `<div class="fig">${d.deep}/${d.total}</div><p class="src">traced · ${d.outline} outline · ${d.none} open</p>
 <p class="warn sm"><b>Watch out:</b> ${esc(r.watch)}</p>
 <h3>Basics</h3><table><tbody><tr><th>Footprint</th><td>${esc(r.foot)}</td></tr><tr><th>Software</th><td>${esc(r.soft)}</td></tr><tr><th>Governing document</th><td><a href="${esc(r.pc.u)}" target="_blank" rel="noopener">${esc(r.pc.t)}</a></td></tr><tr><th>Interconnection manual</th><td>${esc(ic.manual)}</td></tr></tbody></table>
 <h3>The nine questions</h3><div class="dtabs">${D.topics.map(x=>`<button class="chip" data-act="rtab" data-id="${x.id}" aria-pressed="${x.id===S.rtab}">${esc(x.n)}</button>`).join("")}</div>
 <p class="mut sm" style="margin-top:10px">${esc(t.q)} ${lvTag(r.T[t.id].lv)}</p>${answer(r,t.id)}`]}
function dRoute(r,i){const steps=r.path[S.role]||[];
 return [`Your route · ${ROLEN[S.role]}`,`${esc(r.name)} route`,`Entry point: ${esc(r.tool[S.role]||r.tool.to)}`,
 `<div class="dtabs">${["to","go","ic"].map(k=>`<button class="chip" data-act="role" data-id="${k}" aria-pressed="${S.role===k}">${ROLEN[k]}</button>`).join("")}</div>
 <h3>Steps</h3>${steps.map((s,j)=>`<div class="tl" ${j===i?'style="background:color-mix(in srgb,var(--acc) 14%,transparent)"':""}><span>${esc(s.w)}</span><div><b>${esc(s.t)}</b><div class="sm mut">${esc(s.d)}</div></div></div>`).join("")||'<p class="mut">No route captured for this role yet.</p>'}
 <h3>How NERC MOD-032 frames it</h3>${D.req.map(q=>`<div class="tl"><span>${q.id}</span><div><b>${esc(q.who)}</b><div class="sm mut">${esc(q.what)}</div></div></div>`).join("")}
 <h3>How ${esc(r.name)} stacks a case</h3>${D.layers[r.id]?`<div class="stackv">${D.layers[r.id].l.map(([n,f],k)=>`<div style="margin-inline:${k*10}px;background:color-mix(in srgb,${col(r.id)} ${34-k*6}%,transparent)"><b class="sm">${esc(n)}</b><span class="sm mut">${esc(f)}</span></div>`).join("")}</div><p class="src">Top overwrites below. ${esc(D.layers[r.id].note)}</p>`:'<p class="mut sm">Not captured yet.</p>'}`]}
function dEquip(r){const it=IT(S.item),rules=(r.eq&&r.eq[it.eq])||[],role={load:"to",gen:"go",ibr:"ic",ss:"go"}[it.eq]||"to";
 return [`${esc(it.g)} · modeled as ${esc(EQN(it.eq))}`,esc(it.n),esc(it.note),
 `<div class="dtabs">${RORD.map(id=>`<button class="chip" data-act="region" data-id="${id}" aria-pressed="${S.region===id}"><span class="dot" style="background:${col(id)}"></span>${esc(R(id).name)}</button>`).join("")}</div>
 <h3>${esc(EQN(it.eq))} rules in ${esc(r.name)}</h3>${rules.length?`<ul class="t">${rules.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${r.T.equip&&r.T.equip.src?`<p class="src">Source: ${esc(r.T.equip.src)}</p>`:""}`:`<p class="warn sm"><b>Not captured yet.</b> Don't borrow another region's rules: rating fields, IDs and netting differ.</p>`}
 <h3>Enters through</h3><p class="sm">${esc(ROLEN[role])}: ${esc(r.tool[role]||r.tool.to)}</p>
 <h3>Data to prepare</h3><ul class="t">${(FIELDS[it.eq]||[]).map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
 <h3>Rules captured per region</h3><div class="bars">${RORD.map(R).map(x=>{const n=((x.eq&&x.eq[it.eq])||[]).length;return `<div class="br"><b>${esc(x.name)}</b><span class="tr"><i style="width:${Math.min(100,n*14)}%;background:${col(x.id)}"></i></span><em>${n}</em></div>`}).join("")}</div>`]}
function dCases(r){const s=SERIES[r.id],Y=state.seriesYear,v=verdicts(),f=v.find(x=>x.cls==="good"||x.cls==="warn");let body="";
 if(s.kind==="matrix")body=`<h3>Seasons</h3><table class="stack"><thead><tr><th>Season</th><th>Cutoff and load</th><th>Why it is built</th></tr></thead><tbody>${s.seasons.map(([n,d])=>`<tr><td><b>${esc(n)}</b></td><td>${esc(d)}</td><td class="sm mut">${esc(seasonWhy(n))}</td></tr>`).join("")}</tbody></table>`;
 else if(s.kind==="list")body=`<h3>Cases in the ${Y} build</h3><div class="scroll"><table class="stack"><thead><tr><th>Horizon</th><th>Case</th><th>Cutoff</th><th>Represents</th></tr></thead><tbody>${s.rows.map(x=>`<tr><td>${esc(x[0])}</td><td><b>${esc(x[1])}</b></td><td>${esc(x[2])}</td><td>${esc(x[3])}</td></tr>`).join("")}</tbody></table></div>`;
 else if(s.kind==="rounds")body=`<h3>TPP rounds</h3>${s.rows.map(x=>`<div class="tl"><span>${esc(x[0])}</span><div><b>${esc(x[1])}</b><div class="sm mut">${esc(x[2])}</div></div></div>`).join("")}<p class="warn sm" style="margin-top:12px"><b>Open:</b> exact case names per round aren't captured.</p>`;
 else if(s.kind==="decoder"){const d=decodeWECC(S.decoder);body=`<h3>Decode a WECC case name</h3><div class="dtabs">${["28LSP1S","28HW3-OP","28HSP1-OP","33HS2","38LSP1S"].map(c=>`<button class="chip" data-act="decode" data-id="${c}" aria-pressed="${S.decoder===c}">${c}</button>`).join("")}</div>${d?`<table><tbody><tr><th>Year</th><td>${d.year}</td></tr><tr><th>Season</th><td>${d.code}, ${esc(d.season)}</td></tr><tr><th>Sequence</th><td>${esc(d.seq)}</td></tr><tr><th>Suffix</th><td>${esc(d.suffix)}${d.op?" · operating case":""}</td></tr></tbody></table>`:""}<h3>Season codes</h3>${answer(r,"cases")}`}
 else body=`<p class="warn sm"><b>Not captured yet.</b> The ${esc(r.name)} case series is a research gap.</p>`;
 return [`${esc(r.name)} · case series`,`The ${Y} series`,"Horizon years × seasons, gated by status and topology cutoff",
 `<div class="dtabs">${[2025,2026,2027,2028].map(y=>`<button class="chip" data-act="year" data-id="${y}" aria-pressed="${Y===y}">${y}</button>`).join("")}</div>
 <h3>Who builds it</h3>${LANES[r.id].map(([t,d])=>`<p class="sm"><b>${esc(t)}.</b> <span class="mut">${esc(d.replaceAll("2026 Series",Y+" Series").replaceAll("2026 build",Y+" build"))}</span></p>`).join("")}
 <h3>Horizon years</h3>${seriesOffs(r,s).map(o=>`<div class="tl"><span>${Y+parseInt(o)}</span><div class="sm mut">${esc(HORIZON_WHY[o]||"")}</div></div>`).join("")}
 ${s.note?`<p class="src" style="margin-top:10px">${esc(s.note)}</p>`:""}${body}
 ${v.length?`<h3>Your project, case by case</h3><p class="sm mut">In service ${esc(state.proj.date)} · ${esc(state.proj.status)}</p><div class="scroll" style="max-height:360px;overflow:auto"><table><thead><tr><th>Case</th><th>Cutoff</th><th>Verdict</th></tr></thead><tbody>${v.map(x=>`<tr ${x===f?'style="background:color-mix(in srgb,var(--acc) 16%,transparent)"':""}><td>${esc(x.label)}</td><td>${x.cutoff}</td><td><span class="tag ${x.cls==="good"?"":x.cls==="warn"?"o":"n"}">${esc(x.verdict)}</span></td></tr>`).join("")}</tbody></table></div>`:""}
 <h3>Topology cutoffs by builder</h3><div class="scroll"><table class="stack"><thead><tr><th>Builder</th><th>Winter</th><th>Spring</th><th>Summer</th><th>Fall</th></tr></thead><tbody>${D.cutoffs.map(c=>{const g=k=>c.d.filter(d=>d[0]===k).map(d=>MON[d[1]-1]+" "+d[2]).join(", ");return `<tr><td><b>${esc(c.who)}</b></td><td>${g("Winter")}</td><td>${g("Spring")}</td><td>${g("Summer")}</td><td>${g("Fall")}</td></tr>`}).join("")}</tbody></table></div>`]}
function dCal(r){const rows=RORD.map(R).map(x=>{const segs=[];(x.cal||[]).forEach(c=>{if(c.s<=c.e)segs.push([c.s,c.e,c]);else{segs.push([c.s,12,c]);segs.push([1,c.e,c])}});segs.sort((a,b)=>a[0]-b[0]);const L=[];segs.forEach(sg=>{let i=L.findIndex(e=>e<sg[0]);if(i<0){i=L.length;L.push(0)}L[i]=sg[1];sg.push(i)});
  return `<div class="gr"><b>${esc(x.name)}</b><div class="trk" style="height:${Math.max(1,L.length)*25}px">${segs.map(([s,e,c,i])=>`<span class="bar" style="left:${100*(s-1)/12}%;width:calc(${100*(e-s+1)/12}% - 2px);top:${i*25+1}px;background:${col(x.id)}" title="${esc(c.t)}">${esc(c.k)}</span>`).join("")}</div></div>`}).join("");
 return [`Build calendars`,`${esc(r.name)} and every region`,esc(r.calNote||"Schedules folded onto one year"),
 `<h3>${esc(r.name)} milestones</h3>${[...(r.cal||[])].sort((a,b)=>a.s-b.s).map(c=>`<div class="tl"><span>${MON[c.s-1]}${c.e!==c.s?"–"+MON[c.e-1]:""}</span><div><b>${esc(c.k)}</b><div class="sm mut">${esc(c.t)}</div></div></div>`).join("")||'<p class="mut">None captured.</p>'}
 <h3>All regions</h3><div class="scroll"><div class="gantt"><div class="gm"><div></div><div>${MON.map(m=>`<span>${m}</span>`).join("")}</div></div>${rows}</div></div>`]}
function dLib(){const docs=D.docs.filter(d=>S.lib==="all"||d.r.includes(S.lib)||d.r.includes("all"));const L={deep:"traced",outline:"outline",none:"open"};
 return [`Sources`,`${D.docs.length} documents`,"Every traced answer cites one of these. Orientation only: the ISO/RTO document and NERC MOD-032 govern.",
 `<div class="dtabs"><button class="chip" data-act="lib" data-id="all" aria-pressed="${S.lib==="all"}">All</button>${RORD.map(id=>`<button class="chip" data-act="lib" data-id="${id}" aria-pressed="${S.lib===id}">${esc(R(id).name)}</button>`).join("")}</div>
 ${docs.map(d=>`<a class="doc" href="${esc(d.u)}" target="_blank" rel="noopener"><b>${esc(d.t)}</b><small>${esc(d.k)} · ${d.r.map(x=>x==="all"?"All regions":(R(x)||{}).name||x).join(", ")}</small></a>`).join("")}
 <h3>Coverage by question</h3><div class="scroll"><table><thead><tr><th>Region</th>${D.topics.map(t=>`<th>${esc(t.n)}</th>`).join("")}</tr></thead><tbody>${RORD.map(R).map(r=>`<tr><td><b>${esc(r.name)}</b></td>${D.topics.map(t=>`<td>${L[r.T[t.id].lv]}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
 <h3>Glossary</h3><input type="search" id="gq" placeholder="Filter terms" aria-label="Filter glossary" value="${esc(S.gq)}" style="min-height:46px;width:100%;font-size:16px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:rgba(0,0,0,.3)"><table><tbody id="gloss">${gloss()}</tbody></table>
 <p class="src" style="margin-top:14px">Data verified ${esc(D.meta.verified)}. ${esc(D.meta.scope)}</p>`]}
const gloss=()=>D.glossary.filter(g=>!S.gq||(g[0]+" "+g[1]).toLowerCase().includes(S.gq.toLowerCase())).map(g=>`<tr><td><b>${esc(g[0])}</b></td><td class="sm">${esc(g[1])}</td></tr>`).join("")||'<tr><td class="mut">No matching terms.</td></tr>';
function dCmp(){const t=D.topics.find(x=>x.id===S.topic);
 return [`Compare`,`Same question, side by side`,`Up to four regions`,
 `<div class="dtabs">${RORD.map(id=>`<button class="chip" data-act="cmp" data-id="${id}" aria-pressed="${S.cmp.includes(id)}"><span class="dot" style="background:${col(id)}"></span>${esc(R(id).name)}</button>`).join("")}</div>
 <div class="dtabs" style="margin-top:8px">${D.topics.map(x=>`<button class="chip" data-act="topic" data-id="${x.id}" aria-pressed="${x.id===S.topic}">${esc(x.n)}</button>`).join("")}</div>
 <p class="mut sm" style="margin-top:10px">${esc(t.q)}</p>
 <div class="cmp">${S.cmp.map(R).map(r=>{const F=D.ratingFields[r.id];return `<div><h3 style="margin-top:0">${esc(r.name)}</h3>${lvTag(r.T[S.topic].lv)}<div style="margin-top:8px">${answer(r,S.topic)}</div><details><summary class="sm" style="min-height:44px;cursor:pointer">Rating fields</summary>${F?(F.note?`<p class="mut sm">${esc(F.note)}</p>`:F.f.map(([k,v])=>`<div class="rf"><code>${esc(k)}</code><span class="sm">${esc(v)}</span></div>`).join("")):""}</details></div>`}).join("")}</div>`]}
function openDrawer(kind,i,keep){const r=R(S.region);D_open=kind;D_i=i||0;
 const out=kind==="region"?dRegion(r):kind==="route"?dRoute(r,D_i):kind==="equip"?dEquip(r):kind==="cases"?dCases(r):kind==="cal"?dCal(r):kind==="lib"?dLib():dCmp();
 const db=$("#dBody"),y=db.scrollTop;$("#dKick").innerHTML=out[0];$("#dTitle").innerHTML=out[1];$("#dSub").innerHTML=out[2];db.innerHTML=out[3];
 const dr=$("#drawer");if(!dr.classList.contains("on")){D_ret=document.activeElement;dr.classList.add("on");["main","header","#dots","#labels"].forEach(s=>{const n=$(s);if(n)n.inert=true});dr.setAttribute("aria-hidden","false");$("#scrim").classList.add("on");db.scrollTop=0;setTimeout(()=>$("#drawer .x").focus(),60)}else if(keep)db.scrollTop=y}
function closeDrawer(){D_open=null;["main","header","#dots","#labels"].forEach(s=>{const n=$(s);if(n)n.inert=false});const dr=$("#drawer");dr.classList.remove("on");dr.setAttribute("aria-hidden","true");$("#scrim").classList.remove("on");D_ret&&D_ret.focus&&D_ret.focus()}


/* ---------- snap tracking, theme & camera ---------- */
$("#dots").innerHTML=[...document.querySelectorAll(".snap")].map(s=>`<a href="#${s.id}" data-s="${s.id}"><span>${esc(s.dataset.n)}</span><i></i></a>`).join("");
function theme(){if(!W) drawFallback();const c=["start","grid","region"].includes(S.view)?HL[S.ic].c:col(S.region);document.documentElement.style.setProperty("--acc",c);W&&W.theme(c)}
function aim(){if(!W)return;const T=THREE,v=S.view,wide=innerWidth>900,fit=innerWidth/innerHeight<1?1.45:1;let c,r,th,ph,k=0,up=false;
 const icR={east:54,west:50,texas:34};
 if(v==="start"){c=new T.Vector3(0,0,0);r=165;th=0;ph=.44;k=22}
 else if(v==="grid"){c=new T.Vector3(W.MX,0,1);r=70;th=0;ph=1.08;up=true}
 else if(v==="region"){c=W.icC[S.ic].clone();r=icR[S.ic]*1.05;th=0;ph=1.04;up=true}
 else if(v==="spot"){c=W.cen(S.region);r=S.region==="ercot"?32:40;th=.12;ph=.82;k=11}
 else if(v==="cal"){c=W.cen(S.region);r=60;th=.55;ph=.7;k=14}
 else if(v==="role"){c=new T.Vector3(-W.DX,1,0);r=82;th=.65;ph=.62;k=16}
 else if(v==="equip"){const a=W.G[S.item].a;c=a.clone().setY(a.y*.45);r=32;th=W.C.th;ph=.5;k=8}
 else if(v==="cases"){c=new T.Vector3(0,0,0);r=170;th=.35;ph=.45;k=40}
 else{c=new T.Vector3(0,0,0);r=205;th=-.45;ph=.36;k=46}
 const right=new T.Vector3(Math.cos(th),0,-Math.sin(th)),tg=c.clone();
 if(up)tg.z+=r*fit*(wide?.17:.3);else if(wide)tg.addScaledVector(right,-k);else tg.y-=r*fit*.16;
 W.fly({x:tg.x,y:tg.y,z:tg.z,r:r*fit,th,ph},1300)}
function setView(id){if(S.view===id&&W)return;S.view=id;document.body.dataset.view=id;
 document.querySelectorAll(".snap").forEach(s=>s.classList.toggle("act",s.id===id));
 document.querySelectorAll(".tabs a,#dots a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+id));
 const navCurrent=document.querySelector(".tabs a.on");if(navCurrent){const bar=navCurrent.parentElement;bar.scrollLeft=navCurrent.offsetLeft-bar.offsetLeft-(bar.offsetWidth-navCurrent.offsetWidth)/2}
 theme();
 if(W){W.select(id==="equip"?S.item:id==="role"?ROLEITEMS[S.role]:null);["start","cases","sources"].includes(id)?W.startIdle():W.stopIdle();aim()}
 labelsPressed()}
function labelsPressed(){document.querySelectorAll(".lb.eq").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===S.item));document.querySelectorAll(".lb.reg").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===S.region))}
const snapObs=new IntersectionObserver(()=>{const mid=innerHeight*.5;const hit=[...document.querySelectorAll(".snap")].find(s=>{const r=s.getBoundingClientRect();return r.top<=mid&&r.bottom>mid});if(hit&&hit.id!==S.view)setView(hit.id)},{threshold:[0,.1,.3,.52,.7,.9]});
document.querySelectorAll(".snap").forEach(s=>snapObs.observe(s));

/* ---------- state changes ---------- */
function setRegion(id){if(!R(id))return;S.region=id;S.ic=R(id).ic;$("#regSel").value=id;try{localStorage.setItem("atlasRegion",id)}catch(_){}
 renderAll();labelsPressed();theme();if(W&&["region","spot","cal","grid"].includes(S.view))aim()}
function setIC(ic){if(!HL[ic])return;S.ic=ic;if(R(S.region).ic!==ic)S.region=icIds(ic)[0];$("#regSel").value=S.region;renderAll();labelsPressed();theme();if(W&&["grid","region"].includes(S.view))aim()}
function setItem(k){S.item=k;rEquip();labelsPressed();if(D_open==="equip")openDrawer("equip",0,true);if(W){W.select(S.view==="equip"?k:S.view==="role"?ROLEITEMS[S.role]:null);if(S.view==="equip")aim()}}
function openItem(k){setItem(k);if(S.view!=="equip")document.getElementById("equip").scrollIntoView({behavior:"smooth"})}
function pickState(u){if(S.view==="start"){setIC(u.ic);document.getElementById("grid").scrollIntoView({behavior:"smooth"})}else if(S.view==="grid")setIC(u.ic);else setRegion(u.reg)}

/* ---------- events ---------- */
$("#regSel").innerHTML=ICORD.map(([ic,ids])=>`<optgroup label="${HL[ic].n} · ${esc(D.ic[ic].body)}">${ids.map(id=>`<option value="${id}">${esc(R(id).name)}</option>`).join("")}</optgroup>`).join("");
$("#regSel").addEventListener("change",e=>setRegion(e.target.value));
document.addEventListener("click",e=>{const el=e.target.closest("[data-act]");if(!el)return;const a=el.dataset.act,id=el.dataset.id;
 if(a==="region")setRegion(id);
 else if(a==="item")openItem(id);
 else if(a==="ic"){setIC(id);if(S.view==="start")document.getElementById("grid").scrollIntoView({behavior:"smooth"})}
 else if(a==="go")document.getElementById(id).scrollIntoView({behavior:"smooth"});
 else if(a==="icgo"){setIC(id);document.getElementById("region").scrollIntoView({behavior:"smooth"})}
 else if(a==="rgo"){setRegion(id);document.getElementById("spot").scrollIntoView({behavior:"smooth"})}
 else if(a==="role"){S.role=id;rRole();if(D_open==="route")openDrawer("route",0,true);W&&S.view==="role"&&W.select(ROLEITEMS[id])}
 else if(a==="step"){const i=ITEMS.findIndex(x=>x.k===S.item);setItem(ITEMS[(i+(+id)+ITEMS.length)%ITEMS.length].k)}
 else if(a==="open")openDrawer(id,+(el.dataset.i||0));
 else if(a==="close")closeDrawer();
 else if(a==="rtab"){S.rtab=id;openDrawer("region",0,true)}
 else if(a==="year"){state.seriesYear=+id;rCases();openDrawer("cases",0,true)}
 else if(a==="decode"){S.decoder=id;openDrawer("cases",0,true)}
 else if(a==="lib"){S.lib=id;openDrawer("lib",0,true)}
 else if(a==="cmp"){if(S.cmp.includes(id)){if(S.cmp.length>1)S.cmp=S.cmp.filter(x=>x!==id)}else{if(S.cmp.length>=4)S.cmp.shift();S.cmp.push(id)}openDrawer("cmp",0,true)}
 else if(a==="topic"){S.topic=id;openDrawer("cmp",0,true)}});
document.addEventListener("change",e=>{const t=e.target;
 if(t.id==="itemSel")setItem(t.value);
 if(t.id==="eqReg")setRegion(t.value);
 if(t.id==="pD"||t.id==="pS"){state.proj.date=$("#pD").value;state.proj.status=$("#pS").value;rCases();if(D_open==="cases")openDrawer("cases",0,true)}});
document.addEventListener("input",e=>{if(e.target.id==="gq"){S.gq=e.target.value;$("#gloss").innerHTML=gloss()}});
addEventListener("keydown",e=>{if(e.key==="Escape"&&D_open)closeDrawer();
 if(e.key==="Tab"&&D_open){const f=[...$("#drawer").querySelectorAll('button,a[href],input,select,[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent);if(f.length){const a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}}}});
document.addEventListener("mouseover",e=>{const c=e.target.closest("[data-hic],[data-hr]");const hic=c&&c.dataset.hic||null,hr=c&&c.dataset.hr||null;if(hic!==S.hov||hr!==S.hovR){S.hov=hic;S.hovR=hr}});
document.addEventListener("focusin",e=>{const c=e.target.closest("[data-hic],[data-hr]");S.hov=c&&c.dataset.hic||null;S.hovR=c&&c.dataset.hr||null});
addEventListener("resize",()=>{clearTimeout(aim._t);aim._t=setTimeout(aim,200)});

try{W=initWorld()}catch(err){W=null}
const fallbackStates=[];
function drawFallback(){
 for(const [el,ids] of fallbackStates){
  const region=ids.find(id=>id===S.region)||ids[0],ic=R(region)?.ic||'east';
  const active=S.view==='grid'||(S.view==='region'?!!region&&ic===S.ic:ids.includes(S.region));
  el.setAttribute('fill',active?(S.view==='grid'?HL[ic]?.c:col(region))||'#254058':'#1b3549')
 }
}
if(!W){
 document.body.classList.add('noGPU');
 const bg=document.createElement('video');bg.id='altGrid';bg.muted=true;bg.playsInline=true;bg.loop=true;bg.setAttribute('aria-hidden','true');
 bg.poster='../assets/images/grid-poster.webp';
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){bg.src='../assets/video/grid-loop.mp4';bg.autoplay=true}
 document.body.prepend(bg);
 try{
  const topo=window.Datamap.prototype.usaTopo;
  const fc=topojson.feature(topo,topo.objects.usa||Object.values(topo.objects)[0]);
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.id='altMap';svg.setAttribute('aria-hidden','true');document.body.prepend(svg);
  const rad=Math.PI/180,n=(Math.sin(29.5*rad)+Math.sin(45.5*rad))/2,C=Math.cos(29.5*rad)**2+2*n*Math.sin(29.5*rad);
  const project=([lon,lat])=>{const t=n*(lon+96)*rad,r=1250*Math.sqrt(C-2*n*Math.sin(lat*rad))/n;return [Math.round(r*Math.sin(t)), Math.round(r*Math.cos(t))].join(' ')};
  fc.features.forEach(f=>{
   const st=f.id||f.properties?.postal;
   if(['AK','HI','PR'].includes(st)||!f.geometry)return;
   const rings=f.geometry.type==='Polygon'?f.geometry.coordinates:f.geometry.coordinates.flat();
   const p=document.createElementNS(ns,'path');
   p.setAttribute('d',rings.map(r=>'M'+r.map(project).join('L')+'Z').join(''));
   p.setAttribute('stroke','#071826');p.setAttribute('stroke-width',2);svg.append(p);
   fallbackStates.push([p,(D.states[st]||'').split('+')])
  });
  const b=svg.getBBox();svg.setAttribute('viewBox',[b.x-2,b.y-2,b.width+4,b.height+4].join(' '));
 }catch{document.body.classList.add('noMap')}
}

try{const s=localStorage.getItem("atlasRegion");if(s&&R(s))S.region=s}catch(_){}
S.ic=R(S.region).ic;setRegion(S.region);
S.view="";setView(SNAPS.find(id=>location.hash==="#"+id)||"start");
}
