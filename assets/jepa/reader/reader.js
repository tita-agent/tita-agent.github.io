(() => {
  const story = document.querySelector('.longform');
  if (!story) return;
  const rail = story.querySelector('.reading-rail');
  const toggle = rail.querySelector('.contents-switch');
  const menu = rail.querySelector('ol');
  const bar = story.querySelector('.read-progress');
  const percent = rail.querySelector('.read-percent');
  const links = [...menu.querySelectorAll('a')];
  const targets = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const mobile = matchMedia('(max-width: 960px)');
  let current = -1;
  let pending = false;

  function follow() {
    pending = false;
    const extent = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const fraction = Math.min(1, Math.max(0, scrollY / extent));
    const line = Math.min(175, Math.max(95, innerHeight * .22));
    let index = 0;
    targets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top <= line) index = i;
    });
    if (fraction >= .999) index = links.length - 1;
    bar.style.setProperty('--read', fraction);
    const label = Math.round(fraction * 100) + '%';
    if (percent.textContent !== label) percent.textContent = label;
    if (current === index) return;
    links[current]?.removeAttribute('aria-current');
    current = index;
    const link = links[current];
    link.setAttribute('aria-current', 'location');
    toggle.querySelector('span').textContent = link.lastChild.textContent;
    toggle.setAttribute('aria-label', '文章目录，当前章节为' + link.lastChild.textContent);
    if (!mobile.matches) reveal(link);
  }

  function reveal(link) {
    const list = menu.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.top < list.top) menu.scrollTop += item.top - list.top;
    if (item.bottom > list.bottom) menu.scrollTop += item.bottom - list.bottom;
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(follow);
  }
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(story);

  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') return closeMenu();
    toggle.setAttribute('aria-expanded', 'true');
    if (rail.getBoundingClientRect().top > 30) rail.scrollIntoView({block: 'start', behavior: 'instant'});
    reveal(links[current]);
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) closeMenu();
  });
  rail.addEventListener('focusout', event => {
    if (event.relatedTarget && !rail.contains(event.relatedTarget)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus({preventScroll: true});
    }
  });
  mobile.addEventListener('change', closeMenu);

  // Show both the count and its percentage. Every bar uses the full 0–100 scale.
  story.querySelectorAll('.prose > table tbody td').forEach(cell => {
    const text = cell.textContent.trim();
    const pair = text.match(/^(\d+)\/(\d+)$/);
    if (pair && Number(pair[2])) {
      const rate = document.createElement('span');
      rate.className = 'rate';
      rate.textContent = (100 * pair[1] / pair[2]).toFixed(2).replace(/\.00$/, '') + '%';
      cell.prepend(rate, ' ');
    } else if (/^\d+(\.\d+)?%$/.test(text)) {
      const group = document.createElement('span');
      const value = document.createElement('span');
      const track = document.createElement('span');
      group.className = 'stat';
      track.className = 'track';
      track.setAttribute('aria-hidden', 'true');
      track.style.setProperty('--percent', text);
      value.append(...cell.childNodes);
      group.append(track, value);
      cell.append(group);
    }
  });

  const dialog = story.querySelector('#reader-settings');
  const form = dialog.querySelector('form');
  const key = 'tita-reader-v1';
  const radios = [...form.querySelectorAll('input')];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    radios.forEach(input => {
      if (saved?.[input.name] === input.value) input.checked = true;
    });
  } catch {}

  // Hold the current paragraph in place when changing the text metrics.
  let anchor;
  function apply(save = false) {
    const preferences = Object.fromEntries(new FormData(form));
    Object.assign(story.dataset, preferences);
    if (save) {
      try { localStorage.setItem(key, JSON.stringify(preferences)); } catch {}
    }
  }
  function restorePosition() {
    if (!anchor) return;
    const shift = anchor.node.getBoundingClientRect().top - anchor.top;
    window.scrollBy({top: shift, behavior: 'instant'});
  }
  rail.querySelector('.settings-trigger').addEventListener('click', () => {
    const blocks = story.querySelector('.prose').children;
    const node = [...blocks].find(el => el.getBoundingClientRect().bottom >= 100 && el.offsetHeight);
    anchor = node && scrollY > 0 ? {node, top: node.getBoundingClientRect().top} : null;
    dialog.showModal();
  });
  form.addEventListener('change', () => apply(true));
  form.addEventListener('reset', () => requestAnimationFrame(() => apply(true)));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    restorePosition();
    const position = window.scrollY;
    document.fonts.ready.then(() => {
      if (!dialog.open && Math.abs(position - window.scrollY) < 2) restorePosition();
    });
  });

  apply();
  story.classList.add('ready');
  follow();
})();
