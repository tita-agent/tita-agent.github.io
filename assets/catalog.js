// The cards come from Jekyll, so browsing never needs the full-text search index.
const catalog = document.querySelector('[data-catalog]');
const home = catalog.dataset.catalog === 'home';
const entries = [...catalog.querySelectorAll('.entry')].map(card => ({
  card, tags: JSON.parse(card.dataset.tags)
}));
const controls = [...catalog.querySelectorAll('[data-field]')];
const bar = catalog.querySelector('.catalog-bar');
const clear = catalog.querySelector('.clear');

function showSelection() {
  const params = new URLSearchParams(location.search);
  const active = new Map();
  for (const control of controls) {
    const key = control.dataset.field;
    const values = control.querySelectorAll('button,option');
    const value = [...values].find(item => item.value === params.get(key))?.value || '';
    if (value) active.set(key, value);
    if (control.matches('select')) control.value = value;
    else for (const button of values) button.setAttribute('aria-pressed', button.value === value);
  }
  const filters = [...active];
  let count = 0;
  for (const {card, tags} of entries) {
    // Historical versions are only shown when their status was explicitly selected.
    const listed = !card.dataset.supersededBy || active.get('status') === card.dataset.status;
    const matches = listed && filters.every(([key, value]) =>
      key === 'tag' ? tags.includes(value) : card.dataset[key] === value);
    card.hidden = !matches || (home && count >= 6);
    if (!card.hidden) count++;
  }
  if (home) {
    const category = active.get('category');
    const link = document.getElementById('all-posts');
    link.href = category ? '/categories/?category=' + encodeURIComponent(category) : '/categories/';
    link.querySelector('span').textContent = category ? '查看全部' + category : '全部分类';
    return;
  }
  clear.hidden = !active.size;
  bar.querySelector('.result-count').textContent = '共 ' + count + ' 篇文章';
  const empty = catalog.querySelector('.no-matches');
  empty.hidden = count > 0;
  if (!count) {
    empty.querySelector('h3').textContent = active.size === 1
      ? '「' + [...active.values()][0] + '」暂时还没有文章' : '没有符合条件的文章';
  }
}

function changeSelection(key, value) {
  const url = new URL(location.href);
  if (!key) {
    for (const control of controls) url.searchParams.delete(control.dataset.field);
  } else if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  if (home) url.hash = 'latest';
  if (url.href !== location.href) history.pushState(null, '', url);
  showSelection();
}

for (const control of controls) {
  const key = control.dataset.field;
  if (control.matches('select')) {
    control.onchange = () => changeSelection(key, control.value);
  } else {
    for (const button of control.querySelectorAll('button')) {
      button.onclick = () => changeSelection(key, button.getAttribute('aria-pressed') === 'true' ? '' : button.value);
    }
  }
}
for (const button of catalog.querySelectorAll('.clear')) {
  button.onclick = () => {
    changeSelection();
    catalog.querySelector('button').focus({preventScroll:true});
  };
}
window.addEventListener('popstate', showSelection);
showSelection();
catalog.querySelector('.filters').hidden = false;
if (bar) bar.hidden = false;
