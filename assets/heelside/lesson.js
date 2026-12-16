const byId = id => document.getElementById(id);
const player = document.querySelector('.player');
const canvas = byId('ride');
const movie = byId('film');
const features = document.querySelectorAll('.controls');
const schools = byId('schools');
const basic = byId('basic');
const modes = byId('lessonModes');
const hint = byId('lessonHint');
const frame = schools?.querySelector('iframe');
let foot = 1;
let basicReady;

function useFilm() {
  features.forEach(el => { el.hidden = true; });
  document.querySelectorAll('.watch-step').forEach(link => link.remove());
  canvas.hidden = true;
  movie.hidden = false;
  byId('usage').textContent = '视频为左脚在前示范。下方有动作分解。';
}

async function initBasic() {
  const { createScene } = await import('./scene.js');
  const { phases, angle } = await import('./rider.js');
  const scene = await createScene(canvas);
  // If the visitor has already started the film, don't interrupt playback.
  if (!movie.paused || movie.currentTime) return;
  movie.hidden = true;
  canvas.hidden = false;
  features.forEach(el => { el.hidden = false; });
  byId('usage').textContent = '点选阶段定格动作，角度仅作示意。';

  const playback = byId('playback');
  const slider = byId('scrub');
  const repeat = byId('repeatStep');
  const speed = player.querySelector('select');
  const steps = [...document.querySelectorAll('[data-step]')];
  const cues = [
    '先看好路线，放松脚尖侧的压力，让板底从前刃慢慢回平。',
    '小腿轻靠高背，让脚尖侧板边逐渐抬起，给板头时间进入弯线。',
    '膝盖朝向各自的脚尖，髋部移向脚跟侧，重心仍在两脚之间。',
    '看向出弯方向，沿弧线控速，逐渐减小后刃角度再换刃。'
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = t => Math.max(0, Math.min(t, 1));
  let progress = motion.matches ? .5 : 0;
  let playing = !motion.matches;
  let segment = -1;
  let current = -1;
  let frame = 0;
  let last = null;
  let visible = true;
  let dirty = true;
  let active = true;
  let view = 'follow';
  scene.setFoot(foot);
  let moved = false;

  function icon(button, name, title) {
    button.setAttribute('aria-label', title);
    button.title = title;
    button.querySelector('use').setAttribute('href', '#' + name);
  }
  function showAngle(degrees) {
    // Looking down the board from the nose reverses the cross-section for regular riders.
    byId('edge').ownerSVGElement.style.transform = foot === 1 ? 'scaleX(-1)' : '';
    const heel = degrees >= 0;
    const a = Math.abs(degrees) * Math.PI / 180;
    const x = heel ? 10 : 72;
    const sign = heel ? 1 : -1;
    byId('angle').textContent = Math.abs(degrees) + '°';
    byId('edgeLabel').textContent = !degrees ? '平板' : heel ? '后刃' : '前刃';
    byId('edge').setAttribute('transform', `rotate(${-degrees} ${x} 42)`);
    byId('contact').setAttribute('cx', x);
    byId('contact').style.visibility = degrees ? 'visible' : 'hidden';
    byId('angleArc').setAttribute('d', `M${x} 42h${sign*32}A32 32 0 0 ${heel ? 0 : 1} ${x+sign*32*Math.cos(a)} ${42-32*Math.sin(a)}Z`);
  }
  function update() {
    const phase = Math.min(3, phases.findLastIndex(p => progress >= p));
    if (current !== phase) {
      current = phase;
      steps.forEach((button,i) => button.setAttribute('aria-pressed', i === current));
      player.querySelector('.cue').textContent = cues[current];
    }
    showAngle(Math.round(angle(progress)));
    const sec = Math.floor(progress * 10);
    byId('current').textContent = '00:' + String(sec).padStart(2, '0');
    slider.value = Math.round(progress * 1000);
    slider.style.setProperty('--progress', progress * 100 + '%');
    slider.setAttribute('aria-valuetext', (progress * 10).toFixed(1) + ' 秒，' + steps[phase].textContent);
    player.querySelector('.fall').hidden = view !== 'above' || moved;
    player.querySelector('.fall svg').style.transform = foot === 1 ? '' : 'rotate(180deg)';
    player.querySelector('.gesture').hidden = moved || view === 'above';
  }

  function schedule() {
    if (active && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }
  function repaint() {
    dirty = true;
    schedule();
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || !active) return;
    if (playing && last !== null) {
      progress += Math.min(now-last, 500) / 10000 * Number(speed.value);
      const from = segment < 0 ? 0 : phases[segment];
      const to = segment < 0 ? 1 : phases[segment+1];
      if (progress >= to) progress = from + (progress - from) % (to - from);
    }
    last = now;
    if (playing || dirty) {
      scene.draw(progress);
      update();
      dirty = false;
    }
    if (playing) schedule();
  }
  function play(value) {
    playing = value;
    last = null;
    icon(playback, playing ? 'pause' : 'play', playing ? '暂停' : '播放');
    repaint();
  }
  function loop(index) {
    segment = index;
    repeat.setAttribute('aria-pressed', index !== -1);
  }
  function seek(t) {
    progress = clamp(t);
    loop(-1);
    play(false);
  }
  function choose(selector, button) {
    for (const option of document.querySelectorAll(selector)) {
      option.setAttribute('aria-pressed', option === button);
    }
  }
  function resetCamera() {
    moved = false;
    scene.setCamera(view);
    repaint();
  }
  document.querySelectorAll('[data-view]').forEach(button => {
    button.onclick = () => {
      choose('[data-view]', button);
      view = button.dataset.view;
      resetCamera();
    };
  });
  document.querySelectorAll('[data-foot]').forEach(button => {
    button.addEventListener('click', () => {
      scene.setFoot(foot);
      resetCamera();
    });
  });
  steps.forEach((button, i) => {
    button.onclick = () => seek([.085, .35, .56, .86][i]);
  });
  playback.onclick = () => play(!playing);
  repeat.onclick = () => {
    if (segment !== -1) loop(-1);
    else {
      loop(Math.max(0,current));
      progress = phases[segment];
      play(true);
    }
  };
  slider.oninput = () => seek(Number(slider.value) / 1000);
  byId('resetView').onclick = resetCamera;
  motion.addEventListener('change', () => { if (motion.matches) play(false); });

  const pointers = new Map();
  const gap = () => {
    const [a,b] = [...pointers.values()];
    return Math.hypot(a.x-b.x, a.y-b.y);
  };
  canvas.onpointerdown = e => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
  };
  canvas.onpointermove = e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX-p.x, dy = e.clientY-p.y;
    const pinch = pointers.size === 2;
    const before = pinch ? gap() : 0;
    p.x = e.clientX;
    p.y = e.clientY;
    if (!dx && !dy) return;
    if (pinch) scene.zoom((before || 1) / (gap() || 1));
    else scene.rotate(dx * .008, dy * .006);
    moved = true;
    play(false);
  };
  canvas.onlostpointercapture = e => pointers.delete(e.pointerId);
  canvas.ondblclick = resetCamera;
  canvas.onkeydown = e => {
    switch (e.key) {
      case ' ': play(!playing); break;
      case 'ArrowLeft': seek(progress - .01); break;
      case 'ArrowRight': seek(progress + .01); break;
      case 'ArrowUp': scene.zoom(.9); break;
      case 'ArrowDown': scene.zoom(1.1); break;
      case 'Home': resetCamera(); break;
      default: return;
    }
    e.preventDefault();
    repaint();
  };

  const expand = byId('expandView');
  function fullLabel() {
    const open = document.fullscreenElement === player || player.classList.contains('expanded');
    icon(expand, open ? 'collapse' : 'expand', open ? '退出全屏' : '全屏观看');
  }
  document.addEventListener('fullscreenchange', fullLabel);
  expand.onclick = async () => {
    if (document.fullscreenElement === player) await document.exitFullscreen();
    else if (player.classList.contains('expanded')) player.classList.remove('expanded');
    else {
      try { await player.requestFullscreen(); }
      catch { player.classList.add('expanded'); }
    }
    fullLabel();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      player.classList.remove('expanded');
      fullLabel();
    }
  });
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    scene.resize(w, h, Math.min(devicePixelRatio, 2, Math.sqrt(1700000 / (w*h))));
    repaint();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas.parentElement);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = null;
    if (visible) repaint();
  }).observe(player);
  document.addEventListener('visibilitychange', () => {
    last = null;
    repaint();
  });
  canvas.addEventListener('webglcontextlost', () => {
    active = false;
    observer.disconnect();
    player.classList.remove('expanded');
    if (document.fullscreenElement === player) document.exitFullscreen();
    useFilm();
  });
  resize();
  update();
  play(playing && !basic?.hidden);
}

