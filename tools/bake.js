// Bake the exact same geometry and frame commands used by WebGL.
const fs=require('fs'),vm=require('vm'),path=require('path');
process.chdir(path.join(__dirname,'..'));
const root=process.argv[2]||'render',fps=Number(process.argv[3]||24),W=Number(process.argv[4]||1920),H=W*9/16;
const js=['model','world','director'].map(k=>fs.readFileSync((process.env.HERO==='1' && k!=='model'?'tools/hero/':'grid/src/')+k+'.js','utf8')).join('\n');
fs.mkdirSync(root,{recursive:true});
const writer=new Function('fs','root','fps','W','H','samples',js+'\n('+bake.toString()+')()');
writer(fs,root,fps,W,H,process.argv[5]);
function bake(){
 buildWorld();
 let bin=fs.openSync(root+'/world','w');
 function out(a){fs.writeSync(bin,Buffer.from(new Float32Array(a).buffer))}
 out([W,H,templates.length,rotors.length]);out(rotors.flat());
 templates.forEach(({points,faces},i)=>{
  out([points.length,faces.length,draws[i].length/21]);out(points.flat());out(faces.flat());out(draws[i])
 });
 fs.writeSync(bin,occMap());fs.closeSync(bin);
 let strings=[],mapping=new Map();
 for(let ambient of [false,true]){
  bin=fs.openSync(root+(ambient?'/ambient':'/story'),'w');
  const timeline=samples?samples.split(',').map(Number):Array.from({length:round(settings.duration*fps)},(_,i)=>90*i/(settings.duration*fps));
  for(let t of timeline){
   let f=frame(t,ambient,W,H);
   let a=[...f.v,t,f.sc,f.night,f.begin,...f.weights,...f.angles,f.ops.length];
   for(let op of f.ops){
    if(op[0]===5){
     let key=[op[3],round(op[4]),op[7],op[8]],str=JSON.stringify(key);
     if(!mapping.has(str)){mapping.set(str,strings.length);strings.push(key)}
     op[3]=mapping.get(str)
    }
    a.push(...op)
   }
   out([a.length,...a])
  }
  fs.closeSync(bin)
 }
 fs.writeFileSync(root+'/strings.json',JSON.stringify(strings))
}
