/* Iridescent soap bubbles that ripple, tear, pop and grow back. Raw WebGL, no dependencies.
   const b = Bubbles(canvas, {mode:'snap'|'split'|'slow', bodies:[{x,y,scale,...}], frame(t,dt,engine){}})
   Timings and droplet settings for each mode are in MODES below. b.pop(body,dir) pops one from code. */
const BODY={x:0,y:0,z:0,rx:0,ry:0,rz:0,scale:.6,len:1,neck:0,flat:0,twist:0,skew:0,wob:.06,hue:0,tint:[1.1,.95,1],gain:1,pearl:.3,freq:1,seed:0};
function Bubbles(canvas,opt){
const VS=`precision highp float;
attribute vec3 p;uniform vec3 uPos,uRot,uMouse;uniform vec4 uA,uB;uniform float uT,uAsp,uSeed;uniform vec4 uHole,uRip;uniform vec3 uX;
varying vec3 vP,vN;
mat2 r(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 world(vec3 q){
 /* rings running out from a touch, and the film bunching up ahead of the tear */
 float an=acos(clamp(dot(q,uRip.xyz),-.9999,.9999)),bu=uRip.w*cos(an*11.-uX.x*13.)*exp(-an*.55)*smoothstep(0.,.25,uX.x*2.6-an+.5);
 if(uHole.w>0.){float ah=acos(clamp(dot(q,uHole.xyz),-.9999,.9999))-uHole.w;bu+=.07*exp(-abs(ah)*5.)*(1.+.6*sin(q.y*19.+q.z*23.+q.x*17.));}
 q*=1.+bu;
 float g=exp(-q.x*q.x*10.);
 vec2 k=q.yz*(1.-uA.z*g);
 k*=vec2(1.+uA.w*g,1.-uA.w*g);
 k*=1.+uB.y*q.x;
 k=r(uB.x*q.x)*k;
 vec3 o=vec3(q.x+(uA.y-1.)*tanh3(q.x),k);
 float t=uT*.55+uSeed;
 o+=uB.z*vec3(sin(o.y*2.3+t),sin(o.x*1.9+t*1.13+1.),sin(o.x*2.2-o.y*1.7+t*.9+2.));
 o+=uB.z*.45*vec3(sin(o.z*4.1-t*1.3),sin(o.z*3.7+t*1.1),sin(o.y*4.3+t));
 o.yz=r(uRot.x)*o.yz;o.xz=r(uRot.y)*o.xz;o.xy=r(uRot.z)*o.xy;
 o.xy*=vec2(1.+uB.w,1.-uB.w);
 o=o*uA.x+uPos;
 vec2 d=o.xy-uMouse.xy;o.xy+=d*uMouse.z*exp(-dot(d,d)*7.);
 return o;}
void main(){
 vec3 up=abs(p.z)<.8?vec3(0,0,1):vec3(0,1,0),a=normalize(cross(up,p)),b=cross(p,a);
 vec3 w=world(p);float e=.012;
 vN=cross(world(normalize(p+a*e))-w,world(normalize(p+b*e))-w);vN=normalize(vN);
 vP=p;gl_Position=vec4(w.xy*(1.+w.z*.1)/vec2(uAsp,1.),0.,1.);}`
 .replace('vec3 world','float tanh3(float x){float e=exp(6.*x);return (e-1.)/(e+1.);}\nvec3 world');
const FS=`precision highp float;
varying vec3 vP,vN;uniform vec3 uTint;uniform vec4 uC;uniform float uT,uSeed,uFt;uniform vec4 uHole;uniform vec3 uX;
/* red, amber, hot pink, violet, blue, teal, and round again; warm colours get most of it */
vec3 ramp(float x){x=fract(x)*7.;vec3 a=vec3(.95,.07,.03),b=vec3(1.,.36,.02),c=vec3(1.,.72,.22),d=vec3(1.,.05,.42),e=vec3(.50,.05,.80),g=vec3(.03,.28,.98),h=vec3(.08,.72,.80);
 vec3 r=mix(a,b,smoothstep(0.,1.,x));r=mix(r,c,smoothstep(1.,1.7,x));r=mix(r,d,smoothstep(1.8,2.9,x));r=mix(r,e,smoothstep(3.2,4.3,x));r=mix(r,g,smoothstep(4.3,5.2,x));r=mix(r,h,smoothstep(5.2,5.9,x));return mix(r,a,smoothstep(6.,7.,x));}
void main(){
 float c=abs(normalize(vN).z),f=1.-c,t=uFt*.22,lip=0.;
 if(uHole.w>0.){vec3 h=uHole.xyz,u=normalize(abs(h.x)<.8?vec3(0.,h.z,-h.y):vec3(-h.z,0.,h.x)),w=cross(h,u);
  float az=atan(dot(vP,w),dot(vP,u)),fg=pow(.5+.5*sin(az*13.+sin(az*5.)*2.4),2.)*uX.y*min(uHole.w,1.);
  float e=acos(clamp(dot(vP,h),-1.,1.))-uHole.w+fg;if(e<0.)discard;lip=exp(-e*uX.z*3.)+.35*exp(-e*uX.z*.7);}
 vec3 q=vP*1.7*uC.w+uSeed*1.7;
 /* repeated sine warps fold the film into marbled streaks */
 q+=.75*sin(q.yzx*1.5+vec3(t,-t*.8,t*.6));
 q+=.48*sin(q.zxy*2.6+vec3(-t*.9,t,1.7));
 q+=.30*sin(q.yzx*4.7+vec3(t*1.2,2.1,-t));
 q+=.17*sin(q.zxy*8.9+vec3(.4,-t,t*1.3));
 q+=.085*sin(q.yzx*17.+t);
 float band=.5+.5*sin(q.x*1.6+q.y*1.1),m=smoothstep(.22,.95,.5+.5*sin(q.z*1.5-q.x*.9+1.));
 float fil=pow(1.-abs(sin(q.y*2.4+q.z*1.6)),9.);
 /* film colour: one slow trip round a fire-to-blue ramp, shifted by viewing angle */
 vec3 film=ramp(uC.x+band*.6+f*.26+(m-.5)*.22)*uTint;
 vec3 satin=mix(ramp(uC.x+.3+band*.35+f*.8),vec3(.78,.62,.95),.3);
 float broad=pow(f,1.7),rim=pow(f,6.),edge=pow(f,17.);
 float cloud=m*m;
 vec3 o=film*(broad*(.10+1.75*cloud)+cloud*.13+.006+fil*(.05+.55*f)*(.3+m));
 o+=satin*uC.z*(.02+.40*broad);
 o+=ramp(uC.x+band*.5+.12)*rim*1.25+mix(film,vec3(1.,.74,.5),.5)*edge*.95;
 o+=mix(film,vec3(1.,.8,.6),.45)*lip*.9;
 float l=dot(o,vec3(.3,.5,.2));o=max(mix(vec3(l),o,1.42),0.)*uC.y;
 o=1.-exp(-o*1.45);
 o+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 gl_FragColor=vec4(max(o,0.),1.);}`;
const MODES={
 /* tear: seconds for the hole to cross the bubble; wait: seconds until a new one; grow: seconds to inflate */
 snap:{tear:.3,wait:.7,grow:1.5,bounce:1,drops:1100,speed:1.7,drag:3.4,grav:.45,size:.0042,life:.8,fing:.16,glow:9,time:1,stiff:150,damp:3.2},
 split:{tear:.42,wait:5.5,grow:1.7,bounce:1,drops:420,speed:1,drag:2.8,grav:.25,size:.0045,life:.9,fing:.1,glow:8,time:1,stiff:90,damp:2.4,kids:12},
 slow:{tear:2.6,wait:1.3,grow:2.8,bounce:0,drops:620,speed:.42,drag:.75,grav:.1,size:.015,life:2.9,fing:.42,glow:6,time:.3,stiff:45,damp:1.8}};
const M=MODES[opt.mode]||MODES.snap;
const gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
const live=b=>Object.assign({...BODY,k:1,m:1,q:0,qv:0,hole:0,dir:[0,0,1],rip:[0,0,1],ra:0,rt:9,ft:0,flow:1,life:'on'},b);
const E={bodies:opt.bodies.map(live),kids:[],aspect:1,ok:!!gl,mode:M,mouse:{x:9,y:9,f:0,v:0},onpop:null};
if(!gl){canvas.classList.add('nogl');E.hit=E.pop=E.draw=()=>null;return E}
function prog(vs,fs){const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);
 if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);return p}
