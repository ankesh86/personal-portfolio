// All dimensions are in miniature scene units. Local Y is up.
const templates=[], draws=[], routes=[], spouts=[], lamps=[], rotors=[], shadows=[];
let seed=70123;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(rand()*a.length)], rgb=c=>typeof c==='number'?[c>>16,(c>>8)&255,c&255]:c;
function tone(c,s){return rgb(c).map(v=>min(255,v*s))}
function tint(c,d,s){let b=rgb(d);return rgb(c).map((v,i)=>mix(v,b[i],s))}
function template(points,faces){
 let k=templates.length;templates.push({points,faces});draws.push([]);return k
}
const cube=template([[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,.5,.5],[-.5,.5,.5]],
[[0,1,2],[2,3,0],[4,7,6],[6,5,4],[0,4,5],[5,1,0],[2,6,7],[7,3,2],[1,5,6],[6,2,1],[3,7,4],[4,0,3]]);
const tri=template([[0,0,0],[1,0,0],[0,1,0]],[[0,1,2]]);
const quad=template([[-.5,0,-.5],[-.5,0,.5],[.5,0,.5],[.5,0,-.5]],[[0,1,2],[2,3,0]]);
function lathe(n,top=1,cap=true){
 let p=[],f=[];
 for(let i=0;i<n;i++){
  let x=cos(tau*i/n),z=sin(tau*i/n),a=2*i,b=(a+2)%(2*n);
  p.push([x,-.5,z],[x*top,.5,z*top]);f.push([a,a+1,b]);if(top)f.push([b,a+1,b+1]);
  if(cap&&i>0&&i<n-1){f.push([0,a,b]);if(top)f.push([1,b+1,a+1])}
 }return template(p,f)
}
const drum=lathe(10),roundTank=lathe(22),pole=lathe(6),needle=lathe(6,0), taper=lathe(10,.5),canopy=lathe(7,.32);
let at=-10,dur=1,base=0,rot=0;
function stage(t,d=1,y=0){at=t;dur=d;base=y}
function add(k,x,y,z,u,v,w,c,mat=0,detail=0){
 draws[k].push(x,y,z,...u,...v,...w,...rgb(c),mat,at,dur,base,rot,detail);
}
const sub=(a,b)=>a.map((s,i)=>s-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], scale=(a,s)=>a.map(v=>v*s),unit=a=>scale(a,1/(hypot(...a)||1));
function face(a,b,d,c,mat=0){add(tri,...a,sub(b,a),sub(d,a),[0,0,0],c,mat)}
function box(x,y,z,w,h,d,c,mat=0,a=0,detail=0){add(cube,x,y,z,[w*cos(a),0,w*sin(a)],[0,h,0],[-d*sin(a),0,d*cos(a)],c,mat,detail)}
function flat(x,y,z,w,d,c,a=0,mat=0){add(quad,x,y,z,[w*cos(a),0,w*sin(a)],[0,0,0],[-d*sin(a),0,d*cos(a)],c,mat)}
function cyl(x,y,z,r,h,c,k=drum,mat=0){add(k,x,y,z,[r,0,0],[0,h,0],[0,0,r],c,mat)}
function bar(a,b,w,c,m=0,d=w,k=cube,detail=0){
 let v=sub(b,a),u=unit(cross(v,abs(v[2])>abs(v[1])?[0,1,0]:[0,0,1])),r=unit(cross(u,v));
 add(k,...a.map((x,i)=>(x+b[i])*.5),scale(u,w),v,scale(r,d),c,m,detail)
}
function ao(x,z,w,d,h=.5,s=.65){shadows.push([x,z,w,d,h,s,at])}
function glow(x,y,z,c,r){lamps.push([x,y,z,c,r,at])}
const steel=0xa5bdc8,slate=0x445974,porcelain=0x94c9d6,brass=0xe7aa69,snow=0xf3f6f5,dark=0x25364a,warm=0xffca78,teal=0x48cbba,asphalt=0x384850;
const river=z=>-19.2+3.45*sin(.153*z+1.3)+.33*max(0,z-3)+.36*max(0,z-20);
const width=z=>1.65+ease(-20,-30,z)*3.6+ease(22,38,z)*2.5+.32*sin(z*.59);
const bank=(x,z)=>abs(x-river(z))-width(z);
const limitX=z=>58-.54*max(0,abs(z)-24)-.35*sin(z*.53)-.6*cos(.22*z);
function height(x,z){
 let m=max(ease(-19,-35,z)*(1-ease(-36,-43,z)),ease(47,58,abs(x))*.8,ease(27,39,z)*ease(18,46,-x)*.55);
 let a=sin(x*.24+z*.12)+.44*cos(.46*x-.39*z)+.29*sin(.91*x+.38*z)+.14*cos(1.53*z-.87*x);
 let h=m*(8.5+4.1*a+2.3*sin(z*.45+x*.17)+4*ease(12,-23,x));
 h*=ease(0,6,bank(x,z));
 if(x>5&&z<0)h*=.45;
 if(z> -20&&z<19&&x< -47)h*=ease(-51.6,-57.5,x);
 if(x>12&&x<23&&z> -24&&z< -19)h*=ease(-21,-24,z);

 if(z< -20)h+=ease(-19.9,-21.15,z)*3.55;
 return max(-1.2,min(h,15.3)+min(0,bank(x,z)-.55)*1.9)
}
function terrain(){
 let N=154,M=104,grid=[];
 for(let j=0;j<=M;j++){
  let row=[];grid.push(row);
  for(let i=0;i<=N;i++){
   let z=(j/M-.5)*78+(j&&j<M?(rand()-.5)*.48:0);
   let x=limitX(z)*(2*i/N-1)+(i&&i<N?(rand()-.5)*.48:0);
   let y=height(x,z);row.push([x,y+(y>.5?rand()*.48:0),z])
  }
 }
 function patch(a,b,c){
  let [x,y,z]=a.map((v,i)=>(v+b[i]+c[i])/3),d=bank(x,z),e=.46+.21*sin(x*.25-z*.3)+.13*cos(z*.77+x*.36)+.1*sin(z*.1+x*.08)+.12*rand();
  let color=tint(0x2d6558,0x89a65d,e);
  if(d<1.15)color=tint(0x82877c,0xb7b298,rand()*.5);
  if(y>.35){let u=y-1.6*sin(x*.46+z*.23)+rand()*1.2;
    color=tint(0x335653,0x8398ad,ease(2,11,u));
    color=tint(color,0xe5f4f6,ease(9.4,13.5,u));}
  face(a,b,c,tone(color,.96+rand()*.08),1)
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  let a=grid[j][i],b=grid[j+1][i],c=grid[j+1][i+1],d=grid[j][i+1];
  if(rand()<.5){patch(a,b,c);patch(c,d,a)}else{patch(b,c,d);patch(d,a,b)}
 }
 let border=[...grid[0],...grid.slice(1).map(r=>r[N]),...grid[M].slice(0,-1).reverse(),...grid.slice(1,-1).reverse().map(r=>r[0])];
 for(let i=0;i<border.length;i++){
  let a=border[i],b=border[(i+1)%border.length];
  for(let y of [-1.45,-1.6,-4.55,-4.7,-5.3]){
   let c=[a[0],y,a[2]],d=[b[0],y,b[2]],col=y===-1.6?0x52737d:y===-4.7?0x365869:y===-1.45?0x354d54:0x1a303e;
   face(a,b,c,col);face(b,d,c,col);a=c;b=d
  }
 }
 // Lower river and upper reservoir
 for(let z=-39;z<39;z+=.5){
  let y=z< -21?3.13:-.34;
  let side=(q,u)=>[river(q)+u*(width(q)+.82),y,q];
  let a=side(z,-1),b=side(z,1),c=side(z+.5,1),d=side(z+.5,-1);
  face(a,b,c,0x198fac,2);face(a,d,c,0x198fac,2)
 }
 // A natural rock sill is visible before construction.
 box(-22.34,1.42,-21.38,5.84,3.42,1.12,0x7c898b);
 for(let i=-7;i<=7;i++){
  let x=-22.35+i*.434;cyl(x,1.34,-20.99,.54,3.53+rand()*.24,0x778a8e,canopy)
 }
 for(let i=0;i<1550;i++){
  let z=rand()*77-38.5,x=river(z)+(rand()>.5?1:-1)*(width(z)+rand()*.87-.1),y=height(x,z);
  if(y>-.55)cyl(x,y+.03,z,.09+.22*rand(),.13+rand()*.36,pick([0x71857c,0x526d68,0x9a9e8c]),canopy)
 }
}
function pine(x,z,h,y=height(x,z)){
 let c=pick([0x175145,0x2a6b53,0x2d6750,0x184e47,0x487954,0x265b4d,0x467350]);
 if(y>5)c=tint(c,0x486876,.45);
 cyl(x,y+h*.4,z,h*.231,h*.68,tone(c,.8),canopy);
 cyl(x,y+h*.704,z,h*.195,h*.717,tone(c,1.14),needle);
 ao(x,z,h*.4,h*.4,h,.53)
}
function woods(){
 for(let i=0;i<10400;i++){
  let x=rand()*114-57,z=rand()*77-38.5,y=height(x,z),b=bank(x,z);
  if(abs(x)>limitX(z)-.5||y>8||y<-.05||b<.75||abs(z+21)<2&&b<6)continue;
  let outer=abs(x)>49||z< -24||z>34||b<2.3||x< -35&&z>20;
  let inner=(x< -37&&z> -3&&z<3)||(x> -11&&x< -6&&z<8&&z> -12)||(x> -2&&x<8&&z>12&&z<33)||(x>23&&z< -20)||(x>24&&z>26&&x<38)||(x>42&&z>20);
  if(!outer&&!inner)continue;
  if(x< -37&&z> -19&&z<17&&x> -53||z>11&&z<22&&x<1.3&&x> -7.5||x> -7&&x<3&&z>22&&z<32||x>12&&x<23&&z> -23&&z< -16)continue;
  if((.55*sin(x*.56+.13*z)+.47*cos(z*.67+x*.27)+.36*sin(z*.21+x*.21))<rand()-.86)continue;
  pine(x,z,(.64+rand()*1.92)*(inner?.72:1),y)
 }
}
function road(nodes,w=.77,strip=true){
 for(let i=1;i<nodes.length;i++){
  let [x,z]=nodes[i-1],[u,v]=nodes[i],d=hypot(x-u,z-v),a=Math.atan2(v-z,u-x);
  let draw=(y,W,c)=>flat((x+u)/2,y,(z+v)/2,d+.16,W,c,a);
  draw(.044,w+.19,0x93958a);draw(.057,w,asphalt);
  if(strip)for(let j=.45;j<d;j+=.99)flat(x+j*cos(a),.065,z+j*sin(a),.42,.04,0xf4dca4,a);
  if((x-river(z))*(u-river(v))<0){
   for(let s of [-1,1])box((x+u)/2-s*sin(a)*w*.51,.094,(z+v)/2+s*cos(a)*w*.51,d,.16,.055,steel,0,a)
  }
 }
}
function fields(x,z,w,d){
 for(let j=0;j<3;j++)for(let i=0;i<2;i++){
  let a=x+w*(i-.5)/2,b=z+d*(j-1)/3,c=pick([0x90a054,0xb5a25f,0x95a65c,0xa2af67,0x71965c]);
  flat(a,.022,b,w*.49,d*.32,c);
  for(let k=0;k<16;k++)flat(a+w*(k-7.5)/33,.033,b,.105,d*.32,tone(c,.83))
 }
}
function land(){
 terrain();woods();
 road([[-48,-5],[-36,-5],[-29,1],[-20,3],[-11,5],[-4,8],[9,8],[16,6],[25,4],[47,4]],1.15);
 road([[-34,-16],[-34,-7],[-37,2],[-37,14],[-36,26],[-29,29],[-14,29]]);
 road([[-15,-18],[-12,-11],[-13,-4],[-9,1],[-6,6],[-8,20],[-12,25],[-14,29]]);
 road([[-9,1],[3,-5],[13,-5],[21,-7],[28,-6],[47,-6]]);
 road([[13,-5],[13,-17],[9,-18],[-7,-19]]);
 road([[47,-18],[47,22],[27,22],[23,18],[9,18],[-6,23],[-11,25]]);
 road([[27,-20],[27,20]]);road([[6,9],[6,32],[36,32],[47,22]]);
 road([[10,25],[26,25],[26,32]]);road([[8,29],[26,29]]);
 fields(-27,33,20,6);fields(-7,-10,8,8);fields(4,-10,7,7);fields(-1,28,9,7);fields(43,28,9,6);fields(-46,22,10,8);
}
function slab(x,z,w,d,c=0x89989a){
 box(x,.065,z,w,.14,d,c);ao(x,z,w,d,.28,.36);
 flat(x,.144,z,w-.2,d-.2,tone(c,1.04))
}
function hall(x,z,w,d,h,c=0xb8c7c9,accent=0x368699){
 box(x,h*.5+.15,z,w,h,d,c);ao(x,z,w,d,h);
 box(x,h+.19,z,w+.11,.14,d+.1,tone(c,1.14));
 box(x,h*.78+.16,z,w+.024,h*.19,d+.023,accent);
 for(let j=0;j<w-.25;j+=.54){
  box(x-w*.5+.24+j,h*.77+.16,z+d*.5+.021,.39,h*.108,.026,0x344e62,3);
  if(j%1.08<.5)box(x-w*.5+.12+j,h*.46+.13,z+d*.5+.03,.056,h*.8,.05,tone(c,.75))
 }
 for(let j=0;j<w-.45;j+=1.36)box(x-w*.5+.42+j,h+.36,z,.64,.25,d*.34,steel)
}
function bush(x,y,z,h=.53){
 cyl(x,y+h*.5,z,.065,h,dark,pole);
 for(let i=.19;i<.92;i+=.21)cyl(x,y+h*i,z,.096,.042,porcelain,pole);
 cyl(x,y+h,z,.061,.11,brass,pole)
}
function transformer(x,z,r=1,ltc=false){
 let b=(u,h,v,w,d,l,c)=>box(x+r*u,.15+r*h,z+r*v,r*w,r*d,r*l,c);
 b(0,.1,0,2.1,.2,1.35,slate);b(0,.72,0,1.69,1.1,1,0x8297a3);b(0,1.31,0,1.86,.1,1.19,steel);
 for(let i=-5;i<=5;i++)for(let j of [-1,1])b(i*.14,.78,j*.58,.068,.87,.25,0x576e7f);
 for(let i of [-1,0,1])for(let j of [-1,1])bush(x+r*i*.56,.15+r*1.35,z+j*r*.275,r*(j===1?.73:1.07));
 bar([x-r*.68,.15+r*1.65,z-r*.58],[x+r*.68,.15+r*1.65,z-r*.58],.156*r,steel,0,.156*r,drum);
 if(ltc){cyl(x+.94*r,.15+r*.92,z,.26*r,1.45*r,slate);b(1.16,.8,.22,.27,.57,.42,steel)}
 ao(x,z,2*r,1.5*r,1.35*r)
}
function yard(x,z,r=1){
 slab(x,z,4.6*r,3.55*r);transformer(x-.53*r,z,.77*r);
 for(let i=-1;i<=1;i++){
  bush(x+1.2*r,.15,z+i*r*.92,.8*r);
  bar([x+.4*r,1.2*r,z+i*.43*r],[x+1.2*r,.95*r,z+i*.92*r],.04*r,steel);
 }
 for(let j=-1;j<=1;j++){
  bar([x+j*r,.15+2.26*r,z-1.3*r],[x+j*r,2.85*r,z-1.3*r],.067*r,dark);
  bar([x+j*r,2.26*r,z-1.3*r],[x-.53*r+j*r*.435,1.97*r,z-.214*r],.033*r,steel)
 }
 for(let j of [-1,1])box(x+j*r*1.99,1.48*r,z-1.3*r,.11*r,2.86*r,.11*r,steel);
 box(x,2.9*r,z-1.3*r,4.34*r,.14*r,.14*r,steel)
}
function generation(){
 stage(6,1);slab(-43,-13.6,12.9,11.5);
 for(let j=0;j<2;j++){
  let x=-46.2+j*5.1,z=-16.35;stage(6.1+j*.55,2.2);
  const radii=[2.36,2.28,1.91,1.54,1.4,1.34,1.35,1.46,1.49],levels=[.49,.8,2,3.6,5,6.25,7.15,8.28,8.45];
  for(let k=1;k<levels.length;k++){
   let r=radii[k-1],y=levels[k-1],h=levels[k]-y;
   cyl(x,y+h/2,z,r,h,k===8?0x738895:tint(0x7f949e,0xe3e5dd,k/8),lathe(40,radii[k]/r,false))
  }
  cyl(x,8.15,z,1.419,.12,0x394c56,roundTank);cyl(x,.36,z,2.17,.55,slate,roundTank);
  for(let k=0;k<24;k++)cyl(x+cos(tau*k/24)*2.25,.43,z+sin(tau*k/24)*2.25,.076,.64,snow,pole);
  ao(x,z,4,4,8.4);spouts.push([x,8.5,z,1.25,8+j*.5])
 }
 stage(7.3,1.6);
 cyl(-46.5,2.13,-10.84,1.92,3.9,0xdde2e0,roundTank);
 for(let k=0;k<7;k++){let b=PI*k/14,t=PI*(k+1)/14;
  cyl(-46.5,4.08+.93*(sin(t)+sin(b)),-10.84,1.92*cos(b),1.86*(sin(t)-sin(b)),0xe5e9eb,lathe(20,cos(t)/cos(b)))}
 ao(-46.5,-10.84,3.9,3.9,5.7);hall(-42,-11.43,4.62,2.78,2.45);
 stage(7.8,1.2);slab(-31,-8.55,6.45,8.3);
 for(let i=0;i<3;i++){
  let x=-33.25+2.1*i;stage(8+i*.35,1.4);
  hall(x,-8.05,1.85,4.3,2.44,0xb9c4c4,0xb1613c);
  cyl(x,2.7,-11.33,.48,5.15,steel,taper);cyl(x,5.12,-11.33,.269,.22,0xe5835d);
  for(let k=0;k<3;k++)bar([x-.62+k*.63,2.98,-9.2],[x-.62+k*.63,2.98,-7.62],.13,0xcbd6da,0,.13,drum);
  spouts.push([x,5.33,-11.33,.36,10])
 }
 stage(9,1.2);slab(-22.4,-21,7.9,1.9);
 box(-22.4,1.75,-21,7.62,3.75,1.2,0x9aa7a7);
 for(let i=-3;i<=3;i++){
  let x=-22.4+i*.92;
  box(x,2,-20.56,.19,4.49,1.5,steel);
  if(i!==3)bar([x+.46,3.23,-20.37],[x+.46,-.31,-18.43],.76,0xa2ebfc,2,.1)
 }
 box(-22.4,3.97,-20.96,7.9,.25,1,slate);hall(-18.2,-19.2,2.2,1.77,1.66);
 stage(10,1);slab(-43,-8.4,4.8,2.2);
 // Exposed turbine shaft, blades, armature and stator housing.
 bar([-45,1.22,-8.1],[-41,1.22,-8.1],.145,brass,0,.145,drum);
 rotors.push([0,1.22,-8.1,0,1]);rot=rotors.length;
 for(let i=0;i<5;i++)for(let j=0;j<10;j++){
  let a=tau*j/10,r=.84-i*.085,x=-44.7+i*.37;
  bar([x,1.22,-8.1],[x,1.22+r*cos(a),-8.1+r*sin(a)],.095,steel,0,.18);
 }
 rot=0;for(let i=0;i<10;i++){let x=-42.7+i*.173;bar([x,1.22,-8.1],[x+.138,1.22,-8.1],.638,i%2?0xc9863d:0xe4b47b,0,.638,roundTank)}
 for(let x of [-44.87,-43,-40.97]){
  box(x,.57,-8.1,.25,.77,1.1,slate);cyl(x,.95,-8.1,.19,.35,steel)
 }
 for(let j=-1;j<=1;j++)bar([-41,1.22,-8.1],[-40.2,1.76,-8.41+.32*j],.05,brass);
 stage(11.4,1);
 for(let j=-1;j<=1;j++)bar([-40.2,1.76,-8.41+.32*j],[-39.53+j*.43,1.76,-8.78],.036,brass);
 yard(-39,-9);stage(12.2);yard(-30,-3,.85);yard(-17,-18,.75)
}
function panel(x,y,z,w,d){
 let row=[w,0,0],col=[0,-.36*d,.94*d];
 add(quad,x,y,z,row,[0,0,0],col,0x244f91,6);
 for(let k of [-1,0,1])bar([x-w/2,y-k*.18*d,z+k*.47*d],[x+w/2,y-k*.18*d,z+k*.47*d],.025,0xa1c7df);
 for(let i=0;i<=w/.86;i++)bar([x-w/2+i*.86,y+.18*d,z-.47*d],[x-w/2+i*.86,y-.18*d,z+.47*d],.024,0x7ba4cb)
}
function renewables(){
 for(let j=0;j<9;j++)for(let i=0;i<3;i++){
  let x=-33.4+4.79*i,z=12.65+j*1.76;stage(16+.32*j+.16*i,.85);
  flat(x,.073,z,4.45,1.47,0x324c55);
  panel(x,.85,z,4.3,1.39);
  for(let m of [-1,1])box(x+1.43*m,.45,z,.081,.84,.12,steel);
  ao(x,z,4.3,1.3,1,.67)
 }
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
  let x=-51+5.98*i+j*.38,z=2.4+5.59*j+.73*i;stage(17.33+.46*i+.44*j,1.56);
  let y=height(x,z)+.05,h=6.25+rand()*.91;base=y;
  cyl(x,y+.16,z,.56,.32,steel);cyl(x,y+h/2,z,.226,h,snow,taper);
  box(x,y+h,z,.52,.5,1.16,0xe5efee);cyl(x,y+h+.33,z-.36,.093,.13,warm,pole,4);
  ao(x,z,.6,.6,h);z+=.69;y+=h;rotors.push([x,y,z,rand()*tau,0]);rot=rotors.length;
  for(let k=0;k<3;k++){
   let a=k*tau/3,blade=(r,v)=>[x+cos(a)*r-sin(a)*v,y+sin(a)*r+cos(a)*v,z];
   let pts=[blade(.06,-.079),blade(.72,-.214),blade(3.22,.012),blade(3.25,.102),blade(.79,.126),blade(.08,.093)];
   for(let l=1;l<5;l++)face(pts[0],pts[l],pts[l+1],snow,7)
  }
  rot=0;bar([x,y,z-.19],[x,y,z+.26],.226,snow,0,.226,drum)
 }
 stage(20.2);yard(-23,12,.84);yard(-41,9,.54);
 for(let j=0;j<5;j++){let z=14.1+j*2.8;box(-21.54,.6,z,.82,1.2,1.8,0xdaf0e4);box(-21.54,.84,z+.92,.74,.46,.04,teal)}
 stage(22,.87);slab(-3,17.64,8.3,7.6);
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  stage(22.4+.35*j+.2*i,.78);let x=-5.54+i*2.56,z=16.15+j*1.39;
  box(x,.78,z,2.27,1.27,1,0xd5e1df);box(x,1.19,z,2.29,.22,1.02,teal);
  for(let k=-5;k<=5;k++)box(x+k*.18,.65,z+.505,.046,.73,.026,0x899ba3);
  box(x+.87,1.42,z,.36,.13,.81,slate);ao(x,z,2.27,1,1.33)
 }
 stage(24);yard(-3,14,.78);for(let j=0;j<3;j++)box(.47,.71,16.3+1.54*j,.72,1.11,.85,teal)
}
function tower(x,z,h,a,double,terminal){
 const pt=(w,y,d=0)=>[x+w*cos(a)-d*sin(a),y,z+w*sin(a)+d*cos(a)];
 const beam=(p,q,w=.064,c=steel,detail=0)=>bar(pt(...p),pt(...q),w,c,0,w,cube,detail);
 if(terminal){
  for(let i of [-1,1])beam([i*1.4,0],[i*1.4,h],.115);
  beam([-1.53,h],[1.53,h],.14);
  for(let j=-1;j<=1;j++)beam([j,h],[j,h-.46],.09,porcelain);
  return
 }
 let ys=[0,.28,.55,.79,1],ws=[.135,.082,.047,.052,.019];
 for(let j=0;j<4;j++){
  let b=h*ys[j],t=h*ys[j+1],w=h*ws[j],p=h*ws[j+1];
  for(let s of [-1,1]){
   for(let k of [-1,1]){
    beam([s*w,b,k*w],[s*p,t,k*p],.085);
    beam([s*w,b,k*w],[-s*p,t,k*p],.044,steel,1);
    beam([s*w,b,k*w],[s*p,t,-k*p],.043,steel,1);
   }
   beam([-p,t,s*p],[p,t,s*p],.065);
  }
 }
 for(let j=0;j<(double?3:1);j++){
  let y=h*(.88-.163*j),w=h*(double?.202:.286);
  beam([-w,y],[w,y],.092);
  for(let s of [-1,1]){
   beam([s*w,y],[0,y-.124*h],.063);
   beam([s*w*.85,y],[s*w*.85,y-h*.087],.103,porcelain);
  }
  if(!double)beam([0,y],[0,y-h*.087],.088,porcelain);
 }
 beam([-.16*h,h],[h*.16,h],.068);ao(x,z,h*.2,h*.2,h*.4,.35)
}
function lineRoute(l){
 let points=[l.a,...l.path,l.b].map(p=>typeof p==='string'?[B[p].x,B[p].z]:p);
 // Individual circuit gantries, set back from the edge of the buswork.
 const terminalBays={
  'Tap':[-4.84,.27], 'Ridge':[-2.23,-2.15], 'Storage':[-2,6.51], 'Central':[6.84,-.56],
  'Central II':[6.84,2.65], 'South':[6.74,5.77]
 };
 if(terminalBays[l.id])points[l.a==='C'?0:points.length-1]=terminalBays[l.id];
 if(l.id==='Storage')points.splice(1,0,[-3.8,10]);
 if(l.id==='South')points.splice(1,0,[10.28,8.67]);
 if(l.id==='Central II')points[1]=[13.93,4.05];
 if(l.id==='Tap')points.splice(1,0,[-12.4,-1.03]);
 if(l.id==='Ridge')points.splice(1,0,[-3.74,-9.62]);
 if(l.id==='East')points[0]=[20,-12.45];
 if(l.id==='Ring')points[0]=[21,1.48];
 if(l.id==='Central')points[points.length-1]=[20.2,-.54];
 if(l.id==='Central II')points[points.length-1]=[20.4,1];
 let list=[],h={765:9.45,500:8.06,345:6.85,230:5.63,138:4.85,69:4.28,13.8:3.26}[l.kv]||3.3;
 let twin=l.style==='double',mv=l.kv<100,terminal=i=>!i||i===list.length-1;
 for(let k=1;k<points.length;k++){
  let [x,z]=points[k-1],[u,v]=points[k],n=max(points.length===2?2:1,round(hypot(x-u,z-v)/(mv?4:8.4)));
  for(let i=0;i<n;i++)list.push([mix(x,u,i/n),mix(z,v,i/n)])
 }
 list.push(points[points.length-1]);
 let angles=list.map((p,i)=>{let q=list[min(i+1,list.length-1)],s=list[max(0,i-1)];return Math.atan2(q[1]-s[1],q[0]-s[0])+PI/2});
 let route=[],right=[];
 let dt=l.id==='Central II'?1.39:l.a==='S2'||l.a==='R2'?1.1:1.84;
 function where(i,k,wire=false){
  let [x,z]=list[i],a=angles[i],end=terminal(i),y=end?h*.49:h;
  let side=mv?.56:(end?.97:h*(wire?.155:twin?.171:.243));
  let u=wire?k:twin?(k<3?-1:1):k-1,w=u*side;
  return [x+w*cos(a),mv?h-.27:end?y-(wire?0:.43):wire?h:y*(.793-(twin?.163*(k%3):0)),z+w*sin(a)]
 }
 if(l.style==='underground'){
  for(let [x,z] of [[12,22],[14,23],[23,23],[25,22]])route.push([x,.22,z]);
  routes.push([l.id,route,57,1]);return
 }
 for(let i=0;i<list.length;i++){
  let [x,z]=list[i],a=angles[i];stage(l.start+dt*.49*i/list.length,dt*.47);
  if(mv){
   cyl(x,h*.5,z,.096,h,0x86664c,pole);box(x,h-.27,z,1.47,.089,.12,0xaf9e81,0,a);
   if(i%2===0){cyl(x+.18,h-.86,z,.219,.65,steel);bush(x+.18,h-.54,z,.31)}
  }else tower(x,z,terminal(i)?h*.49:h,a,twin,terminal(i));
  if(i===0)continue;
  for(let w=mv?0:-2;w<(twin?6:3);w++){
   let wire=w<0,k=wire?(w===-2?-1:1):w,p=where(i-1,k,wire),q=where(i,k,wire),steps=mv?4:8;
   let sag=min(.107*h,hypot(p[0]-q[0],p[2]-q[2])*.081);
   let prev=p;for(let j=0;j<=steps;j++){
    let u=j/steps,P=[mix(p[0],q[0],u),mix(p[1],q[1],u)-sag*(1-(Math.cosh(1.28*(2*u-1))-1)/(Math.cosh(1.28)-1)),mix(p[2],q[2],u)];
    if(w===1)route.push(P);if(twin&&w===4)right.push(P);
    if(j){stage(l.start+dt*(.51+.39*(i-1+u)/(list.length-1)),dt*.12,P[1]);
     bar(prev,P,wire?.019:mv?.027:.037,wire?0x8aa4b6:0x364c5b,0,wire?.022:.034,cube,wire?1:0)}
    prev=P
   }
  }
 }
 routes.push([l.id,route,l.start+dt,.5]);if(twin)routes.push(['Lake 2',right,l.start+dt,.5])
}
function station(){
 stage(30,1.1);slab(1,2,12.8,9.6,0xa5afb0);
 // Each diameter has three interrupters between two buses. The two intermediate nodes are circuit taps.
 for(let j of [-1,1]){
  let z=2+j*2.42;stage(31.5,.84);
  for(let k of [-1,0,1]){
   let v=z+k*.29;bar([-4.66,1.99,v],[3.32,1.99,v],.059,steel);
   for(let i=-4;i<=3;i+=2)bush(i,1.25,v,.72)
  }
  for(let x=-4;x<=3;x+=2)box(x,.72,z,.11,1.19,.71,slate)
 }
 for(let i=0;i<4;i++){
  let x=-3.69+i*2.03;stage(32.3+i*.51,1);
  for(let j=-1;j<=1;j++){
   let z=2+j*1.46;
   box(x,.45,z,1.09,.58,.53,slate);
   for(let k of [-1,0,1]){
    let u=x+.33*k;bush(u,.78,z,.61);
    box(u,1.36,z,.18,.18,.53,steel);
    bar([u,1.41,z-.22],[u,1.41,z+.22],.062,brass);
    if(j<1){
     bar([u,1.41,z+.22],[u,1.41,z+1.24],.046,steel);
     cyl(u,1.21,z+.66,.098,.34,porcelain,pole);bar([u,1.41,z+.66],[u,2.39,z+.66],.04,brass);
     bar([u,2.39,z+.66],[u,2.39,2+(j<0?-2.9:2.9)],.035,steel)
    }
    if(j!==0)bar([u,1.41,z+.22*j],[u,1.99,2+j*2.42],.048,steel)
   }
  }
 }
 stage(35);transformer(5,1.05,1.3,true);transformer(5,3.51,1.3,true);
 for(let j=0;j<9;j++){
  let x=-4+j*.85;bush(x,.16,-1.74,.88);
  cyl(x,1.09,-1.74,.145,.28,slate);cyl(x,1.35,-1.74,.09,.21,steel)
 }
 stage(41,.72);
 for(let k=0;k<4;k++)for(let j=0;j<2;j++)for(let w=0;w<3;w++)box(-4.46+k*.41,.42+w*.389,5.38+j*.56,.339,.31,.4,0xd3dce6);
 for(let j=0;j<3;j++){
  let x=-2.42+j*.75;stage(41.47,.7);for(let k=0;k<10;k++)cyl(x,.36+k*.12,5.74,.316,.084,0xb78974);
 }
 stage(42,.75);bar([-.35,.95,5.76],[1.46,.95,5.76],.58,0x6fa6bb,0,.58,roundTank);
 for(let i=0;i<6;i++)cyl(1.8+i*.19,.8,5.65,.065,1.23,steel,pole);
 stage(42.4);hall(3.38,5.69,1.94,1.44,1.88,0xe0e5ef,0x8063b5);
 stage(42.8);for(let j=0;j<3;j++){bush(5+j*.63,.2,5.87,1.44);cyl(5+j*.63,.66,5.87,.22,.72,porcelain)}
 for(let i of [-1,1])for(let j of [-1,1]){let x=1+i*6.1,z=2+j*4.43;cyl(x,1.96,z,.056,3.86,steel,pole);box(x,3.93,z,.44,.21,.25,warm,3);glow(x,4,z,warm,.62)}
}
function network(){
 station();
 for(let [name,time] of Object.entries({N:29,J:28,E:31,R:33,S:34,Town:52,Park:52.7,Works:53.3,D:63})){
  let {x,z}=B[name];stage(time,1.12);yard(x,z,name==='J'?.63:1.25)
 }
 for(let l of lines)if(l.style!=='xf'&&l.style!=='shared')lineRoute(l);
 function local(id,nodes,start){let p=nodes.map(x=>typeof x==='string'?[B[x].x,1.54,B[x].z]:x);
  routes.push([id,p,start,.8]);stage(start-.63,.6);for(let j=1;j<p.length;j++)bar(p[j-1],p[j],.058,steel)}
 local('W_Nuclear',['W','Nuclear'],13);local('G_Gas',['G','Gas'],14);local('H_Hydro',['H','Hydro'],14);
 local('Coll_PV',['Coll',[-21.43,1,14],[-21.43,1,24]],21);
 local('P_Coll',['P','Coll'],21);local('Coll_Wind',['Coll',[-34,1,9],'Wind'],22);
 local('BatteryBus_BESS',['BatteryBus',[.4,1.4,16.4],[.4,1.4,19.7]],25);local('K_BatteryBus',['K','BatteryBus'],25);
 local('Town_Urban',['Town',[35,1.14,-9],[39,1.14,-10]],57);local('E1_Mill',['E1',[19,1,-19],[16,1,-19]],57);
 local('Works_Shop',['Works',[41,1,-1]],58);local('Homes_LV',['Homes',[19,.86,27],[20,.86,27],[20,.86,29]],59);
 for(let i of [1,2])local('D_T'+i,['D','T'+i,[34,.5,i===1?7:12],[44,.5,i===1?7:12]],65);
}
function town(){
 stage(52.5);slab(40,-1,8.8,6.65);slab(17.66,-19.5,8.41,5.55);
 for(let i=0;i<3;i++){
  stage(54.1+i*.37);hall(15.06+i*2.61,-19.66,2.2,4.2,2.63,steel,0xb0633b);
  cyl(15.12+i*2.55,1.9,-21.36,.44,3.56,slate);cyl(15.12+i*2.55,4.44,-21.36,.25,2.88,0xb85539);
  for(let k=0;k<3;k++)cyl(15.12+i*2.55,4.31+k*.56,-21.36,.256,.26,snow);
  hall(39.55+i*1.91,-1.25,1.71,4.2,1.68,steel)
 }
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  let x=30.22+i*3.47,z=-18.97+j*3.37;
  if(j===3&&i<2)continue;
  let h=(2.1+rand()*4.3)*(1+1.14*exp(-((i-2.45)**2+(j-1)**2)*.72)),w=1.44+rand()*.94,d=1.48+rand()*.82;
  stage(-10);flat(x,.086,z,3.29,3.13,0x48585e);
  stage(54.6+i*.42+j*.27,1.8);
  slab(x,z,2.9,2.85);let c=pick([0x47728d,0x55778b,0x8597a7,0x32526a,0x416272]);
  box(x,h*.5,z,w,h,d,c);ao(x,z,w,d,h);
  for(let k=.57;k<h-.3;k+=.53){
   box(x,k,z,w+.025,.063,d+.025,steel);
   for(let m=-1;m<=1;m++){
    box(x+w*m*.295,k+.23,z+d*.5+.026,w*.23,.225,.045,rand()>.34?0x91b9c9:0x293f53,rand()>.27?3:0);
    box(x+w*.5+.026,k+.23,z+d*m*.295,.05,.236,d*.235,0x7a99ad,rand()>.32?3:0)
   }
  }
  for(let u of [-1,1])for(let v of [-1,1])box(x+w*.5*u,h*.5,z+d*.5*v,.078,h,.078,steel);
  box(x,h+.065,z,w+.12,.16,d+.12,steel);
  box(x,h+.38,z,w*.58,.54,d*.68,slate);if(h>7)cyl(x,h+.99,z,.053,1.6,steel,pole);
  glow(x,h*.72,z+d*.5,0xffd099,1.63)
 }
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){
  let x=8.2+i*2.18,z=23.45+j*3.67;stage(56.65+i*.34+j*.205,.86);
  if(i===1&&j===0||i===5&&j===1)continue;
  let w=1.29+rand()*.48,h=.77+rand()*.46,d=1.63;
  box(x,h*.5,z,w,h,d,pick([0xf0d8b4,0xede6da,0x96b2b5,0xcbc9b9]));
  ao(x,z,w,d,h);let roof=pick([0x4e6476,0x925647,0x914636,0x2e4858]);
  for(let u of [-1,1]){
   add(cube,x,h+.229,z+u*.46,[w+.16,0,0],[0,.073,0],[0,-.51*u,.96],roof);
   box(x+u*.43,h*.59,z+.82,.29,.324,.04,warm,3);
   face([x+w*.5*u,h,z-.82],[x+w*.5*u,h,z+.82],[x+w*.5*u,h+.48,z],snow)
  }
  box(x,.33,z+.82,.3,.68,.048,slate);flat(x,.078,z+1.19,.53,.67,0xc7bdab);
  if((i+j)%3===0){panel(x,h+.349,z+.46,1.16,.81);box(x-w*.5,.46,z+.54,.27,.66,.426,teal)}
  if(rand()>.25)pine(x+.93,z-.7,1.2+rand(),0);glow(x,h*.55,z+.9,warm,.94)
 }
 stage(55.5);slab(25,21.95,3.55,3.12);transformer(24.11,21.55,.48,true);
 for(let i=0;i<3;i++){box(24.26+i*.75,.76,22.64,.31,1.22,.21,0xe7f1ee);box(24.26+i*.75,1.07,22.64,.32,.25,.231,teal,4)}
 for(let i=0;i<3;i++){cyl(12.67+i*.45,.9,21.014,.185,1.4,steel);bush(12.67+i*.45,1.45,21.014,.4)}
 for(let x=9;x<26;x+=4.3)for(let z of [24.86,28.83]){stage(56+x*.14);
  cyl(x,.95,z,.045,1.87,slate,pole);box(x,1.88,z,.36,.12,.24,snow,3);glow(x,1.9,z,warm,.79);
  box(x+.66,.37,z-.42,.7,.68,.5,0x528477);
  bar([x,1.6,z],[x+.94,1.02,z-1.19],.035,dark)
 }
 for(let [x,z] of [[27,4],[47,4],[27,-6],[47,-6],[22,18],[9,8],[47,22]]){
  for(let i=0;i<5;i++){let u=x-i*3;stage(57+i*.25);cyl(u,1.03,z,.045,2.05,slate,pole);glow(u,2.08,z,warm,.81);box(u,2.04,z,.34,.16,.15,warm,3)}
 }
}
function campus(){
 stage(63,.62);slab(38.16,11.59,15.85,12.72,0x647786);
 for(let i=0;i<2;i++){stage(63.44+i*.45);transformer(32.14,7.55+i*2.8,1.12,true)}
 for(let j=0;j<3;j++){
  stage(63.31+j*.53,1.42);let z=7.45+j*3.94;
  hall(39.15,z,10.35,3.15,2.23,0xc3d1db,0x286d99);
  for(let k=0;k<8;k++){
   let x=34.94+k*1.21;
   box(x,2.83,z,1.03,.59,1.88,slate);
   for(let u of [-1,1]){cyl(x,3.135,z+u*.46,.422,.091,steel);cyl(x,3.19,z+u*.46,.334,.068,dark);cyl(x,3.24,z+u*.46,.123,.074,steel)}
   box(x,1.05,z+1.586,.86,1.75,.08,0x456483);
   if(j===2){
    box(x,1.15,z+1.67,.81,1.78,.137,0x132537);
    for(let r=0;r<8;r++){box(x,.43+.19*r,z+1.75,.71,.066,.04,slate);box(x-.26,.43+.19*r,z+1.775,.083,.063,.024,teal,4)}
   }
  }
  glow(39,2,z+1.6,0x7cdeff,1.16)
 }
 stage(65);
 for(let i=0;i<5;i++){
  let z=12.39+i;box(32.18,.81,z,2.76,1.24,.82,i<2?steel:0x536f81);box(32.18,1.23,z,2.8,.24,.86,teal)
 }
 for(let i=0;i<7;i++){let z=6.85+1.54*i;box(45.11,.81,z,1.12,1.23,1.27,0xd1b174);cyl(45.38,1.65,z,.108,.71,slate)}
 stage(73.75,1.22);slab(9.68,-9.43,5.54,6.84);hall(9.68,-10,4.85,4.48,2.32,steel,0x176589);
 box(9.62,1.47,-7.62,4.3,1.42,.23,dark);
 for(let i=0;i<8;i++)for(let j=0;j<2;j++)box(7.86+i*.506,1.16+j*.66,-7.48,.453,.58,.043,0x55bddc,4);
 cyl(11.4,4.58,-11.6,.066,4.49,steel,pole);cyl(11.4,6.84,-11.6,.113,.12,0xff9574,pole,4)
}
function details(){
 stage(-10);
 for(let [x,z] of [[-43,-5],[-38,-5],[28,4],[33,4],[36,4],[41,4],[38,-6],[44,-6],[-2,8],[6,8],[11,29],[17,29],[22,29],[12,18],[16,18],[21,18],[31,22],[41,22]]){
  z+=pick([-.22,.22]);box(x,.16,z,.64,.19,.298,pick([0xe1e0d6,0xd27646,0x375984,0x869eae]));
  box(x,.305,z,.37,.12,.26,0x485c70);for(let i of [-1,1])box(x+.32,.165,z+i*.097,.039,.065,.068,warm,3)
 }
 stage(8,1);
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
  let z=-15.17+j*1.32,x=-37.5-i*.88;cyl(x,.79,z,.395,1.58,0xc3d3dd);cyl(x,1.32,z,.406,.14,0x658ea6)
 }
 for(let i=0;i<4;i++){let x=-48.56+i*.59;bar([x,.59,-9],[x,.59,-6.64],.115,steel,0,.115,drum)}
 for(let i=0;i<7;i++){let x=-33.91+i*.97;bar([x,1.83,-11.07],[x,1.83,-10.53],.135,steel,0,.135,drum)}
 stage(19.6);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
  let x=-51+5.98*i+j*.38,z=2.4+5.59*j+.73*i;
  box(x+.56,.35,z,.56,.71,.65,0xc7dfdc);
  bar([x+.56,.12,z],[-41,.12,9],.055,0x85bdb0);
 }
 stage(23);
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  let x=-5.54+i*2.56,z=16.15+j*1.39;
  for(let s of [-1,1]){box(x+.64*s,1.45,z,.58,.104,.68,steel);cyl(x+.64*s,1.53,z,.235,.065,slate)}
 }
 stage(36.8);
 for(let [u,z,x,t] of [[-4.84,.27,-3.69,-.42],[-2.23,-2.15,-1.66,-.42],[-2,6.51,-1.66,4.42],[6.84,-.56,2.4,-.42],[6.74,5.77,2.4,4.42]]){
  for(let j=-1;j<=1;j++){
   bar([u+.29*j,2.91,z],[x+.29*j,1.99,t],.038,0x708896)
  }
 }
 stage(32);
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){
  let x=3.9+i*1.01,z=-1.64+j*.63;
  bush(x,.19,z,.95);box(x,.15,z,.56,.18,.46,slate);bar([x,1.17,z],[x+.38,1.48,z],.044,brass)
 }
 stage(56);for(let x=8.2;x<=23.7;x+=2.18){
  for(let z of [24.59,28.52]){
   box(x,.16,z,.67,.18,.33,steel);box(x,.28,z,.39,.15,.31,dark);
  }
 }
 stage(57);for(let x of [15,18,21]){
  let z=26.6;box(x,.53,z,.54,.9,.46,0x4f7566)
 }
 stage(57);for(let i of [-1,0,1]){
  cyl(15.13+i*.29,2.19,24,.112,.49,steel);
  bush(15.13+i*.29,2.435,24,.27);
  for(let d=0;d<2;d++)box(16.36+i*.3,1.91+d*.23,25.37,.26,.19,.33,steel)
 }
 stage(74.6);for(let i=0;i<8;i++)for(let j=0;j<2;j++){
  let x=7.86+i*.506,y=1.16+j*.66;
  for(let b=0;b<5;b++)box(x-.17+b*.082,y-.12+.05*sin(i+b),-7.449,.057,.17+sin(i+b+j)*.09,.012,0x125981);
 }
}
function buildWorld(){
 land();generation();renewables();network();town();campus();details();
 stage(-10);
 for(let i=0;i<5200;i++){
  let z=-38+rand()*75,x=rand()*112-56,y=height(x,z);
  if(y>0.3&&y<7.8&&bank(x,z)>1.25&&abs(x)<limitX(z)-1&&(abs(x)>49||z<-24||z>33))pine(x,z,.38+rand()*1.32,y);
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  let x=29.1+i*3.48,z=25.2+j*3;
  slab(x,z,3.2,2.75,0x798680);
  hall(x,z,2.66,2.34,.98+rand()*1.94,0xa6b8b7,0x45597a);
  glow(x,1.3,z+1.32,warm,1.13)
 }
 for(let [X,Z,U,V] of [[-47,-5,-36,-5],[-35,-5,-29,1],[-29,1,-11,5],[-11,5,-4,8],[-4,8,9,8],[9,8,25,4],[25,4,47,4],[47,-18,47,22],[47,22,27,22],[27,22,23,18],[23,18,9,18],[47,-6,27,-6],[27,-18,27,20],[6,18,6,32],[6,32,36,32]]){
  let n=round(hypot(X-U,Z-V)*.61);
  for(let i=0;i<n;i++){
   let x=mix(X,U,i/n),z=mix(Z,V,i/n);
   glow(x,.51,z,0xffbf73,.71);glow(x,.28,z,0xf8ac58,1.21)
  }
 }
}
