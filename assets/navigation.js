/* No routing interceptions: fragment navigation, keyboard activation, search,
   scroll restoration and history remain native in the extracted package. */
(() => {
  'use strict';
  const h=document.querySelector('#cp-global-header');
  if(!h)return;
  const b=h.querySelector('#motion'), routes=[...h.querySelectorAll('.fn-route')], mo=matchMedia('(prefers-reduced-motion: reduce)');
  const isFile=location.protocol==='file:', ownName=/^cp-fieldnotes-motion:(paused|on)$/;
  const nativePage=Number(h.dataset.page), foot=[...document.querySelectorAll('#cp-global-footer .fn-footnav a')];
  let last='',scheduled=false;
  function select(){
    const i=(nativePage===0&&location.hash==='#evidence')?3:nativePage;
    h.style.setProperty('--fn-index',i);
    for(const [idx,link] of routes.entries()){link.removeAttribute('aria-current');if(idx===i)link.setAttribute('aria-current',i===3?'location':'page');}
    for(const [idx,link] of foot.entries()){link.removeAttribute('aria-current');if(idx===i)link.setAttribute('aria-current',i===3?'location':'page');}
  }
  function refresh(persist){
    const off=mo.matches||b.getAttribute('aria-pressed')==='true';
    const v=off?'paused':'on',label=mo.matches?'Reduced motion':off?'Resume motion':'Pause motion';
    const textTarget=b.querySelector('span')||b;
    if(textTarget.textContent!==label)textTarget.textContent=label;
    if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);
    if(b.title!==label)b.title=label;
    document.documentElement.dataset.motion=v;
    if(persist&&!mo.matches){
      try{localStorage.setItem('cp-motion',v)}catch{}
      if(isFile&&(!window.name||ownName.test(window.name)))window.name='cp-fieldnotes-motion:'+v;
    }
    if(v!==last){last=v;document.dispatchEvent(new CustomEvent('cp:motion',{detail:{paused:off}}));}
  }
  function restore(){
    let value=null;
    if(isFile&&ownName.test(window.name))value=window.name.slice(window.name.indexOf(':')+1);
    else try{value=localStorage.getItem('cp-motion')}catch{}
    if(!mo.matches&&(value==='paused'||value==='on')&&(b.getAttribute('aria-pressed')==='true')!==(value==='paused'))b.click();
    refresh(false);
  }
  b.addEventListener('click',()=>queueMicrotask(()=>refresh(true)));
  new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;refresh(false)})}).observe(b,{attributes:true,attributeFilter:['aria-pressed','disabled']});
  mo.addEventListener?.('change',()=>queueMicrotask(()=>refresh(false)));
  addEventListener('hashchange',select);addEventListener('pageshow',()=>{select();restore()});
  addEventListener('storage',e=>{if(e.key==='cp-motion')restore()});
  select();restore();
})();
