{
/* Where the bubble sits, its shape and its colour, for each section on screen.
   x: fraction of half the width. y: -1 bottom to 1 top. s: size. hue: 0 to 1.
   The second set (x2, y2, s2, h2) is the companion bubble. */
const HOME=[
{x:.2,y:.14,s:.5,len:1.9,neck:.5,flat:.72,tw:3.2,rz:.42,hue:.2,x2:.12,y2:.2,s2:.36,h2:.6,r:1.25,g:.85,a:1},
{x:-.46,y:0,s:.66,len:1.2,neck:.45,flat:.5,tw:2.2,rz:1.1,hue:.05,x2:-.14,y2:-.5,s2:.22,h2:.4,r:1.45,g:.72,a:1},
{x:.46,y:0,s:.5,len:1.55,neck:.6,flat:.8,tw:4,rz:-.7,hue:.55,x2:.54,y2:.1,s2:.42,h2:.8,r:1,g:.9,a:1},
{x:-.46,y:0,s:.46,len:1.8,neck:.55,flat:.85,tw:5,rz:1.35,hue:.36,x2:-.5,y2:.05,s2:.5,h2:.1,r:1.2,g:.85,a:1},
{x:.44,y:.05,s:.62,len:1.1,neck:.3,flat:.4,tw:1.6,rz:.3,hue:.7,x2:.2,y2:-.55,s2:.2,h2:.2,r:1.1,g:.9,a:1},
{x:0,y:0,s:.62,len:1.7,neck:.5,flat:.7,tw:3,rz:1.5,hue:.12,x2:.9,y2:-.5,s2:.24,h2:.7,r:1.3,g:.8,a:.9},
{x:-.46,y:.02,s:.6,len:1.3,neck:.45,flat:.6,tw:2.8,rz:-.5,hue:.45,x2:-.2,y2:.56,s2:.18,h2:.1,r:1.2,g:.9,a:1},
{x:0,y:0,s:.86,len:1.06,neck:.1,flat:.15,tw:1,rz:0,hue:.16,x2:.62,y2:.62,s2:.14,h2:.6,r:1.3,g:.8,a:1}];
const PAGE=[
{x:.6,y:.2,s:.5,len:1.6,neck:.5,flat:.7,tw:3.2,rz:.6,hue:.2,x2:.42,y2:-.3,s2:.2,h2:.6,r:1.25,g:.85,a:1},
{x:.7,y:.05,s:.34,len:1.3,neck:.4,flat:.5,tw:2.4,rz:1.1,hue:.05,x2:.5,y2:-.5,s2:.13,h2:.4,r:1.4,g:.75,a:.9},
{x:.66,y:-.12,s:.3,len:1.7,neck:.55,flat:.75,tw:4,rz:-.6,hue:.55,x2:.84,y2:.4,s2:.15,h2:.8,r:1.05,g:.9,a:.9},
{x:.72,y:.1,s:.36,len:1.1,neck:.2,flat:.3,tw:1.6,rz:.3,hue:.36,x2:.5,y2:.46,s2:.12,h2:.1,r:1.2,g:.85,a:.9},
{x:.66,y:0,s:.3,len:1.5,neck:.5,flat:.8,tw:4.6,rz:1.5,hue:.7,x2:.86,y2:-.42,s2:.16,h2:.2,r:1.1,g:.9,a:.9}];
/* small free bubbles that rise past: [x, speed, phase, size] */
const F=[[-.96,.021,.2,.05],[.9,.016,.55,.07],[-.2,.025,.85,.035],[.62,.019,.05,.045]];
const home=!!document.querySelector('.home'),sec=[...document.querySelectorAll(home?'.home section':'.top,.page section')];
/* data-y on a section moves the bubble up or down there, to keep it off text */
const pose=i=>{const P=home?HOME[Math.min(i,HOME.length-1)]:i?PAGE[1+(i-1)%4]:PAGE[0],y=sec[i]?.dataset.y;return y?{...P,y:+y,y2:+y-.1}:P};
/* each section holds its pose while it fills the screen; scrolling between two blends their poses */
let stops=[];
function measure(){const vh=innerHeight,max=document.documentElement.scrollHeight-vh;let end=0;
 stops=sec.map((s,i)=>{const r=s.getBoundingClientRect(),t=r.top+scrollY;let a=t,b=t+r.height-vh;if(b<a)a=b=(a+b)/2;if(!i)a=0;a=Math.max(end+(i?1:0),Math.min(a,max));b=Math.max(a,Math.min(b,max));end=b;return[a,b]})}
measure();new ResizeObserver(measure).observe(document.body);addEventListener('resize',measure);
function where(y){for(let i=0;i<stops.length;i++){if(y<=stops[i][1]){if(!i||y>=stops[i][0])return i;const a=stops[i-1][1];return i-1+(y-a)/(stops[i][0]-a)}}return stops.length-1}
let sy=scrollY,sv=0;const now={...pose(0)};
const eng=Bubbles(document.getElementById('c'),{start:7,mode:'snap',bodies:[{wob:.07,seed:1,pearl:.62},{wob:.07,seed:9,pearl:.62,len:1.1,neck:.2,flat:.3,twist:1.4},{seed:14,wob:.05,pearl:.5},...F.map((f,i)=>({seed:20+i*7,hue:i*.27,wob:.05,pearl:.4}))],
frame(t,dt,E){const a=E.aspect,p=a<.9,f=where(scrollY),i=Math.max(0,Math.min(sec.length-2,Math.floor(f))),u=f-i,e=u*u*(3-2*u),q=dt>=1||!dt?1:1-Math.exp(-dt*5),P=pose(i),N=pose(i+1);
 for(const k in now)now[k]+=(P[k]+(N[k]-P[k])*e-now[k])*q;
 const [A,B,C]=E.bodies,read=home?0:Math.min(1,f);
 let k=p?Math.min(.78,a*1.12)*(1-read*.35):Math.min(1,a/1.5),w=p?a*(home?.3:.3+read*.55):a,up=p?(home?.36*Math.min(1,Math.max(0,sec.length-1-f)):.28+read*.2):0,dim=p?1-read*.55:1;
 A.x=now.x*w;A.y=now.y+up+Math.sin(t*.4)*.02;A.scale=now.s*k;A.len=now.len;A.neck=now.neck;A.flat=now.flat;A.twist=now.tw;A.rz=now.rz+Math.sin(t*.18)*.08;A.rx=t*.14+f*.9;A.ry=Math.sin(t*.2)*.2;A.hue=now.hue;
 A.tint=B.tint=[now.r*.9,now.g*1.1,1.05];A.gain=B.gain=C.gain=now.a*dim;
 B.x=now.x2*w;B.y=now.y2+up;B.scale=now.s2*k;B.hue=now.h2;B.rx=-t*.12;B.rz=t*.08+f;
 C.x=(now.x+(home?.34:-.2))*w+Math.sin(t*.3)*.04;C.y=now.y+up-.62+Math.sin(t*.43)*.05;C.scale=.07*k;C.hue=now.h2;
 F.forEach((z,i)=>{const o=E.bodies[3+i],u=(t*z[1]+z[2])%1;o.x=z[0]*a+Math.sin(t*.5+i*2)*.05;o.y=u*2.5-1.25;o.scale=z[3];o.rx=t*.2;o.gain=dim});
 /* scrolling drags the film: it stretches, then springs back */
 if(dt>0&&dt<1){const v=(scrollY-sy)/innerHeight/dt;sy=scrollY;sv+=(v-sv)*Math.min(1,dt*10);for(const o of [A,B,C]){o.qv-=Math.max(-3,Math.min(3,sv))*dt*3.2;o.flow=Math.min(3,o.flow+Math.abs(sv)*dt*3)}
  A.x+=Math.sin(t*.31)*.02;A.scale*=1+Math.sin(t*.8)*.012;B.x+=Math.sin(t*.37+1)*.025;B.y+=Math.cos(t*.45)*.025}}});
window.eng=eng;
addEventListener('scroll',()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&eng.draw(),{passive:true});

/* home page buttons: pop, and an optional sound made on the spot */
const pop=document.getElementById('pop'),snd=document.getElementById('snd');
if(pop){const front=[0,0,1];pop.onclick=()=>{const b=eng.bodies[0],h=eng.hit(b.x+b.scale*.5*Math.cos(b.rz),b.y+b.scale*.5*Math.sin(b.rz));eng.pop(b,h&&h.b===b?h.dir:front)};
let ac=null,on=false;snd.onclick=()=>{on=!on;snd.setAttribute('aria-pressed',on);snd.textContent=on?'Sound on':'Sound off';if(on){ac=ac||new AudioContext();ac.resume().catch(()=>{})}};
eng.onpop=b=>{if(!on||!ac)return;const n=ac.currentTime,big=Math.min(1,b.scale*1.6),d=.05+.07*big,g=ac.createGain(),o=ac.createOscillator();
 o.frequency.setValueAtTime(1500-900*big,n);o.frequency.exponentialRampToValueAtTime(110,n+d);g.gain.setValueAtTime(.25,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d);
 const len=Math.floor(ac.sampleRate*.04),bf=ac.createBuffer(1,len,ac.sampleRate),c=bf.getChannelData(0);for(let i=0;i<len;i++)c[i]=(Math.random()*2-1)*(1-i/len)**3*.16;const s=ac.createBufferSource();s.buffer=bf;s.connect(ac.destination);s.start(n)}}

/* image viewer: every picture on a page, in order, with arrow keys and swipe */
const Z=[...document.querySelectorAll('a.zoom')];
if(Z.length){const d=document.createElement('dialog');d.setAttribute('aria-label','Image viewer');
 d.innerHTML='<img alt=""><p aria-live="polite"></p><button class="prev">Previous</button><button class="fwd">Next</button><button class="x">Close</button>';document.body.append(d);
 const im=d.querySelector('img'),cap=d.querySelector('p'),[b,n,x]=d.querySelectorAll('button');let at=0,x0=null;
 const show=i=>{at=(i+Z.length)%Z.length;const t=Z[at].querySelector('img');im.src=Z[at].href;im.alt=t.alt;cap.textContent=`${t.alt} (${at+1} of ${Z.length})`};
 Z.forEach((a,i)=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();show(i);d.showModal();x.focus();eng.paused=true}));
 b.onclick=()=>show(at-1);n.onclick=()=>show(at+1);x.onclick=()=>d.close();b.hidden=n.hidden=Z.length<2;
 d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)});
 d.addEventListener('close',()=>{Z[at].focus({preventScroll:false});eng.paused=false;eng.run?.()});
 for(const k of ['click','pointerdown'])d.addEventListener(k,e=>e.stopPropagation());
 im.onclick=e=>{const r=im.getBoundingClientRect(),s=Math.min((r.width)/im.naturalWidth,r.height/im.naturalHeight);if(Math.abs(e.clientX-r.left-r.width/2)>im.naturalWidth*s/2)d.close()};
 d.addEventListener('touchstart',e=>x0=e.touches.length===1?e.touches[0].clientX:null,{passive:true});
 d.addEventListener('touchend',e=>{if(x0===null)return;const m=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(m)>50&&!(visualViewport?.scale>1.05))show(at+(m<0?1:-1))})}
}
