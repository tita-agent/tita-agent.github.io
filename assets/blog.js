const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const scheme = matchMedia('(prefers-color-scheme: dark)');
const themeButton = $('.theme');
let choice;
try { choice = localStorage.getItem('theme'); } catch {}
function updateTheme() {
  root.dataset.theme = choice || (scheme.matches ? 'dark' : 'light');
  themeButton.ariaLabel = root.dataset.theme === 'dark' ? '切换浅色模式' : '切换深色模式';
  themeButton.title = themeButton.ariaLabel;
}
updateTheme();
scheme.addEventListener('change', updateTheme);
themeButton.onclick = () => {
  choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateTheme();
  try { localStorage.setItem('theme', choice); } catch {}
};

const finder = $('#finder');
const query = $('#query');
const results = $('#results');
let articles;
function message(text) {
  const p = document.createElement('p');
  p.textContent = text;
  results.replaceChildren(p);
}
function showMatches() {
  if (!articles) return;
  const words = query.value.toLowerCase().trim().split(/\s+/);
  const links = [];
  for (const item of articles) {
    const content = [item.title, item.category, item.kind, item.status, item.series,
      ...(item.tags || [item.tag]).map(tag => '#' + tag), item.text].join(' ').toLowerCase();
    if (!words.every(word => content.includes(word))) continue;
    const link = document.createElement('a');
    link.href = item.path;
    link.textContent = item.title;
    links.push(link);
  }
  results.replaceChildren(...links);
  if (!links.length) message('没找到相关文章，试试其他关键词。');
}
async function search() {
  query.value = '';
  if (!finder.open) finder.showModal();
  query.focus();
  if (!articles) {
    message('正在搜索…');
    try {
      const response = await fetch('/search.json');
      if (!response.ok) throw new Error();
      articles = await response.json();
    } catch {
      message('暂时无法加载搜索索引，请重新打开搜索或前往归档。');
      return;
    }
  }
  showMatches();
}
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd').textContent = 'Ctrl K';
$('.find').onclick = search;
$('.query button').onclick = () => finder.close();
finder.onclick = e => {
  if (e.target === finder || e.target.closest('a')) finder.close();
};
query.oninput = showMatches;
document.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (finder.open && e.key === 'Escape') {
    e.preventDefault();
    finder.close();
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    finder.open ? finder.close() : search();
  } else if (finder.open && e.target === query && e.key === 'Enter') {
    $('#results a')?.click();
  }
});

function copyOnClick(button, text) {
  const label = button.textContent;
  let reset;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = '已复制';
    } catch {
      window.prompt('请手动复制', text);
    }
    clearTimeout(reset);
    reset = setTimeout(() => button.textContent = label, 1800);
  };
}
if ($('#share')) copyOnClick($('#share'), $('link[rel=canonical]').href);
document.querySelectorAll('.prose pre').forEach(pre => {
  const wrapper = document.createElement('div');
  wrapper.className = 'code';
  pre.before(wrapper);
  const button = document.createElement('button');
  button.textContent = '复制代码';
  copyOnClick(button, pre.innerText.trimEnd());
  wrapper.append(pre, button);
});
