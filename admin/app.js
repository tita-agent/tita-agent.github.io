import * as github from './github.js';
import workspace from './workspace.js';
import {
  listDrafts, saveDraft, forgetDraft, today, slugOf, filename, newDraft, decode, encode,
  attachment, attached, localImage, preview, tagList
} from './article.js';

const el = id => document.getElementById(id);
const all = selector => document.querySelectorAll(selector);
const user = github.currentUser();
el('workspace').innerHTML = workspace;
el('status').append(el('status-options').content.cloneNode(true));
const narrow = matchMedia('(max-width:720px)');
const editorFields = ['title','body','description','category','kind','tags','series','status','updateNote','date','slug','cover'];
const textBody = el('body');
const urls = new Map();
let articles = [], drafts = [], draft;
let filter = 'all', deleting;
let saveTimer, previewTimer, toastTimer, revision = 0, savedRevision = 0;
let saveQueue = Promise.resolve();
let busy = false;

let closed = false, checking = false;
let lastCheck = Date.now(), checkTimer;

function toast(message) {
  clearTimeout(toastTimer);
  el('toast').textContent = message;
  el('toast').hidden = false;
  toastTimer = setTimeout(() => { el('toast').hidden = true; }, 5200);
}

function notice(message, link) {
  const box = el('notice');
  box.hidden = !message;
  box.textContent = message;
  if (link) {
    const a = document.createElement('a');
    a.href = link;
    a.rel = 'noopener';
    a.target = '_blank';
    a.textContent = '查看部署进度 ↗';
    box.append(a);
  }
}

function error(message) {
  if (closed) return;
  const box = document.querySelector('dialog[open] .error');
  if (!box) return toast(message);
  box.textContent = message;
  box.hidden = false;
}

function modal(id) {
  el(id).querySelector('.error').hidden = true;
  el(id).showModal();
}

async function action(button, task) {
  if (busy) return;
  busy = true;
  button.disabled = true;
  const dialog = button.closest('dialog');
  if (dialog) dialog.querySelector('.error').hidden = true;
  try { await task(); }
  catch (e) { error(e.message || '操作失败，请稍后重试。'); }
  finally {
    busy = false;
    button.disabled = false;
  }
}

all('.dismiss').forEach(button => {
  button.onclick = () => { if (!busy) button.closest('dialog').close(); };
});
all('dialog').forEach(dialog => {
  dialog.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
});

el('account').querySelector('span').textContent = user.login;
el('identity').textContent = user.login + ' · tita-agent.github.io / main';
el('account').onclick = el('help').onclick = () => modal('auth');
el('logout').onclick = () => github.disconnect();

el('readership').onclick = () => action(el('readership'), async () => {
  const { openAnalytics } = await import('./analytics.js');
  if (closed) return;
  await openAnalytics(el('analytics'), el('library'));
});

// The authenticated main tree is authoritative. Public search metadata is
// only for display, and never used as editable Markdown or a revision id.
async function syncFiles() {
  const [files, index] = await Promise.all([
    github.listFiles(),
    fetch('/search.json',{cache:'no-store'}).then(r => r.ok ? r.json() : []).catch(() => [])
  ]);
  if (closed) return;
  const publicPosts = new Map(index.map(post => [post.path, post]));
  articles = files.map(file => {
    const url = '/posts/' + file.slug + '/';
    const post = publicPosts.get(url);
    return post ? {...file, url, title:post.title, ...classification(post), cover:post.cover}
      : {...file, pending:true, title:file.slug};
  }).sort((a,b) => b.date.localeCompare(a.date));
}

function classification(item) {
  const {category, kind, series, status} = item;
  return {category, kind, series, status, tags:tagList(item.tags ?? item.tag)};
}
function labels(item) {
  const {category, kind, series, status, tags} = classification(item);
  return [category, kind, series, status, tags.map(tag => '#' + tag).join(' ')].filter(Boolean).join(' · ');
}