const pr=prog(VS,FS),U={};
for(const n of['uPos','uRot','uMouse','uA','uB','uC','uTint','uT','uAsp','uSeed','uHole','uRip','uX','uFt'])U[n]=gl.getUniformLocation(pr,n);
/* droplets: round when slow, streaked along their path when fast */
const dp=prog(`precision highp float;attribute vec4 a;attribute vec4 c;uniform float uAsp,uH;varying vec4 vc;varying vec3 vd;
void main(){float v=length(a.zw),s=min(v*1.3,3.);vd=vec3(v>.001?a.zw/v:vec2(1,0),1.+s);vc=c;gl_Position=vec4(a.x/uAsp,a.y,0,1);gl_PointSize=clamp(fract(c.a)*uH*(1.+s),1.5,90.);}`,
`precision highp float;varying vec4 vc;varying vec3 vd;void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;p=vec2(dot(p,vd.xy),dot(p,vec2(-vd.y,vd.x))*vd.z);
float r=length(p);if(r>1.)discard;float ring=smoothstep(.35,.85,r)*smoothstep(1.,.85,r),core=smoothstep(1.,0.,r),hi=smoothstep(.35,0.,length(p-vec2(-.3,.35)));
float al=floor(vc.a)/100.;gl_FragColor=vec4((vc.rgb*(ring*.9+core*.75)+vec3(hi*.6))*al,1.);}`);
const dU={asp:gl.getUniformLocation(dp,'uAsp'),h:gl.getUniformLocation(dp,'uH')},dA=gl.getAttribLocation(dp,'a'),dC=gl.getAttribLocation(dp,'c');
function mesh(R,C){const v=[],ix=[];for(let i=0;i<=R;i++)for(let j=0;j<=C;j++){const a=Math.PI*i/R,b=2*Math.PI*j/C;v.push(Math.cos(a),Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b));
 if(i<R&&j<C){const k=i*(C+1)+j;ix.push(k,k+1,k+C+1,k+1,k+C+2,k+C+1)}}
 const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return{v,ix,vb,ib,n:ix.length}}
