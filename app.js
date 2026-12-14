(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const layer = $('#windowLayer');
  const apps = {
    music: {name:'Jisoo Music App', subtitle:'JISOO OS 2.0 · MUSIC ENVIRONMENT', icon:'♫', cls:'music-icon', w:1040, h:690},
    movie: {name:'Movie Theater', subtitle:'PERSONAL CINEMA · MEDIA PLAYER', icon:'▻', cls:'movie-icon', w:900, h:650},
    tasks: {name:'Task Control', subtitle:'PROCESS MANAGER · MULTITASKING', icon:'▤', cls:'task-icon', w:760, h:530},
    monitor: {name:'System Monitor', subtitle:'RUNTIME TELEMETRY', icon:'⌁', cls:'monitor-icon', w:650, h:470},
    settings: {name:'Preferences', subtitle:'DESKTOP CONFIGURATION', icon:'◈', cls:'settings-icon', w:600, h:490},
    about: {name:'About Chelen OS', subtitle:'SYSTEM INFORMATION', icon:'✳', cls:'about-icon', w:540, h:400}
  };
  const windows = new Map();
  let z = 20, active = '', toastTimer;
  const state = {theme:localStorage.getItem('chelen-theme') || 'dark', compact:localStorage.getItem('chelen-compact') === 'true'};

  function notify(message) {
    const el=$('#toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>el.classList.remove('show'),2300);
  }
  function appBody(id) {
    if(id==='music') {
      const frame=document.createElement('iframe'); frame.className='music-frame'; frame.title='Jisoo Music App'; frame.src='./chelen-os-public/music/'; frame.allow='autoplay; fullscreen; picture-in-picture'; frame.referrerPolicy='strict-origin-when-cross-origin';
      frame.addEventListener('load',()=>{ const w=windows.get('music'); if(w) w.status.textContent='RUNNING'; });
      return frame;
    }
    if(id==='movie') {
      const body=document.createElement('div'); body.className='movie-content';
      body.innerHTML=`<div class="movie-feature"><div class="movie-stage" id="movieStage"><div class="movie-empty"><div class="reel">✦</div><h3>Chelen Cinema</h3><p>Choose an official BLACKPINK video below, or open your own video file. YouTube plays in its official embedded player.</p><label class="action-btn primary">OPEN VIDEO FILE<input id="movieFile" type="file" accept="video/*" hidden></label></div><video controls playsinline hidden></video><iframe class="youtube-player" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen hidden></iframe></div><div class="movie-info"><span>NOW PLAYING</span><strong id="movieName">Choose a video</strong><span id="movieState">READY</span></div></div><div class="video-library"><div class="library-head"><div><span class="section-kicker">OFFICIAL YOUTUBE PICKS</span><h3>BLACKPINK Cinema</h3></div><a href="https://www.youtube.com/@BLACKPINK" target="_blank" rel="noopener">OPEN CHANNEL ↗</a></div><div class="video-cards"><button class="video-card" data-video="IHNzOHi8sJs" data-title="DDU-DU DDU-DU · M/V"><img src="https://img.youtube.com/vi/IHNzOHi8sJs/hqdefault.jpg" alt="BLACKPINK DDU-DU DDU-DU thumbnail"><b>DDU-DU DDU-DU</b><small>Official M/V</small></button><button class="video-card" data-video="2S24-y0Ij3Y" data-title="Kill This Love · M/V"><img src="https://img.youtube.com/vi/2S24-y0Ij3Y/hqdefault.jpg" alt="BLACKPINK Kill This Love thumbnail"><b>Kill This Love</b><small>Official M/V</small></button><button class="video-card" data-video="gQlMMD8auMs" data-title="Pink Venom · M/V"><img src="https://img.youtube.com/vi/gQlMMD8auMs/hqdefault.jpg" alt="BLACKPINK Pink Venom thumbnail"><b>Pink Venom</b><small>Official M/V</small></button></div></div><div class="movie-toolbar"><input class="movie-url" id="movieUrl" placeholder="Paste a direct .mp4 / .webm video URL"><button class="action-btn" id="loadUrl">LOAD URL</button><button class="action-btn" id="fullscreenVideo">⛶ FULLSCREEN</button></div>`;
      const video=$('video',body), yt=$('.youtube-player',body), empty=$('.movie-empty',body), file=$('#movieFile',body), name=$('#movieName',body), status=$('#movieState',body);
      let objectUrl='';
      function showLocal(src,title,kind){yt.hidden=true;yt.src='';video.src=src;video.hidden=false;empty.hidden=true;name.textContent=title;status.textContent=kind;video.play().catch(()=>notify('Press Play to start the selected video.'));}
      file.addEventListener('change',()=>{const f=file.files?.[0];if(!f)return;if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(f);showLocal(objectUrl,f.name,'LOCAL FILE');});
      $$('.video-card',body).forEach(card=>card.addEventListener('click',()=>{video.pause();video.removeAttribute('src');video.load();if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl='';}const id=card.dataset.video;yt.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;yt.hidden=false;empty.hidden=true;name.textContent=card.dataset.title;status.textContent='YOUTUBE';}));
      $('#loadUrl',body).addEventListener('click',()=>{const url=$('#movieUrl',body).value.trim();if(!/^https?:\/\//i.test(url)){notify('Enter a direct http(s) video URL.');return;}if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl='';}yt.hidden=true;yt.src='';showLocal(url,url.split('/').pop().split('?')[0]||'Remote video','REMOTE SOURCE');});
      $('#fullscreenVideo',body).addEventListener('click',()=>{const target=!yt.hidden?yt:video;if(target.hidden){notify('Choose a video first.');return;}if(target.requestFullscreen)target.requestFullscreen();else notify('Fullscreen is not supported by this browser.');});
      video.addEventListener('playing',()=>status.textContent='PLAYING'); video.addEventListener('pause',()=>status.textContent=video.ended?'ENDED':'PAUSED'); video.addEventListener('error',()=>{status.textContent='LOAD ERROR';notify('This URL may not be a direct video file or may block playback.');});
      body._cleanup=()=>{video.pause();video.removeAttribute('src');video.load();yt.src='';if(objectUrl)URL.revokeObjectURL(objectUrl);};
      return body;
    }
    if(id==='tasks') {
      const body=document.createElement('div');body.className='window-body task-body';
      body.innerHTML=`<div class="section-kicker">CHELEN OS / PROCESS TABLE</div><h2 class="panel-title">Task Control</h2><p class="panel-desc">Applications stay resident when their windows are hidden. Use End task to terminate an app and release its browser resources.</p><div class="process-list" id="processList"></div><p class="task-note">The Jisoo Music App iframe remains mounted while minimized or hidden, so its audio session can continue. Ending the Jisoo Music App task removes the iframe and stops its playback.</p>`;
      return body;
    }
    if(id==='monitor') {
      const body=document.createElement('div');body.className='window-body monitor-body';
      body.innerHTML=`<div class="section-kicker">LIVE BROWSER TELEMETRY</div><h2 class="panel-title">System Monitor</h2><p class="panel-desc">Values are reported by the browser where available. Unavailable hardware metrics are not fabricated.</p><div class="metric-grid"><div class="metric-card"><span>ACTIVE APPLICATIONS</span><strong id="mApps">0</strong><small>Resident app processes</small></div><div class="metric-card"><span>UPTIME</span><strong id="mUptime">00:00</strong><small>Since this desktop session started</small></div><div class="metric-card"><span>JS HEAP</span><strong id="mHeap">N/A</strong><small id="mHeapNote">Browser does not expose this metric</small><div class="metric-bar"><i id="heapBar"></i></div></div><div class="metric-card"><span>DEVICE MEMORY</span><strong id="mDevice">N/A</strong><small>Browser-reported estimate, if supported</small></div></div><p class="task-note">CPU utilization, physical RAM usage, GPU load and disk capacity are not available to ordinary browser pages. This is a browser desktop, not a native kernel.</p>`;
      return body;
    }
    if(id==='settings') {
      const body=document.createElement('div');body.className='window-body settings-body';
      body.innerHTML=`<div class="section-kicker">PERSONAL ENVIRONMENT</div><h2 class="panel-title">Preferences</h2><p class="panel-desc">Configure the Chelen OS desktop workspace.</p><div class="setting-row"><div><b>Reduced motion</b><p>Minimize desktop transitions.</p></div><button class="toggle" id="motionToggle" aria-label="Toggle reduced motion"></button></div><div class="setting-row"><div><b>Desktop glow</b><p>Show ambient background lighting.</p></div><button class="toggle on" id="glowToggle" aria-label="Toggle desktop glow"></button></div><div class="setting-row"><div><b>Open app library</b><p>Show the app launcher.</p></div><button class="action-btn" id="settingsLauncher">OPEN LIBRARY</button></div><div class="setting-row"><div><b>Fullscreen desktop</b><p>Use the full browser viewport.</p></div><button class="action-btn" id="fullscreenDesktop">ENTER FULLSCREEN</button></div><p class="task-note">Jisoo Music App has its own audio, library and settings controls. These preferences only affect the NOVA shell.</p>`;
      const motion=$('#motionToggle',body);motion.classList.toggle('on',state.compact);motion.addEventListener('click',()=>{state.compact=!state.compact;localStorage.setItem('chelen-compact',String(state.compact));motion.classList.toggle('on',state.compact);document.body.classList.toggle('reduced-motion',state.compact);});
      $('#glowToggle',body).addEventListener('click',e=>{const on=e.currentTarget.classList.toggle('on');$('.ambient-a').style.display=on?'block':'none';$('.ambient-b').style.display=on?'block':'none';});
      $('#settingsLauncher',body).addEventListener('click',()=>toggleLauncher(true));
      $('#fullscreenDesktop',body).addEventListener('click',()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();});
      return body;
    }
    const body=document.createElement('div');body.className='window-body about-body';
    body.innerHTML=`<div class="section-kicker">CHELEN OS / BUILD 2.1.0</div><h2 class="panel-title">A workspace, not a wallpaper.</h2><p class="panel-desc">Chelen OS is a browser-based desktop environment with a persistent application layer, independent windows and a separate movie player.</p><div class="metric-grid"><div class="metric-card"><span>WINDOW ENGINE</span><strong>ACTIVE</strong><small>Drag · snap · resize · minimize</small></div><div class="metric-card"><span>MULTITASKING</span><strong>LIVE</strong><small>Independent app surfaces</small></div><div class="metric-card"><span>MUSIC HOST</span><strong>JISOO 2.0</strong><small>Existing project embedded</small></div><div class="metric-card"><span>MEDIA PLAYER</span><strong>HTML5</strong><small>Local and direct video sources</small></div></div><p class="task-note">The browser sandbox limits hardware-level system control. The OS Lab inside Jisoo Music App remains available for deterministic CPU scheduling, memory allocation and deadlock simulations.</p>`;
    return body;
  }
  function createWindow(id) {
    const meta=apps[id]; const el=document.createElement('section');el.className='os-window';el.dataset.app=id;
    const head=document.createElement('div');head.className='window-head';
    head.innerHTML=`<span class="window-symbol ${meta.cls}">${meta.icon}</span><span class="window-title">${meta.name}</span><span class="window-subtitle">${meta.subtitle}</span><div class="window-controls"><button class="snap" data-action="left" title="Snap left">◧</button><button class="snap" data-action="right" title="Snap right">◨</button><button class="minimize" data-action="minimize" title="Hide window">−</button><button class="maximize" data-action="maximize" title="Maximize">□</button><button class="close" data-action="hide" title="Hide window">×</button></div>`;
    const body=document.createElement('div');body.className='window-body';const appView=appBody(id);body.append(appView);if(appView._cleanup)body._cleanup=appView._cleanup;el.append(head,body);layer.append(el);
    const w={id,el,head,body,status:{textContent:'RUNNING'},visible:true,max:false,created:Date.now()};windows.set(id,w);
    el.style.width=`min(${meta.w}px, calc(100% - 40px))`;el.style.height=`min(${meta.h}px, calc(100% - 40px))`;
    el.style.left=`${Math.max(10,(window.innerWidth-meta.w)/2+(windows.size-1)*22)}px`;el.style.top=`${Math.max(10,(window.innerHeight-120-meta.h)/2+(windows.size-1)*18)}px`;
    head.addEventListener('mousedown',e=>{if(e.target.closest('button'))return;startDrag(e,w);});
    el.addEventListener('pointerdown',()=>focusWindow(id));
    $$('.window-controls button',head).forEach(btn=>btn.addEventListener('click',e=>{e.stopPropagation();const action=btn.dataset.action;if(action==='hide'||action==='minimize')hideWindow(id);if(action==='maximize')toggleMax(id);if(action==='left'||action==='right')snapWindow(id,action);}));
    focusWindow(id);updateChrome();return w;
  }
  function focusWindow(id) {const w=windows.get(id);if(!w)return;active=id;w.el.style.zIndex=++z;$('#activeLabel').textContent=apps[id].name.toUpperCase();updateChrome();}
  function openApp(id) {if(!apps[id])return;let w=windows.get(id);if(!w)w=createWindow(id);w.visible=true;w.el.classList.remove('hidden');focusWindow(id);toggleLauncher(false);notify(`${apps[id].name} ready`);if(id==='tasks')renderTasks();if(id==='monitor')updateMonitor();}
  function hideWindow(id) {const w=windows.get(id);if(!w)return;w.visible=false;w.el.classList.add('hidden');if(active===id){active=[...windows.values()].filter(x=>x.visible).sort((a,b)=>Number(b.el.style.zIndex)-Number(a.el.style.zIndex))[0]?.id||'';$('#activeLabel').textContent=active?apps[active].name.toUpperCase():'DESKTOP ENVIRONMENT';}updateChrome();}
  function endTask(id) {const w=windows.get(id);if(!w)return;if(id==='movie')w.body._cleanup?.();w.el.remove();windows.delete(id);if(active===id){active='';$('#activeLabel').textContent='DESKTOP ENVIRONMENT';}updateChrome();notify(`${apps[id].name} process ended`);renderTasks();}
  function toggleMax(id) {const w=windows.get(id);if(!w)return;w.max=!w.max;w.el.classList.remove('snapped-left','snapped-right');w.el.classList.toggle('maximized',w.max);focusWindow(id);}
  function snapWindow(id,side){const w=windows.get(id);if(!w)return;w.max=false;w.el.classList.remove('maximized','snapped-left','snapped-right');w.el.classList.add(side==='left'?'snapped-left':'snapped-right');focusWindow(id);}
  function startDrag(e,w) {if(e.button!==0||w.max||w.el.classList.contains('snapped-left')||w.el.classList.contains('snapped-right'))return;focusWindow(w.id);const rect=w.el.getBoundingClientRect(),dx=e.clientX-rect.left,dy=e.clientY-rect.top;const move=ev=>{w.el.style.left=`${Math.max(0,Math.min(innerWidth-100,ev.clientX-dx))}px`;w.el.style.top=`${Math.max(0,Math.min(innerHeight-90,ev.clientY-dy))}px`;};const up=()=>{window.removeEventListener('mousemove',move);window.removeEventListener('mouseup',up);};window.addEventListener('mousemove',move);window.addEventListener('mouseup',up);e.preventDefault();}
  function updateChrome(){const count=windows.size;$('#processCount').textContent=`${count} PROCESS${count===1?'':'ES'}`;$$('.dock [data-open]').forEach(b=>b.classList.toggle('active',windows.has(b.dataset.open)&&windows.get(b.dataset.open).visible));}
  function renderTasks(){const w=windows.get('tasks');if(!w)return;const list=$('#processList',w.body);if(!list)return;list.innerHTML='';if(!windows.size){list.innerHTML='<div class="process-row">No active processes</div>';return;}for(const [id,p] of windows){const row=document.createElement('div');row.className='process-row';const state=p.visible?'FOREGROUND':'BACKGROUND';row.innerHTML=`<div class="process-name"><i class="process-dot"></i>${apps[id].name}</div><span class="process-state">${state}</span><span class="process-type">${id==='music'?'IFRAME APP':id==='movie'?'MEDIA APP':'SYSTEM APP'}</span><button class="kill-btn" data-kill="${id}">END TASK</button>`;list.append(row);}$$('[data-kill]',list).forEach(b=>b.addEventListener('click',()=>endTask(b.dataset.kill)));}
  function updateMonitor(){const w=windows.get('monitor');if(!w)return;$('#mApps',w.body).textContent=windows.size;const elapsed=Math.floor((Date.now()-started)/1000);$('#mUptime',w.body).textContent=`${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(elapsed%60).padStart(2,'0')}`;const mem=performance.memory;if(mem){const used=mem.usedJSHeapSize/1048576,total=mem.jsHeapSizeLimit/1048576;$('#mHeap',w.body).textContent=`${used.toFixed(0)} MB`;$('#mHeapNote',w.body).textContent=`of ${(total).toFixed(0)} MB JS heap limit`;$('#heapBar',w.body).style.width=`${Math.min(100,used/total*100)}%`;}else{$('#mHeap',w.body).textContent='N/A';$('#mHeapNote',w.body).textContent='Not exposed by this browser';}$('#mDevice',w.body).textContent=navigator.deviceMemory?`${navigator.deviceMemory} GB*`:'N/A';}
  function toggleLauncher(force){const el=$('#launcher');const open=force===undefined?!el.classList.contains('open'):force;el.classList.toggle('open',open);el.setAttribute('aria-hidden',String(!open));if(open)$('#appSearch').focus();else{$('#appSearch').value='';filterApps('');}}
  function filterApps(q){$$('.app-card').forEach(card=>card.hidden=!card.textContent.toLowerCase().includes(q.toLowerCase()));}
  const started=Date.now();
  document.addEventListener('click',e=>{const target=e.target.closest('[data-open]');if(target)openApp(target.dataset.open);});
  $('#openLauncher').addEventListener('click',()=>toggleLauncher(true));$('#brandButton').addEventListener('click',()=>toggleLauncher());$('#dockHome').addEventListener('click',()=>toggleLauncher());$('#closeLauncher').addEventListener('click',()=>toggleLauncher(false));$('#taskButton').addEventListener('click',()=>openApp('tasks'));$('#settingsButton').addEventListener('click',()=>openApp('settings'));
  $('#appSearch').addEventListener('input',e=>filterApps(e.target.value));
  document.addEventListener('keydown',e=>{if(e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();toggleLauncher();}if(e.key==='Escape')toggleLauncher(false);if(e.altKey&&e.key==='1')openApp('music');if(e.altKey&&e.key==='2')openApp('movie');if(e.altKey&&e.key.toLowerCase()==='t')openApp('tasks');});
  $('#clock').textContent='';function tick(){const d=new Date();$('#clock').textContent=d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+'  ·  '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});if(windows.has('monitor'))updateMonitor();if(windows.has('tasks')&&windows.get('tasks').visible)renderTasks();}tick();setInterval(tick,1000);
  if(state.compact)document.body.classList.add('reduced-motion');
  window.addEventListener('resize',()=>{for(const w of windows.values()){if(w.el.classList.contains('maximized')||w.el.classList.contains('snapped-left')||w.el.classList.contains('snapped-right'))continue;const r=w.el.getBoundingClientRect();if(r.right>innerWidth)w.el.style.left=`${Math.max(0,innerWidth-r.width-10)}px`;if(r.bottom>innerHeight)w.el.style.top=`${Math.max(0,innerHeight-r.height-80)}px`;}});
  // Start with an app library hint, not a forced app launch; the user chooses which process to start.
  setTimeout(()=>notify('Welcome to Chelen OS. Open Jisoo Music App and Movie Theater side by side.'),700);
})();
