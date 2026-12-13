"use strict";
const PI=Math.PI, tau=2*PI, {sin,cos,hypot,abs,min,max,exp,sqrt,round,floor}=Math;
const mix=(a,b,s)=>a+(b-a)*s, sat=x=>min(1,max(x,0)), smooth=x=>x*x*(3-2*x), ease=(a,b,t)=>smooth(sat((t-a)/(b-a)));
const B={}, lines=[], units={}, shunts={}, demands={};
function bus(name,x,z,kv){B[name]={x,z,kv,i:Object.keys(B).length};return name}
function branch(id,a,b,x,limit,style='line',start=28,path=[]){
 if(B[a].kv!==B[b].kv && style!=='xf')throw Error(id);
 lines.push({a,b,id,x,limit,style,start,kv:B[a].kv,path});
}
function xf(a,b,kv,dx,dz,x=.025,limit=1250){bus(b,B[a].x+dx,B[a].z+dz,kv);branch(a+'_'+b,a,b,x,limit,'xf')}
function tie(a,b,dx,dz,kv,name,cap,type='sync'){
 xf(a,b,kv,dx,dz,.035,cap*1.1);units[b]={name,cap,type,bus:b}
}
bus('W',-39,-9,345); tie('W','Nuclear',-3,-1,18,'Nuclear',740);
bus('G',-30,-3,345); tie('G','Gas',-1,-2,18,'Combined cycle',700);
bus('H',-17,-18,345); tie('H','Hydro',-1.8,-1,13.8,'Hydroelectric',350);
bus('J',-24,-5,345);bus('N',-5,-16,345);bus('E',19,-14,345);
bus('P',-23,12,345);bus('K',-3,14,345);bus('C',1,2,345);
bus('R',22,0,345);bus('S',13,13,345);
xf('P','Coll',34.5,-2,1);
tie('Coll','PV',-5,6,.8,'Photovoltaic',360,'following');
tie('Coll','Wind',-16,-5,.69,'Wind',260,'following');
xf('K','BatteryBus',34.5,-.5,2);
tie('BatteryBus','BESS',-1,1.5,.69,'Storage',200,'forming');
Object.assign(units.BESS,{mwh:800,mva:220});
units.PV.mva=380;units.Wind.mva=280;
branch('West','W','J',.066,870,'line',27,[[-32,-12]]);
branch('Gas tie','G','J',.046,750,'line',28);
branch('Northwest','W','H',.09,760,'line',28.4,[[-30,-19]]);
branch('River','H','N',.057,900,'line',29.2);
branch('Tap','J','C',.084,880,'line',29.7);
branch('Green','J','P',.08,630,'line',30);
branch('Crossing','P','K',.084,750,'line',30.7,[[-13,11]]);
branch('Storage','K','C',.061,690,'line',31.8);
branch('Ridge','N','C',.073,690,'line',32.2);
xf('N','N7',765,0,-1,.019);xf('E','E7',765,0,-1,.019);
xf('N','N5',500,0,1,.027);xf('E','E5',500,0,1,.027);
branch('Summit','N7','E7',.032,1800,'line',32.6,[[4,-21],[13,-20]]);
branch('Valley','N5','E5',.049,1100,'line',33.3);
branch('East','E','R',.052,800,'line',34);
branch('Central','C','R',.069,720,'line',34.7);
branch('Lake 1','K','S',.108,550,'double',35);
branch('Lake 2','K','S',.108,550,'shared',35);
branch('South','C','S',.071,275,'line',35.6);
branch('Ring','R','S',.096,620,'line',36.1);
xf('R','R2',230,1,.6);xf('S','S2',230,1,.4);
bus('D',30,8,230);xf('D','T1',34.5,2,-.6,.03,360);xf('D','T2',34.5,2,1,.03,360);
branch('Feed A','R2','D',.06,365,'line',63.2,[[29,1]]);
branch('Feed B','S2','D',.06,365,'line',63.9,[[22,12]]);
branch('Central II','C','R',.069,720,'line',70.1,[[11,3.8]]);
xf('E','E1',138,1.3,0);xf('R','R1',138,1,0);xf('S','S1',138,-.2,1);
bus('Town',32,-9,138);branch('Uptown','E1','Town',.09,520,'line',52);
branch('Downtown','R1','Town',.075,520,'line',52.6);
xf('Town','Urban',13.8,2,0,.021,850);
xf('E1','Mill',34.5,-1,-3,.04,450);
bus('Park',10,22,138);branch('Pines','S1','Park',.069,370,'line',53);
xf('Park','ParkMV',13.8,2,0,.04,380);
xf('R1','R69',69,1,-1);
bus('Works',36,-1,69);branch('Works tie','R69','Works',.081,240,'line',54);
xf('Works','Shop',13.8,2,0,.034,250);
bus('Homes',18,27,13.8);branch('Feeder','ParkMV','Homes',.09,22,'feeder',55);
xf('Homes','LV',.24,1,0,.009,20);units.LV={name:'Rooftop fleet',bus:'LV',cap:12,type:'following',mva:13};
bus('Plaza',25,22,13.8);branch('Cable','ParkMV','Plaza',.095,25,'underground',55.6);
Object.assign(demands,{Urban:630,Mill:355,ParkMV:260,Shop:175,LV:6,Plaza:10,T1:250,T2:250});
for(let [id,limit] of Object.entries({capacitor:60,reactor:-70,condenser:45,STATCOM:95,SVC:50}))shunts[id]={bus:'C',limit};
const buses=Object.keys(B), n=buses.length;
// Reduced nodal susceptance matrix. Angles are in radians on a 100 MVA base.
function solve(injections,enabled){
 const A=Array.from({length:n},()=>new Float64Array(n+1));
 for(let b of buses) A[B[b].i][n]=(injections[b]||0)/100;
 for(let l of lines)if(enabled(l)){
  let i=B[l.a].i,j=B[l.b].i,v=1/l.x;
  A[i][i]+=v;A[j][j]+=v;A[i][j]-=v;A[j][i]-=v;
 }
 A[0].fill(0); A[0][0]=1;
 for(let i=0;i<n;i++){
  let a=A[i],d=a[i];if(d<1e-9)throw Error('Island at '+buses[i]);
  for(let j=i;j<=n;j++)a[j]/=d;
  for(let k=0;k<n;k++)if(k!==i&&A[k][i]){let q=A[k],m=q[i];for(let j=i;j<=n;j++)q[j]-=m*a[j]}
 }
 let flows={};
 for(let l of lines)flows[l.id]=enabled(l)?100*(A[B[l.a].i][n]-A[B[l.b].i][n])/l.x:0;
 return flows
}
function model(time,ambient=false){
 const t=ambient?86:time, s=(a,b)=>ease(a,b,t),loop=ambient?1:s(4.04,2.92), phase=time*tau/90;
 const night=ambient?.5+.5*cos(phase):max(1-s(2.92,7.8),s(82,89));
 const day=1-night, sun=ambient?day:s(3,7)*(1-s(81,88));
 const ramp=ambient?1:s(65.98,69.1),cut=!ambient&&t>=77.5&&t<84.3,reinf=ambient||t>=71.9||loop>.001;
 const action=ambient?0:s(79.6,82.9)*(1-s(85,88.6));
 const energized=ambient?1:max(loop,s(37.2,39.7)), campus=ambient?500:500*loop+(100+400*ramp)*s(64.18,64.82);
 const loadLevel=(ambient?.92+.08*night:1+.14*s(41,44)-.38*s(46.9,48.7)+.24*s(50,52.5))*energized;
 let loads={},gen={},inj={},total=0;
 for(let [b,mw] of Object.entries(demands)){let p=b==='T1'||b==='T2'?campus/2:mw*loadLevel; loads[b]=p; total+=p;inj[b]=-p}
 gen.LV=energized*sun*(ambient?11:s(56,60)*11);
 gen.PV=energized*315*sun;
 gen.Wind=energized*(182+22*sin(phase*2));
 gen.BESS=energized*(ambient?120*cos(phase):-65+185*night+(200-120*night)*action);
 let remaining=total-gen.PV-gen.LV-gen.Wind-gen.BESS;
 gen.Nuclear=min(remaining*.57,698*energized);
 gen.Hydro=min(remaining*.205,285*energized);
 gen.Gas=remaining-gen.Nuclear-gen.Hydro;
 for(let [b,p] of Object.entries(gen))inj[b]=(inj[b]||0)+p;
 let f=solve(inj,l=>(l.id!=='Central'||!cut)&&(l.id!=='Central II'||reinf)&&(l.id!=='Feed A'||campus>0));
 // Scripted voltage envelope and local shunt response, independent of the DC solution.
 const dip=s(41.4,44)*(1-s(44.2,46.8)), high=s(47,48.55)*(1-s(48.8,50.8));
 const q=s(44,46.7)*(1-s(46.95,48.6)),absorb=s(48.5,50.65)*(1-s(50.7,52.6));
 const v=1-.06*dip+.041*high, vd=1-.039*ramp+.024*(ambient?1:s(71.9,73.7))-.012*(cut?1:0)+.009*action;
 const mv=campus*Math.tan(Math.acos(.97)),qibr=min(38*q,sqrt(220**2-gen.BESS**2));
 return {t,night,day,loop,cut,reinf,action,energized,campus,loads,total,gen,inj,f,v,vd,mv,qibr,q,absorb,mvar:q*250-70*absorb+qibr,frequency:60};
}