// The diagram also works before the introductory renderer is requested.
const feet = document.querySelectorAll('[data-foot]');
feet.forEach(button => {
  button.onclick = () => {
    feet.forEach(option => option.setAttribute('aria-pressed', option === button));
    foot = Number(button.dataset.foot);
    const left = foot === 1;
    byId('leftRole').textContent = left ? '前脚' : '后脚';
    byId('rightRole').textContent = left ? '后脚' : '前脚';
    byId('leftAngle').textContent = '左脚 ' + (left ? '+15°' : '−12°');
    byId('rightAngle').textContent = '右脚 ' + (left ? '−12°' : '+15°');
    byId('leftBinding').setAttribute('transform', left ? 'rotate(-15)' : 'rotate(-12)');
    byId('rightBinding').setAttribute('transform', left ? 'rotate(12)' : 'rotate(15)');
    byId('bindingAngles').setAttribute('d', left ? 'M204 53l-18 4.5M436 53l14 3' : 'M204 53l-14 3M436 53l18 4.5');
    byId('stanceLabel').textContent = left ? '左脚在前，板头朝左' : '右脚在前，板头朝右';
  };
});
byId('mirror').hidden = false;
byId('mirror').onclick = () => document.querySelector('[data-foot="' + -foot + '"]').click();

