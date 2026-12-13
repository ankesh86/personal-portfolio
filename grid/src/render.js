function renderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,powerPreference:'high-performance'});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,source){
  let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0)in vec3 p;
 layout(location=1)in vec3 center;
 layout(location=2)in vec3 axisX;
 layout(location=3)in vec3 axisY;
 layout(location=4)in vec3 axisZ;
 layout(location=5)in vec4 tint;
 layout(location=6)in vec4 build;
 layout(location=7)in float detail;
 uniform vec4 view,cam;
 uniform vec2 screen;
 uniform vec4 blades[12];
 uniform float low;
 out vec3 world;flat out vec4 color;
 void main(){
  float a=max(cam.w,smoothstep(build.x,build.x+build.y,cam.z));
  if((a<.001&&build.x>0.)||(low>0.&&detail>.5)){gl_Position=vec4(2,2,2,1);return;}
  vec3 b=center+mat3(axisX,axisY,axisZ)*p;
  int r=int(build.w);
  if(r>0){
   vec4 blade=blades[r-1];
   mat2 rot=mat2(blade.z,blade.w,-blade.w,blade.z);
   if(r==1)b.yz=blade.xy+rot*(b.yz-blade.xy);
   else b.xy=blade.xy+rot*(b.xy-blade.xy);
  }
  if(build.x>0.)b.y=mix(build.z,b.y,a);
  color=tint;world=b;
  b-=view.xyz;
  float x=b.x*cos(cam.x)-b.z*sin(cam.x),z=b.z*cos(cam.x)+b.x*sin(cam.x);
  gl_Position=vec4(2.*x/view.w,.046+2.*(b.y*cos(cam.y)-z*sin(cam.y))*screen.x/(screen.y*view.w),-(b.y*sin(cam.y)+z*cos(cam.y))*.006,1);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 in vec3 world;flat in vec4 color;
 uniform sampler2D occ;
 uniform vec4 weight,view,cam;
 uniform float clock,night;
 out vec4 result;
 void main(){
  vec3 N=normalize(cross(dFdx(world),dFdy(world)));
  float direct=max(0.,dot(N,vec3(-.516,.775,-.36)));
  float lighting=.605+.185*N.y+.408*direct+.044*N.x;
  vec3 c=color.rgb*lighting;
  int m=int(color.w);
  if((m==1||m==0)&&world.y<.21){
    vec4 a=texture(occ,(world.xz+vec2(64.))/128.)*weight;
    c*=1.-.83*max(max(a.r,a.g),max(a.b,a.a));
    if(m==1){
     float f=sin(27.*world.x+sin(world.z*6.))*cos(24.*world.z)*.033;
     c*=1.+f;
    }
  }
  if(m==2){
   float d=sin(8.*world.x+sin(12.*world.z-clock*6.28318))+sin(29.*world.z-clock*6.28318+world.x*.92);
   c=color.rgb*(.91+.08*d)+vec3(104.,83.,65.)*smoothstep(1.7,2.,d);
  }
  if(m==6)c+=vec3(14.,25.,36.)*(.5+.5*sin(world.x*.71+cam.x*5.));
  if(m==7)c=color.rgb;
  vec3 lit=c*vec3(1.,1.01,1.036)+vec3(1.,3.,6.);
  if(m==1&&world.y>1.&&cam.z<6.){
   lit+=vec3(32.,64.,70.)*step(.923,fract(world.y*1.04))*smoothstep(1.7,4.5,cam.z);
  }
  vec3 dusk=lit*vec3(.353,.512,.682)+vec3(1,4,11);
  if(m==3)dusk=vec3(255.,191.,96.)+vec3(0.,19.,27.)*sin(world.x*32.);
  if(m==4)dusk=color.rgb*1.13;
  c=mix(lit,dusk,night);
  float depth=(view.z-world.z)*cos(cam.x)+(view.x-world.x)*sin(cam.x);
  float fog=smoothstep(2.,70.,depth)*.44;
  c=mix(c,mix(vec3(108,155,190),vec3(30,69,113),night),fog);
  result=vec4(c/255.,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const locations=new Map(),loc=name=>{if(!locations.has(name))locations.set(name,gl.getUniformLocation(program,name));return locations.get(name)};
 let VA=templates.map(({points,faces},j)=>{
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);
  function buffer(data){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)}
  function attribute(index,count,stride,offset,d){gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,count,gl.FLOAT,false,stride*4,offset*4);gl.vertexAttribDivisor(index,d)}
  buffer(faces.flatMap(f=>f.flatMap(i=>points[i])));attribute(0,3,3,0,0);
  buffer(draws[j]);let i=0;[3,3,3,3,4,4,1].forEach((d,k)=>{attribute(1+k,d,21,i,1);i+=d});
  return [vao,faces.length*3,draws[j].length/21]
 });
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1536,1536,0,gl.RGBA,gl.UNSIGNED_BYTE,occMap());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 return f=>{
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4fv(loc('view'),f.v.slice(0,4));gl.uniform4f(loc('cam'),f.v[4],f.v[5],f.sc,f.begin);
  gl.uniform2f(loc('screen'),canvas.width,canvas.height);gl.uniform4fv(loc('weight'),f.weights);
  gl.uniform1f(loc('night'),f.night);gl.uniform1f(loc('clock'),f.t);
  gl.uniform1f(loc('low'),canvas.width/f.v[3]<7?1:0);
  gl.uniform4fv(loc('blades[0]'),rotors.flatMap(([x,y,z,a,b],i)=>[b?y:x,b?z:y,cos(f.angles[i]),sin(f.angles[i])]));
  for(let [v,count,n] of VA){gl.bindVertexArray(v);gl.drawArraysInstanced(gl.TRIANGLES,0,count,n)}
 }
}
const css=c=>'#'+c.toString(16).padStart(6,'0'),cache=new Map();
function paint(ctx,ops,w,h,ambient){
 ctx.clearRect(0,0,w,h);ctx.lineCap='round';let g;
 for(let a of ops){
  let [m,x,y,r,c,o]=a;
  if(m===1){ctx.globalAlpha=a[7];ctx.strokeStyle=css(a[6]);ctx.lineWidth=a[5];ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(r,c);ctx.stroke();continue}
  if(m===2){ctx.globalAlpha=o;ctx.fillStyle=css(c);ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();continue}
  if(m===3){
   if(x+r<0||x-r>w||y+r<0||y-r>h)continue;
   if(!cache.has(c)){let el=document.createElement('canvas');el.width=el.height=96;let b=el.getContext('2d');
    let t=b.createRadialGradient(48,48,0,48,48,48);for(let k=0;k<=8;k++)t.addColorStop(k/8,css(c)+round((1-k/8)**2*255).toString(16).padStart(2,'0'));b.fillStyle=t;b.fillRect(0,0,96,96);cache.set(c,el)}
   ctx.globalAlpha=o;ctx.drawImage(cache.get(c),x-r,y-r,2*r,2*r);continue
  }
  if(!ambient&&!g){
   ctx.globalAlpha=1;g=ctx.createLinearGradient(0,h,0,h-min(.56*h,490*max(.79,w/1600)));
   g.addColorStop(0,'#030b16fb');g.addColorStop(.32,'#030c19d8');g.addColorStop(1,'#030c1900');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  }
  if(m===4){ctx.globalAlpha=a[6];ctx.fillStyle=css(o);ctx.fillRect(x,y,r,c)}
  if(m===5){
   ctx.globalAlpha=a[6];ctx.fillStyle=css(o);ctx.font=(a[7]===1?'700 ':'400 ')+c+'px '+['Inter','Grotesk','Mono'][a[7]]+',sans-serif';ctx.letterSpacing=a[8]+'px';
   ctx.shadowColor='#031120';ctx.shadowBlur=6;ctx.fillText(r,x,y);ctx.shadowBlur=0
  }
 }
 ctx.globalAlpha=1
}
