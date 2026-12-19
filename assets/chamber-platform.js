/* Classic script, so all file:// entry points work with no origin server.
   Workers do not run in this browser. The approved show() is the only authority. */
(() => {
  'use strict';
  const host = document.querySelector('[data-cp3d-host]');
  const control = document.getElementById('cp3d-view');
  if (!host || !control || !window.CP3DStory) return;
  const $ = id => document.getElementById(id);
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const contrast = window.matchMedia('(forced-colors: active)');
  const narrowTouch = window.matchMedia('(max-width: 767px) and (pointer: coarse)');
  const connection = navigator.connection;
  const positiveAtMost = (value,limit) => Number.isFinite(value) && value > 0 && value <= limit;
  const limited = () => narrowTouch.matches || connection?.saveData || /^(slow-2g|2g)$/.test(connection?.effectiveType || '')
    || positiveAtMost(navigator.deviceMemory,4) || positiveAtMost(navigator.hardwareConcurrency,2);
  let visible = false, requested = false, chosenDiagram = true, manualQuality = false;
  let wake = 0;
  const locked = () => media.matches || contrast.matches;
  function updateView() {
    const live = host.dataset.cp3dReady === 'true' && !chosenDiagram && !locked();
    const unavailable = !('WebGL2RenderingContext' in window) || ['unavailable','context-lost'].includes(host.dataset.cp3dFallback) || host.dataset.cp3dLoad === 'failed';
    control.disabled = locked() || unavailable;
    control.textContent = live || requested && !chosenDiagram && !locked() && !unavailable ? '2D' : (control.disabled ? '2D' : '3D');
    control.setAttribute('aria-label',control.disabled ? '2D: Static reference diagram' : control.textContent === '2D' ? '2D: Switch to the static reference diagram' : '3D: Show the receipt chamber');
    control.title = control.getAttribute('aria-label');
    $('cp3d-caption').textContent = live ? 'Fig. 01 / Receipt chamber' : 'Fig. 01 / Repaired worker';
  }
  function load(optional=false) {
    if (requested || !('WebGL2RenderingContext' in window) || locked() || chosenDiagram || document.hidden || (!visible && !optional) || (limited() && !manualQuality)) return;
    requested = true;
    if (wake) { window.clearTimeout(wake); wake = 0; }
    const script = document.createElement('script');
    script.src = 'assets/receipt3d.js'; script.async = true;
    script.onload = () => { host.dataset.cp3dLoad = 'fetched'; updateView(); };
    script.onerror = () => { host.dataset.cp3dLoad = 'failed'; updateView(); };
    document.head.appendChild(script);
    updateView();
  }
  function offer() {
    if (visible && !document.hidden && !requested && !wake && !locked() && !chosenDiagram && (!limited() || manualQuality)) {
      // First paint stays the approved poster; no WebGL is needed for Replay.
      wake = window.setTimeout(() => { wake=0; load(); }, 120);
    }
    updateView();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {visible=Boolean(entries[0]?.isIntersecting); if(visible)offer();}).observe(host);
  } else { visible = true; offer(); }
  control.addEventListener('click',() => {
    if (control.disabled) return;
    if (control.textContent === '2D') { chosenDiagram=true; host.dataset.cp3dStatic='true'; }
    else { chosenDiagram=false; manualQuality=true; delete host.dataset.cp3dStatic; load(true); }
    updateView();
  });
  if (window.MutationObserver) new MutationObserver(updateView).observe(host,
    { attributes:true, attributeFilter:['data-cp3d-ready','data-cp3d-fallback'] });
  [media,contrast,narrowTouch].forEach(pref => {if (pref.addEventListener) pref.addEventListener('change',() => {
    if (locked() || chosenDiagram) host.dataset.cp3dStatic='true';else delete host.dataset.cp3dStatic;
    offer();
  });});
  document.addEventListener('visibilitychange',offer);
  $('cp3d-next').addEventListener('click',()=>{$('advance').click();});
  $('cp3d-play').addEventListener('click',()=>{$('play').click();});
  const updatePlay = () => {
    const p=$('play').getAttribute('aria-pressed') === 'true', b=$('cp3d-play');
    b.textContent=p?'Pause':'Play';
    b.setAttribute('aria-pressed',String(p));
    b.setAttribute('aria-label',p?'Pause illustration sequence':'Play illustration sequence');
  };
  new MutationObserver(updatePlay).observe($('play'),{attributes:true,attributeFilter:['aria-pressed']});
  function updateState(detail) {
    const {stage,row} = detail;
    $('cp3d-phase').textContent = String(stage+1).padStart(2,'0')+' / '+row[0];
    $('cp3d-broken').textContent = row[4].length ? row[4].join('+') : '—';
    $('cp3d-fixed').textContent = row[5].length ? row[5].join('+') : '—';
    const next=$('cp3d-next');
    next.textContent = stage===5 ? 'Restart ↺' : 'Step →';
    next.title = row[3];next.setAttribute('aria-label',next.textContent+': '+row[3]+' (illustration)');
    const focus=document.activeElement;
    if(focus?.closest('.chamber-buttons')) $('cp3d-announcement').textContent=row[1]+' '+row[2];
  }
  document.addEventListener('cp:stage',e => updateState(e.detail));
  updateState(window.CP3DStory.getSnapshot());updatePlay();updateView();
})();