const hi=mesh(220,180),lo=mesh(72,64),test=mesh(26,32),pA=gl.getAttribLocation(pr,'p');
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.clearColor(0,0,0,1);
let dpr=Math.min(devicePixelRatio||1,2),T=opt.start??6,rate=1;
/* the same shape the vertex shader draws, for hit testing and for placing droplets */
const rot=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return[c*x-s*y,s*x+c*y]},S=Math.sin;
function at(b,p){const g=Math.exp(-p[0]*p[0]*10),n=1-b.neck*b.m*g,f=b.flat*b.m*g,w=1+b.skew*p[0];
 let y=p[1]*n*(1+f)*w,z=p[2]*n*(1-f)*w,x=p[0]+(b.len-1)*b.m*Math.tanh(3*p[0]);[y,z]=rot(y,z,b.twist*b.m*p[0]);
 const t=T*.55+b.seed,o=b.wob;let X=x+o*S(y*2.3+t),Y=y+o*S(x*1.9+t*1.13+1),Z=z+o*S(x*2.2-y*1.7+t*.9+2);
 const x1=X+o*.45*S(Z*4.1-t*1.3),y1=Y+o*.45*S(Z*3.7+t*1.1),z1=Z+o*.45*S(Y*4.3+t);X=x1;Y=y1;Z=z1;
 [Y,Z]=rot(Y,Z,b.rx);[X,Z]=rot(X,Z,b.ry);[X,Y]=rot(X,Y,b.rz);const s=b.scale*b.k;
 X=X*(1+b.q)*s+b.x;Y=Y*(1-b.q)*s+b.y;Z=Z*s+b.z;const e=1+Z*.1;return[X*e,Y*e,Z]}
const all=()=>E.bodies.concat(E.kids),norm=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)};
/* which bubble is under this point, and where on its film */
E.hit=(x,y)=>{let best=null;for(const b of all()){if(b.life==='tear'||b.life==='gone'||b.k<.3)continue;
 if(Math.hypot(x-b.x,y-b.y)>b.scale*b.k*(b.len+.45))continue;if(best&&best.b.scale<b.scale)continue;
 const v=test.v,P=[];for(let i=0;i<v.length;i+=3)P.push(at(b,[v[i],v[i+1],v[i+2]]));let top=-9,d=null;
 for(let i=0;i<test.n;i+=3){const[a,c,e]=[test.ix[i],test.ix[i+1],test.ix[i+2]],A=P[a],B=P[c],C=P[e],D=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(D)<1e-9)continue;
  const u=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(y-C[1]))/D,w=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/D,q=1-u-w;if(u<0||w<0||q<0)continue;
  const z=u*A[2]+w*B[2]+q*C[2];if(z>top){top=z;d=[0,1,2].map(k=>u*v[a*3+k]+w*v[c*3+k]+q*v[e*3+k])}}
 if(d)best={b,dir:norm(d)}}return best};