function imageURL(path) {
  return urls.get(path) || path;
}
function clearURLs() {
  for (const url of urls.values()) URL.revokeObjectURL(url);
  urls.clear();
}
function rememberImage(image) {
  if (!urls.has(image.path)) urls.set(image.path, URL.createObjectURL(image.blob));
}

function selectFilter(value) {
  filter = value;
  all('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.filter === filter));
  renderLibrary();
}
function renderLibrary() {
  if (closed || draft) return;
  clearURLs();
  const entries = [...drafts, ...articles];
  const counts = {all:entries.length, draft:drafts.length, public:articles.length};
  all('[data-filter]').forEach(button => { button.querySelector('span').textContent = counts[button.dataset.filter]; });
  const list = el('posts');
  const query = el('query').value.trim().toLowerCase();
  list.replaceChildren();
  for (const item of entries) {
    const local = !!item.id;
    if (filter !== 'all' && local !== (filter === 'draft')) continue;
    const info = labels(item);
    if (query && ![item.title, info, item.slug].join(' ').toLowerCase().includes(query)) continue;
    const row = el('row').content.firstElementChild.cloneNode(true);
    const find = selector => row.querySelector(selector);
    row.classList.toggle('is-draft', local);
    row.classList.toggle('pending', !!item.pending);
    const img = find('img');
    if (localImage(item.cover)) {
      const file = item.images?.find(i => i.path === item.cover);
      if (file) rememberImage(file);
      img.onerror = () => { img.hidden = true; };
      img.src = imageURL(item.cover);
      img.hidden = false;
    }
    const title = item.title || '未命名文章';
    find('.openArticle').textContent = title;
    find('.state').textContent = local ? '本机草稿' : item.pending ? '仓库文件' : '已发布';
    find('.tag').textContent = info;
    find('.tag').hidden = !info;
    find('time').textContent = local ? new Date(item.updated).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}) : item.date;
    if (item.url?.startsWith('/posts/')) find('a').href = item.url;
    else find('a').hidden = true;
    const label = local ? '继续编辑' : '编辑';
    find('.modify span').textContent = label;
    find('.modify').setAttribute('aria-label',label + ' ' + title);
    find('.remove').setAttribute('aria-label',(local ? '删除本机草稿 ' : '删除文章 ') + title);
    find('.modify').onclick = find('.openArticle').onclick = () => action(find('.modify'), async () => {
      const saved = local ? item : drafts.find(d => d.path === item.path);
      const data = saved || decode(await github.readPost(item.path));
      if (closed) return;
      startEditor(structuredClone(data));
      if (saved && !local) toast('已打开这篇文章的本机草稿。');
    });
    find('.remove').onclick = () => action(find('.remove'), async () => {
      await confirmRemoval(item);
    });
    list.append(row);
  }
  if (!list.childElementCount) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = query ? '没有匹配的文章，试试其他关键词。' : filter === 'draft' ? '还没有本机草稿。写文章时会自动保存。' : '还没有文章。';
    list.append(empty);
  }
}
all('[data-filter]').forEach(button => { button.onclick = () => selectFilter(button.dataset.filter); });
el('query').oninput = renderLibrary;

async function confirmRemoval(item) {
  const local = !!item.id;
  const target = local ? item : decode(await github.readPost(item.path));
  deleting = {local, target};
  el('deletionTitle').textContent = local ? '删除本机草稿' : '删除线上文章';
  el('warning').textContent = '《' + (target.title || '未命名文章') + '》' + (local
    ? '的本机草稿和临时配图将被删除，不会改动已发布的文章。'
    : '将从博客和 main 分支移除。线上图片和本机草稿会保留。');
  modal('deletion');
}
el('confirmDelete').onclick = () => action(el('confirmDelete'), async () => {
  const {local, target} = deleting;
  if (local) {
    await forgetDraft(target.id);
    drafts = drafts.filter(d => d.id !== target.id);
    toast('已删除本机草稿。');
  } else {
    await github.commit({path:target.path, sha:target.sha, text:null});
    articles = articles.filter(post => post.path !== target.path);
    sent('已提交删除操作。');
  }
  el('deletion').close();
  renderLibrary();
});

