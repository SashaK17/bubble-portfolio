/* Interactive variable fonts.
   Link weight on hover is plain CSS, in site.css.
   Headlines: every letter is its own small box of fixed width, and swells as the pointer comes near or when a bubble pops. */
(async()=>{
const REST=580,OPSZ=11,PEAK=900,REACH=1.5;/* headline weight at rest and stroke setting, same as in site.css; heaviest letter (up to 900); reach of the pointer in letter heights */
try{await Promise.all([document.fonts.load('580 40px "Bodoni Moda"'),document.fonts.ready])}catch{}

const still=matchMedia('(prefers-reduced-motion: reduce)');if(still.matches)return;
const heads=[...document.querySelectorAll('main :is(h1,h2)')].map(h=>{
 const box=h.querySelector('span')||h,node=box.firstChild,text=box.textContent;if(!node||node.nodeType!==3||box.childNodes.length>1)return null;
 const fs=parseFloat(getComputedStyle(h).fontSize),R=document.createRange(),W=[...text].map((_,i)=>{R.setStart(node,i);R.setEnd(node,i+1);return R.getBoundingClientRect().width/fs});
 const out=document.createElement('span'),L=[];out.setAttribute('aria-hidden','true');let i=0;
 for(const part of text.match(/\s+|[^\s-]*-|[^\s-]+/g)||[]){if(/^\s/.test(part)){out.append(part.includes('\u00a0')?'\u00a0':' ');i+=part.length;continue}
  const w=document.createElement('span');w.className='w';for(const ch of part){const l=document.createElement('span');l.className='l';l.textContent=ch;l.style.width=W[i++].toFixed(4)+'em';w.append(l);L.push({el:l,v:0,to:0})}out.append(w)}
 const sr=document.createElement('span');sr.className='sr';sr.textContent=text;h.classList.add('split');h.style.position||='relative';box.replaceChildren(sr,out);
 return{h,L,live:false,busy:false}}).filter(Boolean);
const io=new IntersectionObserver(es=>{for(const e of es)heads.find(o=>o.h===e.target).live=e.isIntersecting},{rootMargin:'60px'});heads.forEach(o=>io.observe(o.h));

let px=-1e4,py=-1e4,waves=[],raf=0,last=0;
function frame(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;waves=waves.filter(w=>(w.t+=dt)<.9);let go=waves.length>0;
 for(const o of heads){if(!o.live&&!o.busy&&!o.hot)continue;const b=o.h.getBoundingClientRect(),fs=b.height&&parseFloat(getComputedStyle(o.h).fontSize),r=fs*REACH;
  const near=px>b.left-r&&px<b.right+r&&py>b.top-r&&py<b.bottom+r;if(!near&&!waves.length&&!o.busy&&!o.hot)continue;
  const P=o.L.map(l=>l.el.getBoundingClientRect());o.busy=false;
  o.L.forEach((l,i)=>{const c=P[i],x=c.left+c.width/2,y=c.top+c.height/2;let to=near?Math.max(0,1-Math.hypot(x-px,(y-py)*1.2)/r):0;to=to*to*(3-2*to);
   for(const w of waves){const d=(Math.hypot(x-w.x,y-w.y)-w.t*w.speed)/(fs*1.1);to=Math.max(to,Math.exp(-d*d)*(1-w.t/.9)*.9)}
   l.v+=(to-l.v)*(1-Math.exp(-dt*(to>l.v?waves.length?30:16:7)));if(Math.abs(to-l.v)>.004)o.busy=true;else l.v=to});
  o.hot=o.L.some(l=>l.v>0);/* still has bold letters to settle once the pointer is gone */
  for(const l of o.L){const k=Math.round(REST+(PEAK-REST)*l.v);if(k!==l.k){l.k=k;l.el.style.fontVariationSettings=k===REST?'':`"opsz" ${OPSZ},"wght" ${k}`}}
  go=go||o.busy}
 if(go)run()}
function run(){if(!raf){if(performance.now()-last>60)last=performance.now();raf=requestAnimationFrame(frame)}}
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=e.clientX;py=e.clientY;run()},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{px=py=-1e4;run()});
addEventListener('scroll',()=>{if(px>-1e3)run()},{passive:true});
/* a popping bubble sends a ring through nearby headlines; this is also how the effect works on touch screens */
if(window.eng){const was=eng.onpop;eng.onpop=b=>{was?.(b);const c=document.getElementById('c').getBoundingClientRect();waves.push({x:c.left+(b.x/eng.aspect+1)/2*c.width,y:c.top+(1-b.y)/2*c.height,t:0,speed:Math.max(innerWidth,innerHeight)*1.1});run()}}
window.typeReady=true;
})();
