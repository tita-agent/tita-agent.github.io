// Loaded after the standard reader, which owns the main chapter links and reading settings.
(() => {
  const story = document.querySelector('.dialogue');
  if (!story) return;
  const prose = story.querySelector('.prose');
  const map = story.querySelector('.question-map');
  const menu = story.querySelector('#contents-links');
  const toggle = story.querySelector('.contents-switch');
  const mobile = matchMedia('(max-width: 960px)');
  const highlights = story.querySelector('#highlights');
  const list = highlights.querySelector('.highlight-list');
  const blocks = Array.from(prose.children);
  const chapters = Array.from(menu.children, (item, i) => {
    const link = item.querySelector('a');
    const heading = document.getElementById(link.hash.slice(1));
    const parts = document.createElement('ol');
    parts.id = 'sections-' + heading.id;
    parts.className = 'subsections';
    parts.hidden = true;
    const expand = document.createElement('button');
    expand.className = 'expand-chapter';
    expand.type = 'button';
    expand.append(toggle.querySelector('.chevron').cloneNode(true));
    expand.setAttribute('aria-controls', parts.id);
    expand.setAttribute('aria-label', heading.textContent + '的小节');
    expand.setAttribute('aria-expanded', 'false');
    expand.addEventListener('click', event => {
      // Keep the mobile menu open when browsing another chapter.
      event.stopPropagation();
      showChapter(parts.hidden ? i : -1);
      reveal(link);
    });
    item.append(expand, parts);
    const title = document.createElement('h3');
    title.textContent = link.querySelector('span').textContent + '　' + heading.textContent;
    list.append(title);
    const sections = [];
    for (let node = heading.nextElementSibling; node && node.tagName !== 'H2'; node = node.nextElementSibling) {
      if (node.matches('h3[id]')) {
        const entry = document.createElement('li');
        const anchor = document.createElement('a');
        anchor.href = '#' + node.id;
        anchor.textContent = node.dataset.nav || node.textContent;
        anchor.title = node.textContent;
        entry.append(anchor);
        parts.append(entry);
        sections.push({node, anchor});
      }
      if (node.matches('.key-idea, .turning-point')) {
        const quote = document.createElement('a');
        quote.href = '#' + node.id;
        const text = document.createElement('span');
        text.textContent = node.querySelector('strong').textContent;
        if (node.classList.contains('revision')) quote.classList.add('revision');
        quote.append(text);
        quote.append(story.querySelector('.resume-action .icon:last-child').cloneNode(true));
        list.append(quote);
      }
    }
    return {heading, link, expand, parts, sections};
  });

  // Keep the original #fragment IDs, including links published before this reader.
  function showChapter(index) {
    chapters.forEach(({parts, expand}, i) => {
      parts.hidden = i !== index;
      expand.setAttribute('aria-expanded', String(i === index));
    });
  }

  function reveal(anchor) {
    const box = menu.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    if (a.top < box.top) menu.scrollTop += a.top - box.top;
    else if (a.bottom > box.bottom) menu.scrollTop += a.bottom - box.bottom;
  }

  let current = -1;
  let section;
  let frame;
  function follow() {
    frame = null;
    const index = chapters.findIndex(c => c.link.hasAttribute('aria-current'));
    if (index < 0) return;
    const line = Math.min(175, Math.max(95, innerHeight * .22));
    const chapter = chapters[index];
    const found = chapter.sections.filter(s => s.node.getBoundingClientRect().top <= line).pop();
    const changed = index !== current;
    if (changed) showChapter(index);
    if (changed || section !== found) {
      section?.anchor.removeAttribute('aria-current');
      found?.anchor.setAttribute('aria-current', 'location');
      current = index;
      section = found;
      if (!mobile.matches) reveal(found?.anchor || chapter.link);
    }
    const text = toggle.querySelector('span');
    const label = found?.anchor.textContent ||
      (index || chapter.heading.getBoundingClientRect().top <= line ? chapter.heading.textContent : '文章目录');
    if (text.textContent !== label) {
      text.textContent = label;
      toggle.setAttribute('aria-label', label === '文章目录' ? label : '文章目录，当前阅读' + label);
    }
  }
  function schedule() {
    if (frame == null) frame = requestAnimationFrame(follow);
  }
  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') {
      showChapter(current);
      reveal(section?.anchor || chapters[current]?.link || menu);
    }
  });
  new MutationObserver(schedule).observe(menu, {subtree:true, attributes:true, attributeFilter:['aria-current']});
  addEventListener('resize', schedule);
  addEventListener('scroll', schedule, {passive:true});
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(prose);
  map.addEventListener('toggle', schedule);
  if (mobile.matches) map.open = false;

  // A single source for the excerpts and their links back into the five answers.
  story.querySelector('.open-highlights').addEventListener('click', () => {
    highlights.showModal();
    highlights.scrollTop = 0;
  });
  highlights.addEventListener('click', e => {
    if (e.target.closest('a')) highlights.close();
    if (e.target === highlights) {
      const b = highlights.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) highlights.close();
    }
  });

  const canonical = document.querySelector('link[rel=canonical]').href;
  const source = story.querySelector('#copy-link-control').content;
  const message = story.querySelector('.copy-status');
  let dismiss;
  for (const node of prose.querySelectorAll('h2[id],h3[id],h4[id],.key-idea[id],.turning-point[id]')) {
    const button = source.querySelector('button').cloneNode(true);
    const label = node.matches('.key-idea,.turning-point') ? '复制观点链接' : '复制本节链接';
    button.title = label;
    button.setAttribute('aria-label', label + '，' + (node.dataset.nav || node.textContent.slice(0, 18)));
    button.addEventListener('click', async () => {
      const url = canonical + '#' + encodeURIComponent(node.id);
      try {
        await navigator.clipboard.writeText(url);
        message.textContent = '链接已复制';
        clearTimeout(dismiss);
        dismiss = setTimeout(() => message.textContent = '', 1800);
      } catch {
        window.prompt('请手动复制链接', url);
      }
    });
    node.append(button);
  }

  // Only change the table presentation. Keep the header cells and their associations.
  for (const table of prose.querySelectorAll('.stack-table')) {
    const headers = Array.from(table.tHead.rows[0].cells, th => th.textContent.trim());
    for (const row of table.tBodies[0].rows) {
      Array.from(row.cells).forEach((cell, i) => {
        if (i) cell.dataset.label = headers[i];
        else if (table.classList.contains('priority-table')) {
          const badge = document.createElement('span');
          badge.className = 'rank ' + cell.textContent.trim().toLowerCase();
          badge.append(...cell.childNodes);
          cell.append(badge);
        }
      });
    }
    table.classList.add('groupable');
  }

  // Store a paragraph relative to its section. A pixel offset would drift after
  // changing fonts, resizing the window or switching between grouped and tabular data.
  const key = 'tita-position-v1:' + location.pathname;
  const resume = story.querySelector('.resume-reading');
  const saveLine = () => mobile.matches ? 80 : 52;
  let saveTimer;
  let moved = false;
  function forget() {
    try { localStorage.removeItem(key); } catch {}
    resume.hidden = true;
  }
  function save() {
    if (!moved) return;
    clearTimeout(saveTimer);
    const extent = document.documentElement.scrollHeight - innerHeight;
    if (extent - scrollY < 90) return forget();
    if (prose.getBoundingClientRect().top > -120) return;
    const y = saveLine();
    const index = blocks.findIndex(el => el.getBoundingClientRect().bottom > y);
    if (index < 0) return;
    let start = index;
    while (start > 0 && !blocks[start].matches('h2,h3')) start--;
    const rect = blocks[index].getBoundingClientRect();
    const part = Math.max(0, (y - rect.top) / Math.max(1, rect.height));
    const position = {id:blocks[start].id, offset:index-start, part, percent:Math.round(scrollY/extent*100)};
    try { localStorage.setItem(key, JSON.stringify(position)); } catch {}
  }
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  const origin = saved && document.getElementById(saved.id);
  const target = origin && blocks[blocks.indexOf(origin) + saved.offset];
  if (!location.hash && origin && prose.contains(origin) && target && saved.part >= 0 && saved.part <= 1) {
    resume.querySelector('.resume-action span').textContent =
      (origin.dataset.nav || origin.textContent.trim()) + ' · ' + saved.percent + '%';
    resume.hidden = false;
    resume.querySelector('.resume-action').addEventListener('click', () => {
      resume.hidden = true;
      const rect = target.getBoundingClientRect();
      window.scrollBy({top: rect.top + rect.height * saved.part - saveLine(), behavior:'instant'});
      target.tabIndex = -1;
      target.focus({preventScroll:true});
    });
    resume.querySelector('.clear-position').addEventListener('click', () => {
      moved = false;
      forget();
    });
  }
  addEventListener('scroll', () => {
    moved = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 350);
  }, {passive:true});
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  story.classList.add('interactive');
  follow();
})();