function setMode(mode) {
  if (narrow.matches && mode === 'split') mode = 'write';
  el('desk').dataset.mode = mode;
  all('button[data-mode]').forEach(button => button.setAttribute('aria-pressed',button.dataset.mode === mode));
  if (mode !== 'write' && draft) renderPreview();
}
all('button[data-mode]').forEach(button => { button.onclick = () => setMode(button.dataset.mode); });
narrow.addEventListener('change', () => setMode(narrow.matches ? 'write' : 'split'));

function startEditor(data) {
  clearURLs();
  draft = data;
  draft.tags = tagList(draft.tags ?? draft.tag).join('，');
  delete draft.tag;
  revision = savedRevision = 0;
  for (const img of draft.images) rememberImage(img);
  if (draft.status && ![...el('status').options].some(option => option.value === draft.status)) {
    el('status').add(new Option(draft.status, draft.status));
  }
  for (const key of editorFields) el(key).value = draft[key] ?? '';
  el('slug').readOnly = el('date').readOnly = !!draft.path;
  el('date').max = today();
  el('publish').textContent = draft.path ? '发布更新' : '发布文章';
  el('special').hidden = draft.layout !== 'heelside';
  el('library').hidden = true;
  el('editor').hidden = false;
  saveStatus(draft.updated ? '已恢复本机草稿' : '本机自动保存');
  setMode(narrow.matches ? 'write' : 'split');
  count();
  window.scrollTo({top:0,behavior:'instant'});
  if (!draft.title) el('title').focus();
  textBody.scrollTop = el('preview').scrollTop = 0;
}
el('create').onclick = () => { if (!busy) startEditor(newDraft()); };

function renderPreview() {
  if (!draft) return;
  el('previewTitle').textContent = draft.title || '未命名文章';
  el('previewMeta').textContent = [labels(draft),draft.date].filter(Boolean).join('   ·   ');
  const cover = el('previewCover');
  const path = localImage(draft.cover) ? imageURL(draft.cover) : '';
  cover.hidden = !path;
  if (path && cover.getAttribute('src') !== path) cover.src = path;
  if (!path) cover.removeAttribute('src');
  el('previewBody').replaceChildren(preview(draft.body, imageURL));
}
function saveStatus(label) {
  if (closed) return;
  el('saved').textContent = el('autosave').textContent = label;
}
function count() {
  el('count').textContent = draft.body.replace(/\s/g,'').length + ' 字';
  const total = attached(draft).length;
  el('mediaCount').textContent = total ? total + ' 张待上传' : '';
  el('slug').placeholder = slugOf(draft);
  el('permalink').textContent = '/posts/' + slugOf(draft) + '/';
  if (el('metadata').open && !el('confirmPublish').hidden) confirmation();
}
function save() {
  clearTimeout(saveTimer);
  if (!draft || revision === savedRevision) return saveQueue;
  const number = revision;
  const copy = structuredClone(draft);
  saveQueue = saveQueue.catch(() => {}).then(async () => {
    await saveDraft(copy);
    drafts = [copy, ...drafts.filter(d => d.id !== copy.id)];
    savedRevision = number;
    if (number === revision) saveStatus('草稿已保存到本机');
  });
  return saveQueue;
}
function persist() {
  save().catch(() => { saveStatus('保存失败，请导出正文'); });
}
function changed() {
  draft.updated = Date.now();
  revision++;
  count();
  saveStatus('正在保存…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 350);
  clearTimeout(previewTimer);
  if (el('desk').dataset.mode !== 'write') previewTimer = setTimeout(renderPreview,100);
}
editorFields.forEach(key => {
  el(key).oninput = () => {
    draft[key] = el(key).value;
    changed();
  };
});
window.addEventListener('beforeunload', e => {
  if (!closed && draft && revision !== savedRevision) { persist(); e.preventDefault(); e.returnValue = true; }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && draft) persist(); });