function showLesson(compare) {
  if (frame) {
    schools.hidden = !compare;
    basic.hidden = compare;
    for (const button of modes.children) {
      button.setAttribute('aria-pressed', button.getAttribute('aria-controls') === (compare ? 'schools' : 'basic'));
    }
    hint.textContent = compare ? '静音字幕版 · 点组名可放大' : '';
    if (compare) {
      movie.pause();
      if (byId('playback').getAttribute('aria-label') === '暂停') byId('playback').click();
      return;
    }
    frame.contentDocument?.querySelector('button[aria-label="暂停"]')?.click();
  }
  basicReady ??= initBasic().catch(error => {
    console.warn('单弯演示不可用，已切换到视频。', error);
    useFilm();
  });
  return basicReady;
}

document.querySelectorAll('.lesson-text h3').forEach((heading, i) => {
  const view = ['follow','nose','heel','above'][i];
  if (!view) return;
  const link = document.createElement('button');
  link.className = 'watch-step';
  link.setAttribute('aria-label', '看动作 ' + heading.textContent);
  link.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#play"/></svg>看动作';
  link.onclick = async () => {
    const ready = showLesson(false);
    player.scrollIntoView({block:'center', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    await ready;
    if (basic?.hidden || canvas.hidden) return;
    document.querySelector('[data-view="' + view + '"]').click();
    document.querySelector('[data-step="' + i + '"]').click();
    byId('playback').focus({preventScroll:true});
  };
  heading.prepend(link);
});

function loadSchools() {
  schools.setAttribute('aria-busy', 'true');
  modes.hidden = false;
  for (const button of modes.children) {
    button.onclick = () => showLesson(button.getAttribute('aria-controls') === 'schools');
  }
  showLesson(true);
  const fallback = () => {
    clearTimeout(timeout);
    modes.hidden = true;
    showLesson(false);
    frame.remove();
    hint.textContent = '五组对照需要 WebGL 2 和浏览器解压支持。当前显示单弯入门。';
  };
  const timeout = setTimeout(fallback, 30000);
  frame.onload = () => {
    const doc = frame.contentDocument;
    if (!doc?.getElementById('app')) return fallback();
    // Keep the downloadable file intact. Size the embed to the active lesson,
    // independent of the iframe's viewport height and the viewer's full screen.
    const style = doc.createElement('style');
    style.textContent = `
      #app header .brand {display:none}
      #app header {height:auto;padding:10px 0;gap:8px;flex-wrap:wrap}
      #app header nav {position:static;transform:none}
      #app header .settings {margin-left:auto}
      #app main, #app #bioGrid, #app #exGrid {min-height:0}
      #runDesk[data-lanes="5"]:not(:fullscreen):not(.enlarge) .runWindow {height:clamp(175px,17vw,290px)}
      #creditLine {padding-block:0 14px}
      @media(min-width:901px) {
        #app header nav {width:auto;order:0;flex:0 1 auto}
        #app header nav button {padding-inline:clamp(5px,.65vw,12px)}
        #runHead {margin:0 0 10px}
        #runBar,.runInfo,#runPlayback {padding-block:7px}
        .runName {min-height:37px;padding-block:6px}
        #runDesk:not([data-lanes="5"]):not(:fullscreen):not(.enlarge) .runWindow {min-height:clamp(320px,31vw,620px)}
      }
      @media(max-width:700px) {
        #runDesk[data-lanes="5"]:not(:fullscreen):not(.enlarge) .runWindow {height:32vw}
        #app header .settings {margin:0;width:100%;gap:7px}
        #app header #help {margin-left:auto}
        #runHead {display:flex;gap:4px;justify-content:space-between}
        #runHead h2 {margin-right:auto;font-size:clamp(13px,3.8vw,17px)}
        #runHead #runLayout {order:1;flex:1;min-width:68%}
        #runHead #oneTurn {order:2}
        #runHead #guideRefs,#runHead #show5,#runHead #chooseSchool {font-size:clamp(10px,2.9vw,12px);padding:6px 4px}
        #runHead #guideRefs i {display:none}
        #runDesk:not([data-lanes="1"]) #runProfile {width:auto;order:-1}
        #runDesk #runBar {gap:5px 3px}
        #runBar>button {padding:4px}
        #runLayers button {padding-inline:clamp(4px,1.65vw,9px)}
        #runDesk[data-lanes="1"] #runProfile {order:-2}
      }
      @media(max-width:365px) {
        #runBar>button {padding:3px}
        #runBar #runLayers button {padding-inline:4px}
        #runHead h2 {flex-basis:100%}
      }`;
    doc.head.append(style);
    function check() {
      if (!frame.isConnected) return;
      if (frame.contentWindow.fail) return fallback();
      if (!frame.contentWindow.ready) return setTimeout(check, 70);
      clearTimeout(timeout);
      const resize = new ResizeObserver(() => {
        if (schools.hidden || doc.fullscreenElement || doc.querySelector('.enlarge,.expanded')) return;
        frame.style.height = Math.ceil(doc.body.getBoundingClientRect().height) + 'px';
      });
      resize.observe(doc.body);
      schools.removeAttribute('aria-busy');
    }
    check();
  };
  frame.src = byId('openSchools').href;
}

if (frame && 'DecompressionStream' in window && 'ResizeObserver' in window) loadSchools();
else showLesson(false);
