{
/* one pose per section; scrolling blends between neighbours.
   x is a fraction of half the width; second body is the companion bubble */
const K=[
{x:.2,y:.14,s:.5,len:1.9,neck:.5,flat:.72,tw:3.2,rz:.42,hue:.2,x2:.12,y2:.2,s2:.36,h2:.6,r:1.25,g:.85},
{x:-.42,y:0,s:.66,len:1.2,neck:.45,flat:.5,tw:2.2,rz:1.1,hue:.05,x2:-.1,y2:-.5,s2:.22,h2:.4,r:1.45,g:.72},
{x:.42,y:0,s:.5,len:1.55,neck:.6,flat:.8,tw:4,rz:-.7,hue:.55,x2:.5,y2:.1,s2:.42,h2:.8,r:1,g:.9},
{x:-.4,y:0,s:.46,len:1.8,neck:.55,flat:.85,tw:5,rz:1.35,hue:.36,x2:-.46,y2:.05,s2:.5,h2:.1,r:1.2,g:.85},
{x:.44,y:.05,s:.62,len:1.1,neck:.3,flat:.4,tw:1.6,rz:.3,hue:.7,x2:.2,y2:-.55,s2:.2,h2:.2,r:1.1,g:.9},
{x:0,y:0,s:.86,len:1.06,neck:.1,flat:.15,tw:1,rz:0,hue:.16,x2:.62,y2:.62,s2:.14,h2:.6,r:1.3,g:.8}];
/* small free bubbles that rise past: [x, speed, phase, size] */
const F=[[-.96,.021,.2,.05],[.9,.016,.55,.07],[-.2,.025,.85,.035],[.62,.019,.05,.045]];let sy=scrollY,sv=0;
const sec=[...document.querySelectorAll('section')],now={...K[0]};
const eng=Bubbles(c,{start:7,mode:document.body.dataset.mode,bodies:[{wob:.07,seed:1,pearl:.62},{wob:.07,seed:9,pearl:.62,len:1.1,neck:.2,flat:.3,twist:1.4},{seed:14,wob:.05,pearl:.5},...F.map((f,i)=>({seed:20+i*7,hue:i*.27,wob:.05,pearl:.4}))],
frame(t,dt,E){const a=E.aspect,p=a<.9,f=Math.max(0,Math.min(K.length-1,scrollY/sec[0].offsetHeight)),i=Math.min(K.length-2,Math.floor(f)),u=f-i,e=u*u*(3-2*u),q=dt>=1||!dt?1:1-Math.exp(-dt*5);
 for(const k in now)now[k]+=(K[i][k]+(K[i+1][k]-K[i][k])*e-now[k])*q;
 const [A,B,C]=E.bodies,k=p?Math.min(.78,a*1.12):Math.min(1,a/1.5),w=p?a*.3:a,up=p?.3*Math.min(1,Math.max(0,(K.length-1-f))):0;
 A.x=now.x*w;A.y=now.y+up+Math.sin(t*.4)*.02;A.scale=now.s*k;A.len=now.len;A.neck=now.neck;A.flat=now.flat;A.twist=now.tw;A.rz=now.rz+Math.sin(t*.18)*.08;A.rx=t*.14+f*.9;A.ry=Math.sin(t*.2)*.2;A.hue=now.hue;
 A.tint=B.tint=[now.r*.9,now.g*1.1,1.05];
 B.x=now.x2*w;B.y=now.y2+up;B.scale=now.s2*k;B.hue=now.h2;B.rx=-t*.12;B.rz=t*.08+f;
 C.x=(now.x+.34)*w+Math.sin(t*.3)*.04;C.y=now.y+up-.62+Math.sin(t*.43)*.05;C.scale=.07*k;C.hue=now.h2;
 F.forEach((z,i)=>{const o=E.bodies[3+i],u=(t*z[1]+z[2])%1;o.x=z[0]*a+Math.sin(t*.5+i*2)*.05;o.y=u*2.5-1.25;o.scale=z[3];o.rx=t*.2});
 /* scrolling drags the film: it stretches, then springs back */
 if(dt>0&&dt<1){const v=(scrollY-sy)/innerHeight/dt;sy=scrollY;sv+=(v-sv)*Math.min(1,dt*10);for(const o of [A,B,C]){o.qv-=Math.max(-3,Math.min(3,sv))*dt*3.2;o.flow=Math.min(3,o.flow+Math.abs(sv)*dt*3)}
  A.x+=Math.sin(t*.31)*.02;A.scale*=1+Math.sin(t*.8)*.012;B.x+=Math.sin(t*.37+1)*.025;B.y+=Math.cos(t*.45)*.025}}});
const front=[0,0,1];pop.onclick=()=>{const b=eng.bodies[0],h=eng.hit(b.x+b.scale*.5*Math.cos(b.rz),b.y+b.scale*.5*Math.sin(b.rz));eng.pop(b,h&&h.b===b?h.dir:front)};
/* optional pop sound, made on the spot: a click of noise and a quick falling note */
let ac=null,on=false;snd.onclick=()=>{on=!on;snd.setAttribute('aria-pressed',on);snd.textContent=on?'Sound on':'Sound off';if(on){ac=ac||new AudioContext();ac.resume().catch(()=>{})}};
eng.onpop=b=>{if(!on||!ac)return;const n=ac.currentTime,big=Math.min(1,b.scale*1.6),lg=document.body.dataset.mode==='slow'?4:1,d=(.05+.07*big)*lg,g=ac.createGain(),o=ac.createOscillator();
 o.frequency.setValueAtTime((1500-900*big)/(lg>1?2:1),n);o.frequency.exponentialRampToValueAtTime(110,n+d);g.gain.setValueAtTime(.25,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d);
 const len=Math.floor(ac.sampleRate*.04*lg),bf=ac.createBuffer(1,len,ac.sampleRate),c=bf.getChannelData(0);for(let i=0;i<len;i++)c[i]=(Math.random()*2-1)*(1-i/len)**3*.16;const s=ac.createBufferSource();s.buffer=bf;s.connect(ac.destination);s.start(n)};
window.eng=eng;
addEventListener('scroll',()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&eng.draw(),{passive:true});
}