function exitEditor() {
  clearTimeout(previewTimer);
  draft = null;
  el('library').hidden = false;
  el('editor').hidden = true;
  el('query').value = '';
  selectFilter('all');
}
el('back').onclick = () => action(el('back'), async () => {
  await save();
  exitEditor();
});
function insert(text, begin = text.length, end = begin) {
  if (el('desk').dataset.mode === 'preview') setMode('write');
  const start = textBody.selectionStart;
  textBody.setRangeText(text, start, textBody.selectionEnd, 'end');
  textBody.focus();
  textBody.setSelectionRange(start + begin, start + end);
  textBody.dispatchEvent(new Event('input'));
}

function format(type) {
  const selected = textBody.value.slice(textBody.selectionStart,textBody.selectionEnd);
  if (type === 'link') {
    const prefix = '[' + (selected || '链接文字') + '](';
    insert(prefix + 'https://)', prefix.length, prefix.length + 8);
  } else if (type === 'quote' || type === 'list' || type === 'h2') {
    const prefix = {quote:'> ',list:'- ',h2:'## '}[type];
    const before = textBody.value.slice(0,textBody.selectionStart);
    const newline = !before || before.endsWith('\n') ? '' : '\n';
    const lines = (selected || '文字').split('\n').map(line => prefix + line);
    insert(newline + lines.join('\n'), newline.length + prefix.length, newline.length + lines.join('\n').length);
  } else {
    const marker = {bold:'**',italic:'*',code:'`'}[type];
    const content = selected || '文字';
    insert(marker + content + marker, marker.length, marker.length + content.length);
  }
}
all('[data-format]').forEach(button => {
  button.onmousedown = e => e.preventDefault();
  button.onclick = () => format(button.dataset.format);
});
document.addEventListener('keydown',e => {
  if (!draft || !(e.ctrlKey || e.metaKey) || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase();
  if (k === 's') { e.preventDefault(); persist(); }
  if (e.target !== textBody || !['b','i','k'].includes(k)) return;
  e.preventDefault();
  format({b:'bold',i:'italic',k:'link'}[k]);
});

async function addImage(file, cover) {
  if (!file || !draft) return;
  const target = draft;
  try {
    const image = await attachment(file);
    if (draft !== target) return;
    if (attached(draft).reduce((total,img) => total + img.blob.size,0) + file.size > 20*1024*1024) {
      throw new Error('单篇待上传的图片总大小不能超过 20 MB。');
    }
    draft.images = attached(draft);
    draft.images.push(image);
    rememberImage(image);
    if (cover) {
      el('cover').value = draft.cover = image.path;
      changed();
    } else {
      const label = file.name.replace(/\.[^.]+$/, '').replace(/[\[\]()\r\n]/g,'').slice(0,60) || '配图';
      insert('\n\n![' + label + '](' + image.path + ')\n\n');
    }
  } catch (e) { error(e.message); }
}
function chooseImage(button, input, cover) {
  el(button).onclick = () => el(input).click();
  el(input).onchange = () => {
    addImage(el(input).files[0], cover);
    el(input).value = '';
  };
}
chooseImage('upload','inlineFile',false);
chooseImage('chooseCover','coverFile',true);
textBody.onpaste = e => {
  if (e.clipboardData.files.length) {
    e.preventDefault();
    addImage(e.clipboardData.files[0],false);
  }
};
textBody.ondragover = e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); };
textBody.ondrop = e => {
  if (e.dataTransfer.files.length) {
    e.preventDefault();
    addImage(e.dataTransfer.files[0],false);
  }
};
el('export').onclick = () => {
  const url = URL.createObjectURL(new Blob([encode(draft)],{type:'text/markdown;charset=utf-8'}));
  const link = document.createElement('a');
  link.download = filename(draft).split('/').pop();
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),5000);
  if (attached(draft).length) toast('已导出 Markdown，待上传的图片仍在本机草稿中。');
};

