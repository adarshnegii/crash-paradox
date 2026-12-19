/* Crash Paradox: shared ambient compositor. Reading position and the system clock
   drive illustration only. Historical data and application controls are never mutated. */
(()=>{
'use strict';
const root=document.documentElement,doc=document,hero=doc.querySelector('.hero,#intro'),btn=doc.querySelector('#motion');
if(!hero||!btn||root.dataset.cpFieldInitialized)return;
root.dataset.cpFieldInitialized='1';
const layer=(name,host)=>{const item=doc.createElement('div');item.className='flow-'+name;item.setAttribute('aria-hidden','true');host.append(item);return item};
const depth=layer('depth',hero), rim=layer('rim',doc.body), track=layer('track',doc.body);
const light=hero.querySelector('.light');if(light)light.after(depth);else hero.prepend(depth);
depth.innerHTML='<div><i class="azure"></i><i class="ember"></i><i class="iris"></i><i class="ray"></i></div>';
const nodes=[...new Set(doc.querySelectorAll('main>section:not(.hero),main>.wrap>section,main>.wrap>.stats,main>.stats,main>.band,footer'))].filter(n=>!n.closest('.inspector'));
const tone=n=>n.matches('.proof,.data-strip')?'paper':n.matches('footer')?'footer':n.matches('.lab,.replaydesk,.night')?'console':n.matches('.evidence,.directory,.decision-grid')?'quiet':'standard';
nodes.forEach((node,i)=>{
 const sky=doc.createElement('div');sky.className='field-sky';sky.dataset.variant=String(i%3);sky.dataset.tone=tone(node);sky.setAttribute('aria-hidden','true');
 sky.innerHTML='<div class="field-lens"><i class="field-emitter"></i><i class="field-shaft"></i></div>';
 node.classList.add('field-zone');node.prepend(sky);
});
const mq=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)'), live=new Set(), finite=new Set(), heroLights=[];
let heroVisible=true, enabled=false, running=false, raf=0, activeTarget=null,lastTarget=null,progressCleanup=null, fraction=0,pointerX=0,pointerY=0;
const motion=window.Motion, anime=window.anime;
function lamp(q,frames,duration){
 const el=depth.querySelector(q);if(!el?.animate)return;
 const a=el.animate(frames.map(transform=>({transform})),{iterations:Infinity,duration,easing:'ease-in-out',direction:'alternate'});a.pause();heroLights.push(a);
}
lamp('.azure',['translate(-24%,10%) scale(.86)','translate(21%,33%) scale(1.16)'],9800);
lamp('.ember',['translate(19%,19%) scale(.9)','translate(-27%,-26%) scale(1.09)'],8300);
lamp('.ray',['translateX(-83%) skew(-12deg)','translateX(89%) skew(12deg)'],8500);
lamp('.iris',['rotate(-36deg)','rotate(77deg)'],10400);
function schedule(){if(running&&!raf)raf=requestAnimationFrame(flush)}
function flush(){
 raf=0;if(!running)return;
 track.style.transform='scaleX('+fraction.toFixed(5)+')';
 // Keep compositor-only drift under a few pixels; do not move controls or data marks.
 const sway=(fraction-.5)*12;
 if(lastTarget&&lastTarget!==activeTarget){lastTarget.style.removeProperty('--cp-present-x');lastTarget.style.removeProperty('--cp-present-y')}
 for(const zone of live){zone.style.setProperty('--cp-present-y',(sway+(zone===activeTarget?pointerY:0)).toFixed(2)+'px')}
 if(activeTarget){activeTarget.style.setProperty('--cp-present-x',pointerX.toFixed(2)+'px');activeTarget.style.setProperty('--cp-present-y',(sway+pointerY).toFixed(2)+'px')}
 lastTarget=activeTarget;
}
function reading(v){fraction=Math.min(1,Math.max(0,v));schedule()}
const nativeScroll=()=>reading(scrollY/Math.max(1,doc.documentElement.scrollHeight-innerHeight));
function listenScroll(){
 if(progressCleanup)return;
 if(typeof motion?.scroll==='function'){
  try{progressCleanup=motion.scroll(reading);return}catch{}
 }
 window.addEventListener('scroll',nativeScroll,{passive:true});window.addEventListener('resize',nativeScroll,{passive:true});nativeScroll();
 progressCleanup=()=>{window.removeEventListener('scroll',nativeScroll);window.removeEventListener('resize',nativeScroll)};
}
function lights(){for(const a of heroLights){if(running&&heroVisible)a.play();else a.pause()}}
function sync(){
 enabled=!mq.matches&&root.dataset.motion!=='paused'&&btn.getAttribute('aria-pressed')!=='true';
 running=enabled&&!doc.hidden;
 const flow=enabled?'on':'off';if(root.dataset.flow!==flow)root.dataset.flow=flow;
 root.toggleAttribute('data-cp-hidden',doc.hidden);
 if(running){listenScroll();schedule()}else{
  if(raf){cancelAnimationFrame(raf);raf=0}if(progressCleanup){progressCleanup();progressCleanup=null}
  for(const a of finite){a.revert?.()} finite.clear();
  if(activeTarget){activeTarget.style.removeProperty('--cp-present-x');activeTarget.style.removeProperty('--cp-present-y')}
  activeTarget=null;pointerX=pointerY=0;
 }
 rim.hidden=!running;lights();
}
new MutationObserver(sync).observe(btn,{attributes:true,attributeFilter:['aria-pressed']});
doc.addEventListener('cp:motion',sync);window.addEventListener('cp:motion',sync);
mq.addEventListener('change',sync);doc.addEventListener('visibilitychange',sync);
window.addEventListener('pageshow',sync);
const zones=new IntersectionObserver(es=>{
 for(const e of es){
  if(e.target===hero){heroVisible=e.isIntersecting;continue}
  e.target.toggleAttribute('data-field-live',e.isIntersecting);if(e.isIntersecting)live.add(e.target);else live.delete(e.target);
 }lights();schedule()
});[hero,...nodes].forEach(s=>zones.observe(s));
doc.addEventListener('pointermove',e=>{
 if(!running||!fine.matches||e.pointerType!=='mouse')return;
 const s=e.target?.closest?.('.field-zone,.hero,#intro');
 activeTarget=s===hero?depth:s;pointerX=(e.clientX/innerWidth-.5)*26;pointerY=(e.clientY/innerHeight-.5)*15;schedule()
},{passive:true});
doc.addEventListener('pointerout',e=>{if(!e.relatedTarget){activeTarget=null;pointerX=pointerY=0;schedule()}},{passive:true});
function appear(els,move=false){
 if(!running||!anime?.animate)return;
 const targets=[...els].filter(el=>el instanceof HTMLElement&&!el.matches('button,a,summary,input,select,textarea')&&!el.querySelector('button,a,summary,input,select,textarea'));
 if(!targets.length)return;
 const props={opacity:[.72,1],duration:move?430:220,delay:anime.stagger(move?55:25),ease:'outCubic',onComplete:s=>{finite.delete(s);s.revert()}};
 if(move)props.translateY=[8,0]; const a=anime.animate(targets,props);finite.add(a)
}
const arrivals=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){arrivals.unobserve(e.target);appear(e.target.querySelectorAll(':scope h2,:scope .eyeline'),true)}}},{threshold:0,rootMargin:'0px 0px -6% 0px'});
nodes.forEach(n=>arrivals.observe(n));
for(const [key,sel] of [['#stage-title','#stage-title,#broken > span,#guarded > span'],['#period','#period,#i-jobs,#i-receipts'],['#frame-title','#frame-title,#framesummary,#evidence-title'],['#version-tag','#version-tag,#version-text'],['#sponsor-detail','#sponsor-detail h3,#sponsor-detail dd']]){
 const node=doc.querySelector(key);if(node)new MutationObserver(()=>appear(doc.querySelectorAll(sel))).observe(node,{childList:true,subtree:true,characterData:true})
}
sync();appear(doc.querySelectorAll('.filmstat strong,.paper .pair,.hero-summary'),true);
})();