E.poke=(b,dir,a=.05)=>{b.rip=dir;b.ra=a;b.rt=0;b.qv+=a*14};
const PAL=[[1,.9,.84],[1,.72,.5],[1,.5,.62],[1,.78,.9],[1,.42,.2],[.8,.5,1],[1,.3,.55],[.55,.75,1]],drops=[],MAX=2400,buf=new Float32Array(MAX*8),db=gl.createBuffer();
const R=(a=1,b=0)=>b+Math.random()*(a-b);
function spray(b,n){const d=b.dir,u=norm(Math.abs(d[0])<.8?[0,d[2],-d[1]]:[-d[2],0,d[0]]),v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
 const ring=(h,a)=>{const s=S(h),c=Math.cos(h),p=Math.cos(a)*s,q=S(a)*s;return d.map((e,i)=>e*c+u[i]*p+v[i]*q)},h=Math.min(b.hole,3.1),sz=Math.min(1,.45+b.scale);
 for(let i=0;i<n&&drops.length<MAX;i++){const a=R(6.283),p=at(b,ring(h,a)),q=at(b,ring(Math.min(3.13,h+.08),a)),e=norm([q[0]-p[0],q[1]-p[1]]),o=norm([p[0]-b.x,p[1]-b.y]),s=M.speed*R(1.25,.2)*sz;
  drops.push({x:p[0],y:p[1],vx:(e[0]*.65+o[0]*.6+R(.35,-.35))*s,vy:(e[1]*.65+o[1]*.6+R(.35,-.35))*s,r:M.size*(.25+1.5*Math.random()**4)*sz,t:0,l:M.life*R(1.2,.35),c:PAL[Math.floor(Math.random()**1.3*8)],w:R(6)})}}
const still=matchMedia('(prefers-reduced-motion: reduce)');
E.pop=(b,dir)=>{if(b.life==='tear'||b.life==='gone')return;b.dir=dir;E.onpop?.(b);
 if(still.matches){b.life='gone';b.k=0;E.draw();setTimeout(()=>{b.life='on';b.k=1;b.m=1;E.draw()},900);return}
 b.life='tear';b.hole=.02;b.em=0;b.rip=dir;b.ra=.05;b.rt=0;
 for(const o of all())if(o!==b&&o.life==='on'){const x=o.x-b.x,y=o.y-b.y,l=Math.hypot(x,y)+.2;o.qv+=.5*b.scale/l;o.ra=.025;o.rt=0;o.rip=[0,0,1]}
 if(M.kids&&!b.kid&&b.scale>.12){const n=Math.round(M.kids*Math.min(1,.4+b.scale));for(let i=0;i<n&&E.kids.length<30;i++){const p=norm([R(1,-1),R(1,-1),R(1,-1)]),w=at(b,p),f=R(.85,.25),x=b.x+(w[0]-b.x)*f,y=b.y+(w[1]-b.y)*f;
  E.kids.push(live({kid:b,x,y,k:0,m:0,scale:b.scale*(.1+.26*Math.random()**1.6),wob:.07,hue:b.hue+R(.25,-.1),tint:b.tint,pearl:b.pearl,seed:R(50),vx:(x-b.x)*1.5+R(.2,-.2),vy:(y-b.y)*1.5+R(.2,-.2),life:'egg',p,age:0}))}}run()};
