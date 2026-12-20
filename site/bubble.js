/* Iridescent soap-film bubbles. Raw WebGL, no dependencies.
   const b = Bubbles(canvas, {bodies:[{x,y,scale,...}], frame(t,dt,engine){}})
   World units: the canvas is 2 units tall, 2*aspect wide, origin in the centre.
   Body: x y z rx ry rz scale | len (1 = sphere, 2 = long) neck (0-.8) flat (0-.9)
   twist (radians) skew (one end bigger) wob (wobble) | hue tint[3] gain pearl (0-1) freq seed */
const BODY={x:0,y:0,z:0,rx:0,ry:0,rz:0,scale:.6,len:1,neck:0,flat:0,twist:0,skew:0,wob:.06,hue:0,tint:[1.1,.95,1],gain:1,pearl:.3,freq:1,seed:0};
function Bubbles(canvas,opt){
const VS=`precision highp float;
attribute vec3 p;uniform vec3 uPos,uRot,uMouse;uniform vec4 uA,uB;uniform float uT,uAsp,uSeed;
varying vec3 vP,vN;
mat2 r(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 world(vec3 q){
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
varying vec3 vP,vN;uniform vec3 uTint;uniform vec4 uC;uniform float uT,uSeed;
/* red, amber, hot pink, violet, blue, teal, and round again; warm colours get most of it */
vec3 ramp(float x){x=fract(x)*7.;vec3 a=vec3(.95,.07,.03),b=vec3(1.,.36,.02),c=vec3(1.,.72,.22),d=vec3(1.,.05,.42),e=vec3(.50,.05,.80),g=vec3(.03,.28,.98),h=vec3(.08,.72,.80);
 vec3 r=mix(a,b,smoothstep(0.,1.,x));r=mix(r,c,smoothstep(1.,1.7,x));r=mix(r,d,smoothstep(1.8,2.9,x));r=mix(r,e,smoothstep(3.2,4.3,x));r=mix(r,g,smoothstep(4.3,5.2,x));r=mix(r,h,smoothstep(5.2,5.9,x));return mix(r,a,smoothstep(6.,7.,x));}
void main(){
 float c=abs(normalize(vN).z),f=1.-c,t=uT*.22;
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
 float l=dot(o,vec3(.3,.5,.2));o=max(mix(vec3(l),o,1.42),0.)*uC.y;
 o=1.-exp(-o*1.45);
 o+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 gl_FragColor=vec4(max(o,0.),1.);}`;
const gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
const E={bodies:opt.bodies.map(b=>({...BODY,...b})),aspect:1,ok:!!gl,mouse:{x:9,y:9,f:0},snapshot(){},draw(){}};
if(!gl){canvas.classList.add('nogl');return E}
const pr=gl.createProgram();
for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);
 if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}
gl.linkProgram(pr);gl.useProgram(pr);
const U={};for(const n of['uPos','uRot','uMouse','uA','uB','uC','uTint','uT','uAsp','uSeed'])U[n]=gl.getUniformLocation(pr,n);
const R=220,C=180,v=[],ix=[];
for(let i=0;i<=R;i++)for(let j=0;j<=C;j++){const a=Math.PI*i/R,b=2*Math.PI*j/C;v.push(Math.cos(a),Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b));
 if(i<R&&j<C){const k=i*(C+1)+j;ix.push(k,k+1,k+C+1,k+1,k+C+2,k+C+1)}}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
gl.bindAttribLocation(pr,0,'p');const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
/* screen blending: overlapping films add light without clipping */
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.clearColor(0,0,0,1);
let dpr=Math.min(devicePixelRatio||1,2);
function paint(list,t,w,h){gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.uAsp,w/h);gl.uniform1f(U.uT,t);gl.uniform3f(U.uMouse,E.mouse.x,E.mouse.y,E.mouse.f);
 for(const b of list){if(b.scale<.004||b.gain<.004)continue;
 gl.uniform3f(U.uPos,b.x,b.y,b.z);gl.uniform3f(U.uRot,b.rx,b.ry,b.rz);gl.uniform4f(U.uA,b.scale,b.len,b.neck,b.flat);
 gl.uniform4f(U.uB,b.twist,b.skew,b.wob,0);gl.uniform4f(U.uC,b.hue,b.gain,b.pearl,b.freq);gl.uniform3fv(U.uTint,b.tint);gl.uniform1f(U.uSeed,b.seed);
 gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)}}
function size(){const w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}E.aspect=w/h}
/* still picture of any set of bodies, drawn into an ordinary 2D canvas */
E.snapshot=(out,bodies,t=4)=>{const w=out.width,h=out.height,f=E.mouse.f;E.mouse.f=0;canvas.width=w;canvas.height=h;paint(bodies.map(b=>({...BODY,...b})),t,w,h);out.getContext('2d').drawImage(canvas,0,0);E.mouse.f=f;size()};
const still=matchMedia('(prefers-reduced-motion: reduce)');
let T=opt.start??6,last=0,seen=true,raf=0,slow=0,tx=9,ty=9,tf=0;
E.draw=()=>{size();opt.frame?.(T,still.matches?1:0,E);paint(E.bodies,T,canvas.width,canvas.height)};
function loop(now){raf=0;const raw=(now-last)/1000,dt=Math.min(raw,.05);last=now;T+=dt;
 /* drop resolution if the device cannot keep up */
 if(raw>.028&&raw<.3){if(++slow>40&&dpr>.8){dpr=Math.max(.75,dpr*.8);slow=0}}else slow=Math.max(0,slow-1);
 size();const m=E.mouse,k=1-Math.exp(-dt*6);m.x+=(tx-m.x)*k;m.y+=(ty-m.y)*k;m.f+=(tf-m.f)*k;
 opt.frame?.(T,dt,E);paint(E.bodies,T,canvas.width,canvas.height);run()}
function run(){if(!raf&&seen&&!document.hidden&&!still.matches)raf=requestAnimationFrame(loop)}
const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;last=performance.now();run()});io.observe(canvas);
document.addEventListener('visibilitychange',()=>{last=performance.now();run()});
still.addEventListener('change',()=>{E.draw();run()});
const ro=new ResizeObserver(()=>E.draw());ro.observe(canvas);
addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=((e.clientX-r.left)/r.width*2-1)*E.aspect;ty=1-(e.clientY-r.top)/r.height*2;if(E.mouse.x===9){E.mouse.x=tx;E.mouse.y=ty}tf=.32});
document.documentElement.addEventListener('pointerleave',()=>tf=0);
canvas.addEventListener('webglcontextlost',()=>canvas.classList.add('nogl'));
opt.before?.(E);E.draw();run();return E}
