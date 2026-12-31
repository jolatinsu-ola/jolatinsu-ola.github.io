/* Lightweight motion director. No external runtime, WebGL or autoplay audio. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const saveData = navigator.connection?.saveData === true;
  const nodes = [...document.querySelectorAll('.section-head,.gallery-heading,.project,.about > div,.service,.contact-copy,.brief-form,.services-intro,.service-list details,.production-visual,.production-content,.section-top,.work-card,.engagement-grid article,.about-grid > div,.contact-grid > div,.contact-grid > .form')];
  let observer;
  if (!reduced.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('motion-pending');
          observer.unobserve(entry.target);
        }
      });
    }, {rootMargin:'0px 0px -3% 0px',threshold:.025});
    nodes.forEach((node) => {
      node.classList.add('motion-reveal');
      const rect = node.getBoundingClientRect();
      // Visible content must never disappear when arriving via an anchor or back navigation.
      if (rect.top > window.innerHeight + 20) {
        const siblings = Array.from(node.parentElement.children);
        node.style.setProperty('--reveal-delay', Math.min(siblings.indexOf(node)%3,2)*75+'ms');
        node.classList.add('motion-pending');
        observer.observe(node);
      }
    });
  }
  root.classList.add('motion-ready');
  const progress = document.createElement('div');
  progress.className = 'motion-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.prepend(progress);
  let progressFrame = 0;
  function paintProgress() {
    progressFrame = 0;
    const max = root.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX('+(max>0 ? Math.max(0,Math.min(1,window.scrollY/max)) : 0)+')';
  }
  function queueProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(paintProgress);
  }
  addEventListener('scroll',queueProgress,{passive:true});
  addEventListener('resize',queueProgress,{passive:true});
  paintProgress();
  let activePreview = null, previewTimer = 0;
  function stopPreview() {
    clearTimeout(previewTimer);
    previewTimer = 0;
    if (!activePreview) return;
    const video = activePreview.video;
    activePreview = null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }
  function queuePreview(node, url) {
    if (!url || reduced.matches || !fine.matches || saveData) return;
    stopPreview();
    previewTimer = setTimeout(() => {
      if (!node.matches(':hover') || document.hidden || document.querySelector('dialog[open]')) return;
      const video = document.createElement('video');
      video.className = 'motion-preview';
      video.setAttribute('aria-hidden','true');
      video.tabIndex = -1;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.loop = true;
      video.preload = 'none';
      const image = node.querySelector('img');
      if (image) video.style.objectPosition = getComputedStyle(image).objectPosition;
      activePreview = {video,node};
      video.addEventListener('playing', () => {
        if (activePreview?.video === video) video.classList.add('is-playing');
      });
      video.addEventListener('error', () => {if (activePreview?.video === video) stopPreview();});
      video.src = url;
      node.appendChild(video);
      video.play().catch(() => {if (activePreview?.video === video) stopPreview();});
    },220);
  }
  const surfaces = document.querySelectorAll('.hero-shot,.project-frame,.hero-picture,.work-image');
  surfaces.forEach(node => {
    node.classList.add('motion-surface');
    let raf=0, rect=null, x=0, y=0;
    const reset = () => {
      cancelAnimationFrame(raf);raf=0;rect=null;
      node.classList.remove('motion-active');
      ['--rx','--ry','--lift','--mx','--my','--shine-x','--shine-y'].forEach(p=>node.style.removeProperty(p));
    };
    node.addEventListener('pointerenter',e=>{
      if(!fine.matches || reduced.matches || e.pointerType==='touch')return;
      rect=node.getBoundingClientRect();
      node.classList.add('motion-active');
      node.style.setProperty('--lift','-3px');
      queuePreview(node,node.dataset.previewFilm||node.dataset.heroFilm);
    });
    node.addEventListener('pointermove',e=>{
      if(!rect || reduced.matches || !fine.matches)return;
      x=e.clientX;y=e.clientY;
      if(raf)return;
      raf=requestAnimationFrame(()=>{
        raf=0;
        if(!rect)return;
        const nx=Math.max(-1,Math.min(1,((x-rect.left)/rect.width-.5)*2));
        const ny=Math.max(-1,Math.min(1,((y-rect.top)/rect.height-.5)*2));
        const amplitude=node.classList.contains('hero-picture')?5:7;
        node.style.setProperty('--rx',(-ny*amplitude).toFixed(2)+'deg');
        node.style.setProperty('--ry',(nx*amplitude).toFixed(2)+'deg');
        node.style.setProperty('--mx',(-nx*3).toFixed(2)+'px');
        node.style.setProperty('--my',(-ny*3).toFixed(2)+'px');
        node.style.setProperty('--shine-x',((nx+1)*50).toFixed(1)+'%');
        node.style.setProperty('--shine-y',((ny+1)*50).toFixed(1)+'%');
      });
    },{passive:true});
    node.addEventListener('pointerleave',()=>{reset();stopPreview();});
    node.addEventListener('pointercancel',()=>{reset();stopPreview();});
    node.addEventListener('click',()=>{reset();stopPreview();},true);
    reduced.addEventListener?.('change',()=>{if(reduced.matches)reset();});
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview();});
  addEventListener('pagehide',stopPreview);
  addEventListener('scroll',()=>{if(activePreview || previewTimer)stopPreview();},{passive:true});
  reduced.addEventListener?.('change',()=>{
    if(reduced.matches){stopPreview();observer?.disconnect();nodes.forEach(node=>node.classList.remove('motion-pending'));}
  });

  // MIRAVI's AI film gallery opens an accessible full-size player with sound.
  const filmModal = document.querySelector('#agency-film-dialog');
  if(filmModal){
    const player=filmModal.querySelector('video');
    const title=filmModal.querySelector('h2');
    const status=filmModal.querySelector('[role=status]');
    let opener;
    document.querySelectorAll('.work-image[data-preview-film]').forEach(node=>{
      node.addEventListener('click',event=>{
        if(typeof filmModal.showModal!=='function')return;
        event.preventDefault();
        stopPreview();
        opener=node;
        title.textContent=node.dataset.title;
        status.textContent='';
        player.src=node.dataset.previewFilm;
        player.defaultMuted=false;
        player.muted=false;
        try{player.volume=1;}catch{}
        filmModal.showModal();
        player.play().catch(()=>{if(filmModal.open)status.textContent='Press play to watch with sound.';});
      });
    });
    filmModal.querySelector('.agency-film-close').addEventListener('click',()=>filmModal.close());
    filmModal.addEventListener('click',event=>{if(event.target===filmModal){const r=filmModal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)filmModal.close();}});
    filmModal.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();opener?.focus();});
    player.addEventListener('playing',()=>status.textContent='');
    player.addEventListener('error',()=>{if(filmModal.open)status.textContent='The film could not load. Please try again.';});
  }
})();