function step(dt){let tearing=false;const mo=E.mouse;
 for(const b of all()){b.ft+=dt*b.flow;b.flow+=(1-b.flow)*dt*1.2;b.rt+=dt;b.qv+=(-b.q*M.stiff-b.qv*M.damp)*dt;b.q=Math.max(-.22,Math.min(.22,b.q+b.qv*dt));
  if(b.life==='tear'){tearing=true;const h0=b.hole;b.hole+=3.6/M.tear*dt*(b.kid||b.scale<.12?1.8:1);
   b.em+=M.drops*Math.min(1.2,.1+b.scale*1.5)*(Math.cos(Math.min(h0,3.14))-Math.cos(Math.min(b.hole,3.14)))/2;const n=Math.floor(b.em);b.em-=n;if(n)spray(b,n);
   if(b.hole>3.6){b.life='gone';b.k=0;b.hole=0;b.wait=b.kid?1e9:M.kids&&b.scale<=.12?1.5:M.wait;if(b.kid)b.dead=1}}
  else if(b.life==='gone'){b.wait-=dt;if(b.wait<=0){b.life='grow';b.g=0;for(const c of E.kids)if(c.kid===b)c.home=1}}
  else if(b.life==='grow'){b.g+=dt/M.grow;const g=b.g;b.k=M.bounce?1-Math.exp(-5.5*g)*Math.cos(8*g):g*g*(3-2*g);b.m=Math.min(1,g*g*(3-2*g)*1.05);if(g>=1){b.life='on';b.k=b.m=1;b.qv+=M.bounce?.25:.06}}
  if(b.kid){b.age+=dt;const c=b.kid;if(b.life==='egg'){const dd=b.p[0]*c.dir[0]+b.p[1]*c.dir[1]+b.p[2]*c.dir[2];if(c.life!=='tear'||c.hole>Math.acos(Math.max(-1,Math.min(1,dd)))){b.life='on';b.g=0;b.qv=R(1.2,-1.2)}continue}
   if(b.life==='on'){b.g=Math.min(1,(b.g||0)+dt*1.6);const e=1-Math.exp(-5*b.g)*Math.cos(8*b.g);if(b.home){b.sh=(b.sh??1)-dt/1.1;b.k=Math.max(0,b.sh);b.vx+=((c.x-b.x)*9-b.vx*2)*dt;b.vy+=((c.y-b.y)*9-b.vy*2)*dt;if(b.sh<=0)b.dead=1}
    else{b.k=e;b.vx+=S(T*.9+b.seed)*.1*dt;b.vy+=(.07+S(T*1.1+b.seed*2)*.07)*dt;const dx=b.x-mo.x,dy=b.y-mo.y,l=Math.hypot(dx,dy)+.01,push=Math.max(0,.3-l)*mo.f*Math.min(mo.v,2)*9;b.vx+=dx/l*push*dt;b.vy+=dy/l*push*dt;
     const A=E.aspect-b.scale,B=1-b.scale;if(Math.abs(b.x)>A)b.vx-=Math.sign(b.x)*(Math.abs(b.x)-A)*9*dt;if(Math.abs(b.y)>B)b.vy-=Math.sign(b.y)*(Math.abs(b.y)-B)*9*dt;
     for(const o of E.kids)if(o!==b&&o.life==='on'){const x=b.x-o.x,y=b.y-o.y,r=Math.hypot(x,y)+.001,ov=b.scale+o.scale-r;if(ov>0){b.vx+=x/r*ov*9*dt;b.vy+=y/r*ov*9*dt;if(ov>.01&&b.rt>1.5)b.qv+=.25,b.rt=0}}}}
   const f=Math.exp(-dt*.9);b.vx*=f;b.vy*=f;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rx=T*.2+b.seed;b.rz=T*.13+b.seed}}
 E.kids=E.kids.filter(b=>!b.dead);
 const f=Math.exp(-M.drag*dt);for(let i=drops.length;i--;){const d=drops[i];d.t+=dt;if(d.t>d.l){drops[i]=drops[drops.length-1];drops.pop();continue}d.vx=d.vx*f+S(d.y*7+d.w+T)*.05*dt;d.vy=d.vy*f-M.grav*dt;d.x+=d.vx*dt;d.y+=d.vy*dt}
 rate+=((tearing?M.time:1)-rate)*Math.min(1,dt*(tearing?9:2))}
