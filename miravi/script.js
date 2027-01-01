/* MIRAVI's interactive studio: a six-faced CSS 3D engine, service switchboard and real films. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const nav=$('nav'),toggle=document.querySelector('.nav-toggle');
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));toggle.setAttribute('aria-label',open?'Open menu':'Close menu');nav.classList.toggle('open',!open)});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open menu')}));
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-service]');
    if(a){const select=$('interest');if([...select.options].some(option=>option.value===a.dataset.service))select.value=a.dataset.service}
  });
  $('inquiry').addEventListener('submit',event=>{
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    const subject='MIRAVI enquiry — '+data.get('interest');
    const body=['Hello Justina,','','I would like to discuss a project with MIRAVI.','','Name: '+data.get('person'),'Business: '+(data.get('business')||'Not specified'),'Email: '+data.get('email'),'Service: '+data.get('interest'),'','Project details:',data.get('brief')].join('\n');
    $('form-status').textContent='Your email draft is ready to review and send.';
    location.href='mailto:jolatinsu@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  });
  $('year').textContent=String(new Date().getFullYear());

  const source=$('service-fallback'),switchboard=$('service-switchboard');
  const services=[...source.querySelectorAll('details')].map((detail)=>({
    title:detail.querySelector('summary h3').textContent,
    role:detail.querySelector('summary span').textContent,
    body:detail.querySelector('.detail-body').cloneNode(true)
  }));
  const switches=document.createElement('div');switches.className='service-switches';switches.setAttribute('role','tablist');switches.setAttribute('aria-label','MIRAVI services');switches.setAttribute('aria-orientation','vertical');
  const display=document.createElement('div');display.className='service-display';display.id='service-display';display.setAttribute('role','tabpanel');display.tabIndex=0;
  let activeService=0;
  const serviceButtons=services.map((service,i)=>{
    const b=document.createElement('button');b.type='button';b.className='service-switch';b.id='service-tab-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','service-display');
    const label=document.createElement('span');label.textContent=service.title;const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');b.append(label,dot);
    b.addEventListener('click',()=>showService(i));switches.append(b);return b;
  });
  function showService(i,focus=false){
    if(i<0||i>=services.length)return;
    const service=services[i];
    activeService=i;
    serviceButtons.forEach((b,j)=>{b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1});
    display.setAttribute('aria-labelledby',serviceButtons[i].id);display.replaceChildren();
    const role=document.createElement('p');role.className='service-role';role.textContent=service.role;
    const title=document.createElement('h3');title.textContent=service.title;
    const link=document.createElement('a');link.className='button button-lime';link.href='#contact';link.dataset.service=service.title;link.textContent='Discuss this service';
    display.append(role,title,service.body.cloneNode(true),link);
    display.classList.remove('swap');void display.offsetWidth;display.classList.add('swap');
    if(focus)serviceButtons[i].focus({preventScroll:true});
  }
  switches.addEventListener('keydown',e=>{
    let next;
    if(e.key==='ArrowDown'||e.key==='ArrowRight')next=(activeService+1)%services.length;
    else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=(activeService+services.length-1)%services.length;
    else if(e.key==='Home')next=0;
    else if(e.key==='End')next=services.length-1;
    else return;
    e.preventDefault();showService(next,true);
  });
  switchboard.append(switches,display);showService(0);switchboard.hidden=false;source.hidden=true;
  document.addEventListener('click',e=>{const link=e.target.closest('[data-service-jump]');if(link)showService(Number(link.dataset.serviceJump))});

  const engine=document.querySelector('.engine'),scene=$('engine-scene'),cube=$('engine-cube'),floating=$('engine-float');
  const faces=[...document.querySelectorAll('[data-face]')],buttons=[...document.querySelectorAll('[data-engine]')];
  const departments=[
    {description:'Campaign strategy, media buying and human-led marketing management.',label:'Explore strategy & media',href:'#services',jump:0},
    {description:'We come to your location and shoot original product, store and social media content.',label:'Explore camera-led shoots',href:'#production'},
    {description:'AI product ads, brand films and cinematic motion design with human creative direction.',label:'Explore AI creative',href:'#work'},
    {description:'Websites, maintenance, digital operations, analytics and workflow integration.',label:'Explore digital operations',href:'#services',jump:6}
  ];
  let selected=0,turn=-28,drag=null,dragged=false,ignoreClick=0;
  function choose(i,animate=true){
    i=(i+4)%4;
    let delta=i-selected;if(delta>2)delta-=4;if(delta< -2)delta+=4;
    if(delta!==0)turn-=delta*90;
    selected=i;
    cube.style.setProperty('--turn',turn+'deg');
    faces.forEach((face,j)=>{if(j===i)face.setAttribute('aria-current','true');else face.removeAttribute('aria-current')});
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
    const department=departments[i];
    engine.style.setProperty('--glow','190,199,186');
    $('engine-description').textContent=department.description;
    const link=$('engine-link');link.replaceChildren(document.createTextNode(department.label));link.href=department.href;
    if(department.jump!==undefined)link.dataset.serviceJump=department.jump;else delete link.dataset.serviceJump;
    const detail=document.querySelector('.engine-detail');detail.classList.remove('swap');if(animate){void detail.offsetWidth;detail.classList.add('swap')}
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
  faces.forEach((b,i)=>b.addEventListener('click',()=>{if(Date.now()>ignoreClick)choose(i)}));
  scene.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(selected+(e.key==='ArrowRight'?1:-1))}else if(e.key==='Home'||e.key==='End'){e.preventDefault();choose(e.key==='Home'?0:3)}});
  function resetPointer(){
    floating.style.setProperty('--pointer-x','0deg');floating.style.setProperty('--pointer-y','0deg');floating.style.setProperty('--drag-x','0px');
  }
  scene.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false});
  scene.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!dragged&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.25){
        dragged=true;try{scene.setPointerCapture(e.pointerId)}catch{}
      }
      if(dragged&&!reduce.matches){floating.style.setProperty('--pointer-y',Math.max(-11,Math.min(11,dx*.055))+'deg');floating.style.setProperty('--pointer-x','0deg');floating.style.setProperty('--drag-x',Math.max(-22,Math.min(22,dx*.075))+'px')}
    }
  },{passive:true});
  function endDrag(e,cancel=false){
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,was=dragged;drag=null;dragged=false;resetPointer();
    if(was){ignoreClick=Date.now()+320;if(!cancel&&Math.abs(dx)>31)choose(selected+(dx<0?1:-1));}
    if(scene.hasPointerCapture?.(e.pointerId))scene.releasePointerCapture(e.pointerId);
  }
  scene.addEventListener('pointerup',e=>endDrag(e));scene.addEventListener('pointercancel',e=>endDrag(e,true));addEventListener('pointerup',e=>endDrag(e));
  scene.addEventListener('pointerleave',()=>{if(!drag)resetPointer()});
  scene.addEventListener('dragstart',e=>e.preventDefault());
  choose(0,false);
  document.documentElement.classList.add('motion-ready');
  
  // The actual films play only on explicit visitor selection.
  const work=[...document.querySelectorAll('.work-image[data-film]')];
  const modal=$('agency-film-dialog'),player=modal.querySelector('video'),title=$('agency-film-title'),status=modal.querySelector('[role=status]'),sound=modal.querySelector('.film-sound');
  let opener;
  function soundUI(){const on=!player.muted&&player.volume!==0;sound.setAttribute('aria-pressed',String(on));sound.textContent=on?'Sound on':'Sound off — turn on'}
  work.forEach(node=>node.addEventListener('click',e=>{
    if(typeof modal.showModal!=='function')return;
    e.preventDefault();opener=node;title.textContent=node.dataset.title;status.textContent='';
    player.src=node.href;player.defaultMuted=false;player.muted=false;try{player.volume=1}catch{}
    modal.showModal();soundUI();player.play().catch(()=>{if(modal.open)status.textContent='Press play to watch with sound.'});
  }));
  sound.addEventListener('click',()=>{const off=player.muted||player.volume===0;player.muted=!off;if(off){try{player.volume=1}catch{}if(player.paused)player.play().catch(()=>{})}soundUI()});
  player.addEventListener('volumechange',soundUI);
  player.addEventListener('playing',()=>{status.textContent='';soundUI()});
  player.addEventListener('error',()=>{if(!modal.open)return;status.textContent='The film could not load. ';const a=document.createElement('a');a.href=player.src;a.textContent='Open video directly';a.style.textDecoration='underline';a.target='_blank';a.rel='noopener';status.append(a)});
  modal.querySelector('.agency-film-close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
  modal.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();opener?.focus({preventScroll:true})});
  reduce.addEventListener?.('change',()=>{if(reduce.matches)resetPointer()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.open)player.pause()});
  addEventListener('resize',resetPointer,{passive:true});
})();
