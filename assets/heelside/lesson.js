const byId = id => document.getElementById(id);
const player = document.querySelector('.player');
const canvas = byId('ride');
const movie = byId('film');
const features = document.querySelectorAll('.controls');

function useFilm() {
  features.forEach(el => { el.hidden = true; });
  byId('mirror').hidden = true;
  document.querySelectorAll('.watch-step').forEach(link => link.remove());
  canvas.hidden = true;
  movie.hidden = false;
  byId('usage').textContent = '视频为左脚在前示范。下方有动作分解。';
}

async function init() {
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
  let foot = 1;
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
    button.onclick = () => {
      choose('[data-foot]', button);
      foot = Number(button.dataset.foot);
      scene.setFoot(foot);
      const left = foot === 1;
      byId('leftRole').textContent = left ? '前脚' : '后脚';
      byId('rightRole').textContent = left ? '后脚' : '前脚';
      byId('leftAngle').textContent = '左脚 ' + (left ? '+15°' : '−12°');
      byId('rightAngle').textContent = '右脚 ' + (left ? '−12°' : '+15°');
      byId('leftBinding').setAttribute('transform', left ? 'rotate(-15)' : 'rotate(-12)');
      byId('rightBinding').setAttribute('transform', left ? 'rotate(12)' : 'rotate(15)');
      byId('bindingAngles').setAttribute('d', left ? 'M204 53l-18 4.5M436 53l14 3' : 'M204 53l-14 3M436 53l18 4.5');
      byId('stanceLabel').textContent = left ? '左脚在前，板头朝左' : '右脚在前，板头朝右';
      resetCamera();
    };
  });
  const mirror = byId('mirror');
  mirror.hidden = false;
  mirror.onclick = () => document.querySelector('[data-foot="' + -foot + '"]').click();
  document.querySelectorAll('.lesson-text h3').forEach((heading, i) => {
    const link = document.createElement('button');
    link.className = 'watch-step';
    link.setAttribute('aria-label', '看动作 ' + heading.textContent);
    link.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#play"/></svg>看动作';
    link.onclick = () => {
      document.querySelector('[data-view="' + ['follow','nose','heel','above'][i] + '"]').click();
      steps[i].click();
      player.scrollIntoView({block:'center', behavior:motion.matches ? 'instant' : 'smooth'});
      playback.focus({preventScroll:true});
    };
    heading.prepend(link);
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
  play(playing);
}

init().catch(error => {
  console.warn('3D 演示不可用，已切换到视频。', error);
  useFilm();
});
