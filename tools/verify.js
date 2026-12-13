const fs=require('fs'),path=require('path'),assert=require('assert/strict');
process.chdir(path.join(__dirname,'..'));
const s=['model','world','director','render'].map(x=>fs.readFileSync('grid/src/'+x+'.js','utf8')).join('\n');
new Function('assert',s+'\n('+verify.toString()+')()')(assert);
function verify(){
 buildWorld();
 let unique=new Set(lines.map(l=>l.id));assert.equal(unique.size,lines.length);
 for(let [id] of routes)assert(unique.has(id));
 for(let l of lines){assert(l.x>0&&l.limit>0);if(l.style!=='xf')assert.equal(B[l.a].kv,B[l.b].kv);else assert.notEqual(B[l.a].kv,B[l.b].kv)}
 let triangles=0;draws.forEach((d,i)=>{assert(d.every(Number.isFinite));assert.equal(d.length%21,0);triangles+=templates[i].faces.length*d.length/21});
 console.log(n+' buses, '+lines.length+' branches, '+lines.filter(l=>l.style==='xf').length+' transformer equivalents, '+Object.keys(units).length+' resources, '+Object.keys(shunts).length+' shunts, '+triangles+' triangles');
 let maxResidual=0,peak=0,hot=new Set();
 for(let ambient of [true,false]){
  let batteryEnergy=0;
  for(let i=0;i<2700;i++){
   const t=i/30,m=model(t,ambient),res={...m.inj};
   for(let l of lines){
    let p=m.f[l.id];assert(Number.isFinite(p));
    res[l.a]=(res[l.a]||0)-p;res[l.b]=(res[l.b]||0)+p;
    if(abs(p)>l.limit)hot.add(l.id);
   }
   maxResidual=max(maxResidual,...Object.values(res).map(abs));
   for(let [id,p] of Object.entries(m.gen)){
    assert(abs(p)<=units[id].cap+.00001);if(id!=='BESS')assert(p>=-.00001)
   }
   batteryEnergy+=m.gen.BESS/30/3600;
   assert(hypot(m.gen.BESS,m.qibr)<=units.BESS.mva);
   assert(abs(m.f['Feed A']+m.f['Feed B']-m.campus)<.00001);
   assert(abs(m.f.D_T1-m.f.D_T2)<.00001);
   if(m.cut)assert.equal(m.f.Central,0);
   if(!m.reinf)assert.equal(m.f['Central II'],0);
   if(ambient){assert.equal(m.campus,500);assert.equal(m.cut,false)}
   peak=max(peak,m.f.South);
  }
  if(ambient)assert(abs(batteryEnergy)<.0001);
  let a=frame(0,ambient),b=frame(90,ambient);
  for(let j=0;j<a.v.length;j++)assert(abs(a.v[j]-b.v[j])<.0001);
  for(let j=0;j<a.angles.length;j++)assert(abs(cos(a.angles[j])-cos(b.angles[j]))<.0001);
  for(let l of lines)assert(abs(a.m.f[l.id]-b.m.f[l.id])<.0001);
  if(ambient)assert(!a.ops.some(o=>o[0]===5))
 }
 assert(maxResidual<1e-7);assert.deepEqual([...hot],['South']);assert.equal(model(44).v,.94);assert(model(48.5).v>1.03);
 assert.equal(model(65.5).campus,100);assert.equal(model(69.5).campus,500);
 assert(model(69.5).f.South>275);assert(model(73).f.South<275);assert(model(79).f.South>275);assert(model(83).f.South<275);
 assert(model(57).f.Homes_LV>0&&model(61).f.Homes_LV<0);
 console.log('5,400 time steps. Maximum nodal mismatch '+maxResidual.toExponential(2)+' MW. Only South exceeded its screen. Peak '+peak.toFixed(2)+' MW.');
 for(let [w,h] of [[390,844],[844,390],[1024,768],[1920,1080],[3840,2160]]){
  for(let t=0;t<90;t+=.5){
   let f=frame(t,false,w,h);assert(f.ops.every(o=>o.every(x=>typeof x==='string'||Number.isFinite(x))));
   for(let op of f.ops)if(op[0]===4){assert(op[1]>=0&&op[2]>=0&&op[1]+op[3]<=w&&op[2]+op[4]<=h)}
  }
 }
 console.log('All engineering, animation and layout checks passed.');
}
