/* Real values are always visible. Motion illustrates selection and reconciliation only. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const plot=$('#plot'), cols=$$('.column'), rows=JSON.parse($('#window-data').textContent);
if (!plot||cols.length!==rows.length) return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const enabled=()=>!document.hidden&&!reduced.matches&&document.documentElement.dataset.flow!=='off'&&document.body.dataset.fx!=='off'&&document.querySelector('#motion')?.getAttribute('aria-pressed')!=='true';
const tooltip=document.createElement('span');tooltip.id='cp-r-plot-tip';tooltip.className='cp-r-tooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;plot.append(tooltip);
let shown=-1,fromFocus=false,mode='jobs';
const rx=n=>(n/1048576).toFixed(2);
function closeTip(){if(shown>=0)cols[shown].removeAttribute('aria-describedby');shown=-1;tooltip.hidden=true}
function tip(i,keyboard=false){closeTip();shown=i;fromFocus=keyboard;const d=rows[i];tooltip.textContent='W'+String(i+1).padStart(2,'0')+' · '+(mode==='ram'?rx(d.minram)+'–'+rx(d.maxram)+' GiB available':d.jobs.toLocaleString('en-US')+' jobs = '+d.receipts.toLocaleString('en-US')+' receipts');tooltip.hidden=false;cols[i].setAttribute('aria-describedby',tooltip.id);let a=plot.getBoundingClientRect(),b=cols[i].getBoundingClientRect();tooltip.style.left=Math.max(2,Math.min(a.width-tooltip.offsetWidth-2,b.x+b.width/2-a.x-tooltip.offsetWidth/2))+'px'}
for(const [i,col] of cols.entries()){col.style.setProperty('--r-i',i);col.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')tip(i)});col.addEventListener('pointerleave',()=>{if(!fromFocus)closeTip()});col.addEventListener('focus',()=>tip(i,true));col.addEventListener('blur',closeTip);col.addEventListener('keydown',e=>{if(e.key==='Escape')closeTip()})}
function tick(){mode=plot.classList.contains('resources')?'ram':'jobs';if(shown>=0)tip(shown,fromFocus);if(mode==='ram'&&enabled()){plot.classList.remove('cp-r-enter-bars');plot.classList.add('cp-r-draw-range')}else{plot.classList.remove('cp-r-draw-range')}}
$('#jobs-view').addEventListener('click',tick);$('#ram-view').addEventListener('click',tick);
const change=$('#window-select');change.addEventListener('change',closeTip);$('#prev').addEventListener('click',closeTip);$('#next').addEventListener('click',closeTip);
window.addEventListener('resize',closeTip,{passive:true});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTip()});
const parts=[$('.paper'),...$$('.metric'),plot,$('#decision .decision')].filter(Boolean);$$('.metric').forEach((el,i)=>el.style.setProperty('--r-i',i));
const io='IntersectionObserver'in window?new IntersectionObserver(es=>{for(const en of es)if(en.isIntersecting){io.unobserve(en.target);if(enabled())en.target.classList.add(en.target===plot?'cp-r-enter-bars':'cp-r-local-in')}},{threshold:.12}):null;
parts.forEach(e=>io?.observe(e));
})();