function confirmation() {
  el('confirmText').textContent = '正文和 ' + attached(draft).length + ' 张新图片将一起提交到公开仓库的 main 分支。';
}
function settings(publish) {
  el('settingsTitle').textContent = publish ? '确认发布到博客' : '文章设置';
  el('later').textContent = publish ? '返回编辑' : '完成';
  el('confirmPublish').hidden = !publish;
  if (publish) confirmation();
  else el('confirmText').textContent = '设置会随草稿保存在本机。发布后保留原网址。';
  modal('metadata');
  el('metadata').querySelector('.settings-fields').scrollTop = 0;
}
el('settingsButton').onclick = () => settings(false);
el('publish').onclick = () => {
  if (!draft.title.trim() || !draft.body.trim()) return toast('请先填写文章标题和正文。');
  settings(true);
};

function sent(message) {
  notice(message + ' GitHub Pages 构建完成后会更新博客。',
    'https://github.com/tita-agent/tita-agent.github.io/actions');
}

el('confirmPublish').onclick = () => action(el('confirmPublish'),async () => {
  if (!draft.path) {
    if (!draft.date || !el('date').validity.valid || draft.date > today()) throw new Error('请选择今天或更早的日期。');
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slugOf(draft))) throw new Error('网址短名请用小写英文、数字和连字符。');
  }
  if (draft.cover && !localImage(draft.cover)) throw new Error('封面请使用以 /assets/ 开头的站内图片路径。');
  if (draft.layout === 'heelside' && !/{%\s*include\s+duck-stance\.html\s*%}/.test(draft.body)) {
    throw new Error('请保留八字站姿图的 include 标记。');
  }
  const path = filename(draft);
  const images = attached(draft);
  const fields = el('metadata').querySelectorAll('input,textarea,select,button');
  fields.forEach(input => { input.disabled = true; });
  try {
    el('confirmPublish').textContent = '正在提交…';
    await save();
    await github.commit({path, sha:draft.sha, text:encode(draft), images});
    let message = '文章已提交。';
    try {
      await forgetDraft(draft.id);
      drafts = drafts.filter(d => d.id !== draft.id);
    } catch { message += '本机旧草稿未清除。'; }
    const row = {path,title:draft.title,...classification(draft),date:draft.date,cover:draft.cover,
      images:images.filter(i => i.path === draft.cover),
      url:'/posts/' + slugOf(draft) + '/', pending:true};
    articles = [row, ...articles.filter(p => p.path !== path)];
    el('metadata').close();
    exitEditor();
    sent(message);
  } finally {
    fields.forEach(input => { input.disabled = false; });
    if (!closed) el('confirmPublish').textContent = '确认发布';
  }
});

// Revoked or expired credentials end the session. Network interruptions
// leave already-open work intact, and GitHub authorizes every write.
async function checkAccess() {
  if (checking || closed || document.hidden || Date.now() - lastCheck < 60000) return;
  checking = true;
  try {
    await github.revalidate();
    lastCheck = Date.now();
  } catch {
    // github.request ends the session on rejected credentials.
  } finally { checking = false; }
}

export async function start() {
  checkTimer = setInterval(checkAccess, 300000);
  document.addEventListener('visibilitychange', checkAccess);
  try {
    drafts = (await listDrafts()).sort((a,b) => b.updated - a.updated);
  } catch {
    if (!closed) notice('无法打开本机草稿库，请允许浏览器使用站点存储，或先导出正文。');
  }
  if (closed) return;
  try {
    await syncFiles();
  } catch (e) {
    if (!closed) notice(e.message || '未能获取文章列表，请稍后刷新。');
  }
  renderLibrary();
}

export async function close() {
  closed = true;
  clearInterval(checkTimer);
  clearTimeout(previewTimer);
  clearTimeout(toastTimer);
  clearURLs();
  try { await save(); }
  catch { /* Storage problems must not prevent signing out. */ }
  draft = null;
  articles = drafts = [];
}
