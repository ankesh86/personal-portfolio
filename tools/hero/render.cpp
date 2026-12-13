// Deterministic CPU triangle renderer for offline export. Little endian, C++17 + OpenMP.
#include<bits/stdc++.h>
using namespace std;
using byte_t=unsigned char;
struct V{
 float x,y,z;
 V operator+(V p)const{return{x+p.x,y+p.y,z+p.z};}
 V operator-(V p)const{return{x-p.x,y-p.y,z-p.z};}
 V operator*(float s)const{return{x*s,y*s,z*s};}
 V operator*(V s)const{return{x*s.x,y*s.y,z*s.z};}
};
V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V rgb(int k){return{float(k>>16),float(k>>8&255),float(k&255)};}
float sat(float k){return min(1.f,max(0.f,k));}
float smooth(float a,float b,float t){float k=sat((t-a)/(b-a));return k*k*(3-2*k);}
V mix(V a,V b,float v){return a+(b-a)*v;}
struct Item{V p,u,v,w,c;float m,t,d,h,r,lod;};
struct Mesh{vector<V> vertices;vector<array<int,3>> indices;vector<Item> instances;};
struct Text{int w,h,y;vector<byte_t>b;};
int W,H,AA=1;
vector<Mesh> meshes;
vector<Text> labels;
vector<array<float,5>>rotors;
vector<byte_t> occ(1536*1536*4);
// Directional occlusion for the portfolio loop. Static shadow field in light coordinates.
const int R=3072;
float sun[R*R];
V lightSpace(V b){return {(b.x+1.12f*b.y+72)*20,(b.z+.7f*b.y+72)*20,b.y};}
void shadowPass(){
 fill(sun,sun+R*R,-30.f);
 for(auto &m:meshes)for(auto &o:m.instances){
  if(o.r||o.m==2)continue;
  V p[128];int k=0;
  for(auto v:m.vertices)p[k++]=lightSpace(o.p+o.u*v.x+o.v*v.y+o.w*v.z);
  for(auto f:m.indices){
   V a=p[f[0]],b=p[f[1]],c=p[f[2]],u=b-a,v=c-a;
   float det=u.x*v.y-v.x*u.y;
   if(abs(det)<.0001)continue;
   int x0=max(0,(int)min(a.x,min(b.x,c.x))),x1=min(R-1,(int)max(a.x,max(b.x,c.x)));
   int y0=max(0,(int)min(a.y,min(b.y,c.y))),y1=min(R-1,(int)max(a.y,max(b.y,c.y)));
   for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){
    float g=((i-a.x)*v.y-(j-a.y)*v.x)/det,h=((j-a.y)*u.x-(i-a.x)*u.y)/det;
    if(g>=0&&h>=0&&g+h<=1)sun[R*j+i]=max(sun[R*j+i],a.z+u.z*g+v.z*h);
   }
  }
 }
}
float readShadow(V p){
 auto u=lightSpace(p);int x=u.x,y=u.y;float a=u.x-x,b=u.y-y;
 int q=x+R*y;float z=p.y+.087f;
 return (1-a)*((1-b)*(z<sun[q])+b*(z<sun[q+R]))+a*((1-b)*(z<sun[q+1])+b*(z<sun[q+R+1]));
}
struct Renderer{
 int w=W*AA,h=H*AA;
 vector<float>Z=vector<float>(w*h);
 vector<V>scene=vector<V>(w*h),image=vector<V>(W*H);
 vector<byte_t> out=vector<byte_t>(W*H*3);
 V origin,fog,ax,ay,az;
 float t,time,night,begin,k,aw[4],ca[24],sa[24],wave;
 V proj(V p){p=p-origin;return {w*.5f+dot(ax,p)*k,h*.477f+dot(ay,p)*k,dot(az,p)};}
 void render(vector<float>&info,bool ambient){
  origin={info[0],info[1],info[2]}; k=w/info[3];float s=sinf(info[4]),c=cosf(info[4]),p=sinf(info[5]),q=cosf(info[5]);
  ax={c,0,-s};ay={p*s,-q,p*c};az={q*s,p,q*c};
  t=info[6];time=info[7];night=info[8];begin=info[9];wave=t*6.2831853f;
  for(int i=0;i<4;i++)aw[i]=info[10+i];
  for(int i=0;i<(int)rotors.size();i++){ca[i]=cosf(info[14+i]);sa[i]=sinf(info[14+i]);}
  fog=mix({108,155,190},{30,69,113},night);
  fill(Z.begin(),Z.end(),-999);
  for(auto &m:meshes)for(auto &o:m.instances){
   float a=o.t<0?1:max(begin,smooth(o.t,o.t+o.d,time));
   if(a<.001)continue;
   V P[128],S[128];int n=0;int r=int(o.r)-1;
   for(auto &v:m.vertices){
    V b=o.p+o.u*v.x+o.v*v.y+o.w*v.z;
    if(r>=0){
     auto &d=rotors[r];float U,V;
     if(r==0){U=b.y-d[1];V=b.z-d[2];b.y=d[1]+U*ca[r]-V*sa[r];b.z=d[2]+V*ca[r]+U*sa[r];}
     else{U=b.x-d[0];V=b.y-d[1];b.x=d[0]+U*ca[r]-V*sa[r];b.y=d[1]+V*ca[r]+U*sa[r];}
    }
    if(a<1)b.y=o.h+(b.y-o.h)*a;
    P[n]=b;S[n++]=proj(b);
   }
   for(auto &f:m.indices){
    int i=f[0],j=f[1],l=f[2];V A=S[i],B=S[j],C=S[l],U=B-A,D=C-A;
    float det=U.x*D.y-U.y*D.x;
    if((m.vertices.size()!=3&&m.vertices.size()!=4&&det>0)||abs(det)<.001f)continue;
    int x0=max(0,(int)ceilf(min(A.x,min(B.x,C.x)))),x1=min(w-1,(int)max(A.x,max(B.x,C.x)));
    int y0=max(0,(int)ceilf(min(A.y,min(B.y,C.y)))),y1=min(h-1,(int)max(A.y,max(B.y,C.y)));
    if(x1<x0||y1<y0)continue;
    V u=P[j]-P[i],v=P[l]-P[i],N=cross(u,v);
    N=N*((det>0?-1.f:1.f)/sqrtf(dot(N,N)+1e-19f));
    V pos=(P[i]+P[j]+P[l])*(1.f/3);
    float ksun=max(0.f,dot(N,{-.68f,.606f,-.423f}));
    float light=.53f+.2f*N.y+.7f*ksun+.065f*N.x;
    V col=o.c*light;int mat=(int)o.m;
    if(mat==6)col=col+V{14,25,36}*(.5f+.5f*sinf(pos.x*.71f+info[4]*5));
    if(mat==7)col=o.c;
    float haze=smooth(5,62,(origin.z-pos.z)*c+(origin.x-pos.x)*s)*.45f;
    V mult=V{1.06f,1.04f,1.02f}*mix({1,1,1},{.385f,.564f,.764f},night)*(1-haze);
    V add=mix(mix({1,3,6},{1.353f,5.536f,15.092f},night),fog,haze);
    if(mat==3||mat==4){
     V alt=mat==3?V{255,191,96}+V{0,19,27}*sinf(o.p.x*32):o.c*1.13;
     add=mix(mix(col*V{1,1.01f,1.036f}+V{1,3,6},alt,night),fog,haze);
     mult={0,0,0};
    }
    bool ground=(mat==1||mat==0)&&pos.y<.25f;
    V shade=col*mult,plain=shade+add;float inv=1/det;
    for(int y=y0;y<=y1;y++){
     float dy=y-A.y,xmin=x0,xmax=x1;
     if(x1-x0>10){
      float lo=1e8f,hi=-1e8f;
      auto edge=[&](V a,V b){
       if(y<min(a.y,b.y)||y>max(a.y,b.y)||a.y==b.y)return;
       float r=a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y);lo=min(lo,r);hi=max(hi,r);
      };
      edge(A,B);edge(A,C);edge(B,C);xmin=max(xmin,lo-.05f);xmax=min(xmax,hi+.05f);
     }
     for(int x=(int)xmin;x<=xmax;x++){
      float dx=x-A.x,e=(dx*D.y-dy*D.x)*inv,f=(dy*U.x-dx*U.y)*inv;
      if(e<-.00002f||f<-.00002f||e+f>1.00002f)continue;
      int pix=y*w+x;float z=A.z+U.z*e+D.z*f;if(z<Z[pix])continue;
      Z[pix]=z;V ink=plain;
      if(ground||mat==2||mat==1){
       V a=P[i]+u*e+v*f;
       if(ground){
        int r=4*((int)((a.x+64)*12)+1536*(int)((a.z+64)*12));
        if(r>=0&&r+3<(int)occ.size()){
         float occValue=max(max(float(occ[r]),occ[r+1]*aw[1]),max(occ[r+2]*aw[2],occ[r+3]*aw[3]));
         float tex=mat==1?(((x*1331+y*491)^(x*661+y*217))&31)*.00137f-.021f:0.f;
         ink=shade*(1-.003255f*occValue+tex)+add;
        }
       }
       if(mat==2){
        float m=sinf(8*a.x+sinf(12*a.z-wave))+sinf(29*a.z-wave+a.x*.92f);
        ink=(o.c*(.91f+.08f*m)+V{104,83,65}*smooth(1.82f,2,m))*mult+add;
       }
       if(mat==1&&time<6&&a.y>1&&a.y*1.04f-floorf(a.y*1.04f)>.923f)ink=ink+V{32,64,70}*smooth(1.7f,4.5f,time);
      }
      if(mat!=3&&mat!=4){
       V pt=P[i]+u*e+v*f;
       float dim=readShadow(pt)*(.185f+.23f*ksun);
       ink=ink*V{1.f-1.23f*dim,1.f-.96f*dim,1.f-.68f*dim};
       if(mat==1&&pt.y<.2f)ink=ink*V{.9f,.95f,1.07f};
      }
      scene[pix]=ink;
     }
    }
   }
  }
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   float u=(x-W*.5f)/W,v=(y-H*.41f)/H;
   V bg=mix({5,14,21},mix({35,70,78},{15,49,65},night),sat(1-2.71f*u*u-2.23f*v*v));
   V color={0,0,0};int i=AA*(y*w+x);
   for(int a=0;a<AA;a++)for(int b=0;b<AA;b++){int j=i+a*w+b;color=color+(Z[j]<-500?bg:scene[j]);}
   V albedo=color*(1.f/(AA*AA));
   if(x>6&&x<W-6&&y>6&&y<H-6&&Z[i]>-200){
    float occ=0;
    for(int step:{2,6}){
     int a=step*AA;
     for(int diff:{a,a*w,-a,-a*w,a*w+a,a*w-a,-a*w+a,-a*w-a}){
      float delta=(Z[i+diff]-Z[i])*(k/a);
      if(delta>.55f&&delta<14.f)occ+=sat((delta-.55f)*.9f)*sat(1-delta*.065f);
     }
    }
    albedo=albedo*(1.f-.044f*occ);
   }
   image[y*W+x]=albedo;
  }
  float *a=info.data()+14+rotors.size();int count=*a++;bool fade=false;
  while(count--){
   int type=*a++;float x=*a++,y=*a++;
   if(!ambient&&type>=4&&!fade){
    fade=true;
    for(int j=int(H*.49f);j<H;j++){
     float q=smooth(.49f,.99f,float(j)/H)*.952f;for(int i=0;i<W;i++)image[j*W+i]=mix(image[j*W+i],{3,12,24},q);
    }
   }
   if(type==1){
    float u=*a++,v=*a++,r=.5f*(*a++);V c=rgb(*a++);float alpha=*a++;float dx=u-x,dy=v-y,d=dx*dx+dy*dy;
    float inv=1.f/(d+1.e-7f);
    for(int j=max(0,(int)(min(y,v)-r-1));j<=min(H-1,(int)(max(y,v)+r+1));j++)
     for(int i=max(0,(int)(min(x,u)-r-1));i<=min(W-1,(int)(max(x,u)+r+1));i++){
      float q=sat(((i-x)*dx+(j-y)*dy)*inv),X=i-x-dx*q,Y=j-y-dy*q;
      float op=alpha*sat(r+.5f-sqrtf(X*X+Y*Y));int h=j*W+i;image[h]=mix(image[h],c,op);
     }
   }else if(type==2||type==3){
    float r=*a++;V c=rgb(*a++);float alpha=*a++;
    for(int j=max(0,(int)(y-r-1));j<=min(H-1,(int)(y+r+1));j++)for(int i=max(0,(int)(x-r-1));i<=min(W-1,(int)(x+r+1));i++){
     float d=sqrtf((x-i)*(x-i)+(y-j)*(y-j));float q=sat(1-d/r);float op=type==2?sat(r+.5f-d):q*q;
     int h=j*W+i;image[h]=mix(image[h],c,op*alpha);
    }
   }else if(type==4){
    float b=*a++,d=*a++;V c=rgb(*a++);float alpha=*a++;
    for(int j=max(0,(int)y);j<min(H,(int)(y+d));j++)for(int i=max(0,(int)x);i<min(W,(int)(x+b));i++)image[j*W+i]=mix(image[j*W+i],c,alpha);
   }else if(type==5){
    auto &label=labels[(int)*a++];a++;V c=rgb(*a++);float alpha=*a++;a+=2;
    int X=round(x),Y=round(y)-label.y;
    for(int j=max(0,-Y);j<min(H-Y,label.h);j++)for(int i=max(0,-X);i<min(W-X,label.w);i++){
     int h=(Y+j)*W+X+i;image[h]=mix(image[h],c,alpha*label.b[j*label.w+i]*(1.f/255));
    }
   }
  }
  for(int i=0;i<W*H;i++){
   V p=image[i];out[3*i]=min(255.f,p.x);out[3*i+1]=min(255.f,p.y);out[3*i+2]=min(255.f,p.z);
  }
 }
};
int main(int argc,char**argv){
 string root=argv[1],mode=argv[2];AA=argc>3?atoi(argv[3]):1;
 FILE*file=fopen((root+"/world").c_str(),"rb");if(!file)return 2;
 auto next=[&](){float f;fread(&f,4,1,file);return int(f);};
 W=next();H=next();meshes.resize(next());rotors.resize(next());
 fread(rotors.data(),20,rotors.size(),file);
 for(auto&m:meshes){
  m.vertices.resize(next());m.indices.resize(next());m.instances.resize(next());
  fread(m.vertices.data(),12,m.vertices.size(),file);
  for(auto&f:m.indices)for(int&i:f)i=next();
  fread(m.instances.data(),84,m.instances.size(),file);
 }
 fread(occ.data(),1,occ.size(),file);fclose(file);
 file=fopen((root+"/text").c_str(),"rb");
 for(Text b;fread(&b.w,4,1,file);){fread(&b.h,4,1,file);fread(&b.y,4,1,file);b.b.resize(b.w*b.h);fread(b.b.data(),1,b.b.size(),file);labels.push_back(move(b));}fclose(file);
 file=fopen((root+"/"+mode).c_str(),"rb");if(!file)return 3;
 vector<vector<float>>frames;
 float f;while(fread(&f,4,1,file)){vector<float>b(int(f),0.f);fread(b.data(),4,b.size(),file);frames.emplace_back(move(b));}
 fclose(file);int N=frames.size();
 shadowPass();
 #pragma omp parallel
 {
  Renderer R;
  #pragma omp for ordered schedule(dynamic,1)
  for(int i=0;i<N;i++){
   R.render(frames[i],mode=="ambient");
   #pragma omp ordered
   {fwrite(R.out.data(),1,R.out.size(),stdout);if(i%48==0)fprintf(stderr,"%d/%d\n",i,N);}
  }
 }
}