function paint(){const w=canvas.width,h=canvas.height;gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(pr);gl.uniform1f(U.uAsp,w/h);gl.uniform1f(U.uT,T);gl.uniform3f(U.uMouse,E.mouse.x,E.mouse.y,E.mouse.f);
 let cur=null;gl.enableVertexAttribArray(pA);for(const b of all()){const s=b.scale*b.k;if(s<.003||b.life==='gone'||b.life==='egg')continue;const m=s<.2?lo:hi;
 if(m!==cur){cur=m;gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.vertexAttribPointer(pA,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib)}
 gl.uniform3f(U.uPos,b.x,b.y,b.z);gl.uniform3f(U.uRot,b.rx,b.ry,b.rz);gl.uniform4f(U.uA,s,1+(b.len-1)*b.m,b.neck*b.m,b.flat*b.m);
 gl.uniform4f(U.uB,b.twist*b.m,b.skew,b.wob,b.q);gl.uniform4f(U.uC,b.hue,b.gain,b.pearl,b.freq);gl.uniform3fv(U.uTint,b.tint);gl.uniform1f(U.uSeed,b.seed);gl.uniform1f(U.uFt,b.ft+(opt.start??6));
 gl.uniform4f(U.uHole,...b.dir,b.life==='tear'?b.hole:0);gl.uniform4f(U.uRip,...b.rip,b.ra*Math.exp(-b.rt*1.7));gl.uniform3f(U.uX,b.rt,M.fing,M.glow);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
 gl.disableVertexAttribArray(pA);if(!drops.length)return;
 drops.forEach((d,i)=>{const u=d.t/d.l,j=i*8;buf[j]=d.x;buf[j+1]=d.y;buf[j+2]=d.vx;buf[j+3]=d.vy;buf.set(d.c,j+4);buf[j+7]=Math.floor(100*Math.min(1,(1-u)*1.8))+Math.min(.98,d.r*(1-u*.5))});
 gl.useProgram(dp);gl.uniform1f(dU.asp,w/h);gl.uniform1f(dU.h,h);gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,drops.length*8),gl.DYNAMIC_DRAW);
 gl.enableVertexAttribArray(dA);gl.enableVertexAttribArray(dC);gl.vertexAttribPointer(dA,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(dC,4,gl.FLOAT,false,32,16);gl.drawArrays(gl.POINTS,0,drops.length);gl.disableVertexAttribArray(dA);gl.disableVertexAttribArray(dC)}
function size(){const w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}E.aspect=w/h}
let last=0,raf=0,slow=0,tx=9,ty=9,tf=0,hov=null,moved=false;
E.draw=()=>{size();opt.frame?.(T,still.matches?1:0,E);paint()};
E.advance=dt=>{T+=dt*rate;opt.frame?.(T,dt*rate,E);step(dt)};/* step by hand: used for testing */
E.paint=paint;
function loop(now){raf=0;const raw=(now-last)/1000,dt=Math.min(raw,.034);last=now;
 if(raw>.028&&raw<.3){if(++slow>40&&dpr>.8){dpr=Math.max(.75,dpr*.8);slow=0}}else slow=Math.max(0,slow-1);
 size();const m=E.mouse,k=1-Math.exp(-dt*7),px=m.x,py=m.y;m.x+=(tx-m.x)*k;m.y+=(ty-m.y)*k;m.f+=(tf-m.f)*k;m.v=Math.hypot(m.x-px,m.y-py)/Math.max(dt,.001);
 if(moved){moved=false;const h=E.hit(tx,ty);document.documentElement.style.cursor=h?'pointer':'';if(h){if(h.b!==hov&&h.b.rt>.5)E.poke(h.b,h.dir,.022);h.b.flow=Math.min(3.2,h.b.flow+m.v*.04)}hov=h?.b||null}
 E.advance(dt);paint();run()}
function run(){if(!raf&&!document.hidden&&!still.matches&&!E.paused)raf=requestAnimationFrame(loop)}
E.run=run;
document.addEventListener('visibilitychange',()=>{last=performance.now();run()});
still.addEventListener('change',()=>{E.draw();run()});
const ro=new ResizeObserver(()=>E.draw());ro.observe(canvas);
E.point=e=>{const r=canvas.getBoundingClientRect();return[((e.clientX-r.left)/r.width*2-1)*E.aspect,1-(e.clientY-r.top)/r.height*2]};
addEventListener('pointermove',e=>{[tx,ty]=E.point(e);if(E.mouse.x===9){E.mouse.x=tx;E.mouse.y=ty}tf=e.pointerType==='touch'?0:.26;moved=e.pointerType!=='touch'});
document.documentElement.addEventListener('pointerleave',()=>tf=0);
const free=e=>!e.target.closest('a,button');
addEventListener('pointerdown',e=>{if(!free(e))return;const h=E.hit(...E.point(e));if(h)E.poke(h.b,h.dir,.05)});
addEventListener('click',e=>{if(!free(e)||String(getSelection()))return;const h=E.hit(...E.point(e));if(h)E.pop(h.b,h.dir)});
canvas.addEventListener('webglcontextlost',()=>canvas.style.visibility='hidden');/* a lost canvas turns white, so hide it and leave the black page */
E.draw();run();return E}
