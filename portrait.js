// Living portraits. One still picture, moved by a shader: lips, eyelids, eyes, head, breath.
// Portrait(canvas, src, FACES.x) -> Promise of {mouth(open, round), talking(bool), pause(), resume(),
//   look(-1..1), mood(calm brows 0..1, lifted mouth corners 0..1), zoom(from, to, seconds), pan(pixels)}
// All positions in the shader are pixels of the 1200 x 1490 picture; the vec4 + float pairs are curves
// fitted to the lip line (LP), the upper lids (LU, RU) and the lower lids (LL, RL).
const FACES={krishna:{LP:[861.99,.525,-10.219,-1.321,.843],LU:[620.96,-.824,17.49,4.442,4.936],LL:[658.36,-3.491,-14.379,8.094,-.657],RU:[620.67,-2.496,24.796,.043,3.4],RL:[658.73,1.215,-14.395,-5.888,.757],ex:[491,708],ey:638,mx:601,my:862,nose:[606,745],head:[604,735],neck:[602,1010],brow:[602,110,585],lid:15,lit:.42},
arjuna:{LP:[848.4499,-4.1365,-0.3213,4.6613,6.0216],LU:[617.7185,-0.483,34.5729,0.2089,-9.9043],LL:[648.0957,-2.1509,-20.8709,2.1764,15.888],RU:[614.1707,2.6255,38.0855,-0.9032,-13.6697],RL:[646.5605,-1.3287,-21.5542,3.0651,14.2565],ex:[500,700],ey:632,mx:604,my:850,nose:[602,748],head:[600,715],neck:[602,995],brow:[602,110,583],lid:9,lit:.62}};
const KrishnaPortrait=(cv,src)=>Portrait(cv,src,FACES.krishna);
async function Portrait(cv,src,F){
 const fl=v=>Number(v).toFixed(4),v4=a=>'vec4('+a.slice(0,4).map(fl)+')',v2=a=>'vec2('+a.map(fl)+')';
 const im=new Image();im.src=src;await im.decode();
 const g=cv.getContext('webgl2',{alpha:false,antialias:false});if(!g)throw Error('no webgl2');
 const vs=`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0,1);}`;
 const fs=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;
uniform vec4 box,m,h;uniform vec3 e;uniform float t;
// box: visible part of the picture   m: open, round, smile, brow   h: yaw, pitch, tilt, breath   e: blink, look, glow
const vec4 LP=${v4(F.LP)},LU=${v4(F.LU)},LL=${v4(F.LL)},RU=${v4(F.RU)},RL=${v4(F.RL)};uniform vec2 xb;
float lid=0.;
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float poly(vec4 c,float d,float x){return c.x+x*(c.y+x*(c.z+x*(c.w+x*d)));}
vec2 eye(vec2 p,float cx,vec4 u,float u4,vec4 l,float l4){
 float x=(p.x-cx)/55.,w=1.-ss(.84,1.04,abs(x));if(w<=0.||abs(p.y-${fl(F.ey)})>60.)return p;x=clamp(x,-1.,1.);
 float U=poly(u,u4,x),L=max(poly(l,l4,x),U),E=mix(U,L-1.,e.x*w),cr=U-${fl(F.lid)};
 if(p.y>cr&&p.y<E+3.){if(p.y>E-5.)p.y-=E-U;else{float f=(p.y-cr)/max(E-5.-cr,.1);lid=clamp((E-U)/14.,0.,1.)*ss(0.,.25,f);p.y=mix(cr,U-6.,f);}}
 else if(p.y>=E+3.){float r=length((p-vec2(cx,${fl(F.ey+2)}))/vec2(46.,17.));p.x-=e.y*4.*(1.-ss(.55,1.05,r));}
 return p;}
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){
 vec2 P=box.xy+v*box.zw,p=P;
 float hm=(1.-ss(900.,1130.,p.y))*(1.-ss(380.,600.,abs(p.x-602.))),a=h.z*hm;
 vec2 q=p-${v2(F.neck)};p=${v2(F.neck)}+vec2(q.x*cos(a)+q.y*sin(a),q.y*cos(a)-q.x*sin(a));
 vec2 r=(p-${v2(F.head)})/vec2(400.,520.);float dome=ss(0.,1.,max(1.-dot(r,r),0.));
 vec2 n=(p-${v2(F.nose)})/vec2(62.,95.);p-=h.xy*(dome+.35*exp(-dot(n,n)));
 p.y+=h.w*ss(1040.,1300.,p.y);
 vec2 b=vec2((abs(p.x-${fl(F.brow[0])})-${fl(F.brow[1])})/120.,(p.y-${fl(F.brow[2])})/42.);p.y+=m.w*exp(-dot(b,b)*1.4);
 vec2 ib=vec2((abs(p.x-${fl(F.brow[0])})-42.)/52.,(p.y-${fl(F.brow[2]+2)})/40.);p.y-=xb.x*9.*exp(-dot(ib,ib));vec2 ob=vec2((abs(p.x-${fl(F.brow[0])})-150.)/60.,(p.y-${fl(F.brow[2]-3)})/38.);p.y+=xb.x*5.*exp(-dot(ob,ob));
 vec2 mc=vec2((abs(p.x-${fl(F.mx)})-88.)/52.,(p.y-${fl(F.my)})/62.);p.y+=xb.y*13.*exp(-dot(mc,mc));p.x-=sign(p.x-${fl(F.mx)})*xb.y*6.*exp(-dot(mc,mc));
 p=eye(p,${fl(F.ex[0])},LU,${fl(F.LU[4])},LL,${fl(F.LL[4])});p=eye(p,${fl(F.ex[1])},RU,${fl(F.RU[4])},RL,${fl(F.RL[4])});
 vec2 k=(p-${v2([F.mx,F.my])})/vec2(165.,105.);p.x=${fl(F.mx)}+(p.x-${fl(F.mx)})*(1.+(.3*m.y-.07*m.z)*exp(-dot(k,k)*1.6));
 float x=(p.x-${fl(F.mx)})/80.,gg=pow(max(0.,1.-x*x),.75),Lp=poly(LP,${fl(F.LP[4])},clamp(x,-1.,1.)),gu=8.*m.x*gg,gl=(34.+8.*m.y)*m.x*gg;
 float top=Lp-gu,bot=Lp+gl,Y=p.y,jaw=15.*m.x*exp(-pow(abs(p.x-${fl(F.mx+2)})/190.,4.));
 if(Y<Lp-gu*.5||gu+gl<.4&&Y<Lp){p.y=min(Y+gu*(1.-ss(18.,62.,max(top-Y,0.))),max(Lp,Y));}
 else{float d=max(Y-bot,0.);p.y=max(Y-mix(gl,jaw*(1.-ss(150.,270.,d)),ss(30.,125.,d)),Lp);}
 vec3 c=texture(T,p/vec2(1200.,1490.),-.4).rgb;
 if(lid>0.){vec3 z=vec3(0);for(int i=-5;i<=5;i++)z+=texture(T,(p+vec2(float(i)*2.6,0.))/vec2(1200.,1490.)).rgb;c=mix(c,z/11.*1.06,lid);}
 float hgt=gu+gl;
 if(hgt>1.){
  float in_=ss(-1.4,1.2,Y-top)*ss(-1.4,1.2,bot-Y);
  if(in_>0.){
   float f=clamp((Y-top)/hgt,0.,1.),lit=mix(${fl(F.lit)},1.,ss(535.,630.,p.x));
   vec3 z=mix(vec3(.16,.035,.05),vec3(.07,.012,.022),ss(.1,.6,f));
   float tg=ss(1.,.35,length(vec2(x/.62,(Y-bot-hgt*.02)/(hgt*.5+4.))));z=mix(z,vec3(.56,.2,.22),tg*.8*ss(10.,26.,hgt));
   float th=min(15.,hgt*.55+1.5)*(1.-.45*x*x),ty=Y-top;
   float tm=(1.-ss(th-2.2,th,ty+.8*abs(fract((p.x-${fl(F.mx)})/13.)-.5)))*(1.-ss(.6,.86,abs(x)));
   vec3 tc=vec3(.93,.9,.86)*(.6+.4*ss(0.,6.,ty));tc*=1.-.3*ss(.40,.5,abs(fract((p.x-${fl(F.mx)})/13.)-.5))*ss(0.,5.,ty);tc*=1.-.5*x*x;
   z=mix(z,tc,tm);z*=mix(.3,1.,ss(0.,5.,Y-top))*mix(.55,1.,ss(0.,5.,bot-Y))*lit;
   c=mix(c,z,in_);}
  c*=1.-.25*ss(0.,1.,hgt/30.)*exp(-pow((Y-bot-34.)/14.,2.))*(1.-ss(.3,1.1,abs(x)))*0.6;}
 float w=0.;for(int i=0;i<14;i++){float j=float(i),y=1.-fract(hash(j)+t*(.012+.018*hash(j+9.)));vec2 d=vec2(hash(j+3.)*1200.+30.*sin(t*.4+j),y*1490.)-P;float s=3.+5.*hash(j+5.);w+=exp(-dot(d,d)/(s*s))*(.35+.35*sin(t*1.3+j*2.))*ss(0.,.15,y)*ss(1.,.85,y);}
 c+=vec3(1.,.82,.45)*max(w,0.);
 float R=length((P-vec2(602.,640.))/vec2(620.,760.));c+=vec3(1.,.7,.3)*e.z*ss(.55,1.1,R)*.22;
 o=vec4(c,1.);}`;
 const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x};
 const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,vs));g.attachShader(pr,sh(g.FRAGMENT_SHADER,fs));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error('link');g.useProgram(pr);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const al=g.getAttribLocation(pr,'a');g.enableVertexAttribArray(al);g.vertexAttribPointer(al,2,g.FLOAT,false,0,0);
 g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);
 const U=n=>g.getUniformLocation(pr,n),ub=U('box'),um=U('m'),uh=U('h'),ue=U('e'),ut=U('t'),ux=U('xb'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches?0:1;
 let to=0,tr=0,op=0,ro=0,sp=0,talk=false,live=true,id=0,t0=performance.now(),last=0,next=1.8,twice=false,lx=0,lt=0,ln=3,mx=0,tx=0,test=null,lk=0,lkc=0,md=[0,0],mc=[0,0],zm=[1,1,1],zt=0,pn=0;
 cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2});cv.addEventListener('pointerleave',()=>tx=0);
 const draw=now=>{const s=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*s),h=Math.round(cv.clientHeight*s);if(!w||!h)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}g.viewport(0,0,w,h);
  const T=(now-t0)/1000,dt=Math.min(.05,T-last);last=T;const ease=(c,to,k)=>c+(to-c)*(1-Math.exp(-dt*k));
  op=ease(op,to,to>op?24:17);ro=ease(ro,tr,14);sp=ease(sp,talk?1:0,3);mx=ease(mx,tx,3);
  let bl=0;if(T>next){const x=(T-next)/.24;bl=x<.4?x/.4:Math.max(0,1-(x-.4)/.6);bl=bl*bl*(3-2*bl);if(x>=1){twice=!twice&&Math.random()<.2;next=T+(twice?.12:2+Math.random()*3.4)}}
  if(T>ln){lt=(Math.random()-.5)*1.4;ln=T+1.2+Math.random()*2.6}lx=ease(lx,lt*(lk?.35:1)+mx*.8+lk*2.1,9);lkc=ease(lkc,lk,3);mc[0]=ease(mc[0],md[0],1.6);mc[1]=ease(mc[1],md[1],1.6);zt+=dt;
  let bx=0,by=0,bw=1200,bh=1490;const A=w/h;if(A>1200/1490){bh=1200/A;by=(1490-bh)*.3}else{bw=1490*A;bx=602+pn-bw/2;bx=Math.max(0,Math.min(1200-bw,bx))}
  {const k=Math.min(1,zt/zm[2]),e=k*k*(3-2*k),z=zm[0]+(zm[1]-zm[0])*e,cx=602+pn,cy=F.head[1]+45;bx=cx-(cx-bx)/z;by=cy-(cy-by)/z;bw/=z;bh/=z}
  const S=Math.sin,c=calm;g.uniform2f(ux,mc[0],mc[1]);
  g.uniform4f(ub,bx,by,bw,bh);g.uniform4f(um,op,ro,sp*.5*(1-ro),(2.5*S(T*1.7)+2.5*S(T*2.9+1))*sp*c);
  g.uniform4f(uh,(S(T*.55)*6+S(T*1.25)*5*sp+mx*9)*c+lkc*15,(S(T*.8)*3+S(T*1.9)*4*sp)*c,(S(T*.43)*.007+S(T*1.05)*.011*sp)*c,S(T*1.5)*3*c);
  g.uniform3f(ue,bl,lx*c,sp*(.6+.4*S(T*2)));g.uniform1f(ut,T*c);
  if(test){g.uniform4f(um,...test.m);g.uniform3f(ue,...test.e);g.uniform2f(ux,...(test.x||[0,0]));if(test.h)g.uniform4f(uh,...test.h)}
  g.drawArrays(g.TRIANGLES,0,3)};
 const loop=now=>{if(!live)return;id=requestAnimationFrame(loop);if(!document.hidden)draw(now)};
 cv.addEventListener('webglcontextlost',()=>{live=false;cv.hidden=true}); // the still picture behind it stays
 draw(performance.now());id=requestAnimationFrame(loop);
 return{mouth(a,b){to=a;tr=b||0},talking(v){talk=v;if(!v)to=tr=0},pause(){live=false;cancelAnimationFrame(id)},resume(){if(!live&&!cv.hidden){live=true;id=requestAnimationFrame(loop)}},look(v){lk=v},mood(a,b){md=[a,b]},zoom(a,b,s){zm=[a,b,s];zt=0},pan(v){pn=v},snap(){mc=[...md];lkc=lk},test(x){test=x;draw(performance.now())}}
}
