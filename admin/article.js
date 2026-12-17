import { isMap, parseDocument, marked, purify } from './vendor.js';
import { currentUser } from './github.js';

// Keep the original YAML document, including custom layouts and unrecognized keys.
const keys = ['title','description','cover','category','kind','status','series'];

export function tagList(value) {
  const tags = Array.isArray(value) ? value : String(value ?? '').split(/[,，、]/);
  return [...new Set(tags.map(tag => String(tag).trim().replace(/^#\s*/, '')).filter(Boolean))];
}

export function decode(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source.text);
  if (!match) throw new Error('没有找到文章头部的 YAML 信息，请在 GitHub 检查源文件。');
  const meta = parseDocument(match[1]);
  if (meta.errors.length || !isMap(meta.contents)) throw new Error('文章头部格式异常，已停止编辑以保护内容。');
  const fields = {};
  for (const name of keys) {
    const value = meta.get(name);
    if (value != null && typeof value === 'object') throw new Error('该文章的元数据格式需要在 GitHub 中编辑。');
    fields[name] = String(value ?? '');
  }
  // Jekyll treats legacy "tag" as one label and a scalar "tags" as a word list.
  const legacy = meta.get('tag');
  const raw = meta.get('tags') ?? [];
  const tags = legacy != null ? [legacy] : typeof raw === 'string' ? raw.split(/\s+/) : raw.toJSON?.() ?? raw;
  if (!Array.isArray(tags) || tags.some(tag => !['string', 'number'].includes(typeof tag))) {
    throw new Error('标签格式异常，请在 GitHub 中检查文章头部。');
  }
  return {
    ...fields, tags:tags.join('，'), updateNote:'', id:source.path, path:source.path, date:source.date, slug:source.slug,
    sha:source.sha, header:match[1], body:source.text.slice(match[0].length).replace(/^\r?\n/, ''),
    layout:meta.get('layout') || 'post', images:[]
  };
}

export function encode(draft) {
  const meta = parseDocument(draft.header || '{}');
  meta.contents.flow = false;
  for (const name of keys) {
    const value = (draft[name] ?? '').trim();
    if (value) meta.set(name, value);
    else meta.delete(name);
  }
  const tags = tagList(draft.tags ?? draft.tag);
  meta.delete('tag');
  if (tags.length) meta.set('tags', tags);
  else meta.delete('tags');
  const note = draft.updateNote?.trim();
  if (note) {
    const previous = meta.get('updates');
    const entry = {date:today(), note};
    if (previous == null) meta.set('updates', [entry]);
    else {
      if (!Array.isArray(previous.toJSON?.())) throw new Error('请在 GitHub 中检查文章的更新记录格式。');
      previous.items.unshift(meta.createNode(entry));
    }
  }
  if (meta.get('published') === false) meta.set('published', true);
  return '---\n' + meta.toString({lineWidth:0}) + '---\n\n' + draft.body.trimEnd() + '\n';
}

export function today() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'
  }).format(new Date());
}

export function newDraft() {
  const id = crypto.randomUUID();
  return {id, date:today(), slug:'', title:'', description:'', category:'', kind:'', tags:'',
    series:'', status:'', updateNote:'', cover:'', body:'', images:[]};
}

export function slugOf(draft) {
  if (draft.slug) return draft.slug;
  const simple = draft.title.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return simple.slice(0,60).replace(/-$/,'') || 'post-' + draft.id.slice(0,8);
}

export function filename(draft) {
  return draft.path || '_posts/' + draft.date + '-' + slugOf(draft) + '.md';
}

export function localImage(src) {
  if (!src || !src.startsWith('/assets/') || /[\\?#\x00-\x1f]/.test(src)) return false;
  try {
    return new URL(src, location.origin).pathname.startsWith('/assets/');
  } catch { return false; }
}

// Reject raw HTML before even parsing it in the browser. Only generated
// Markdown markup goes through the allowlist. The source remains untouched.
const renderer = new marked.Renderer();
renderer.html = () => '[HTML 片段]';
const renderImage = renderer.image.bind(renderer);
renderer.image = token => localImage(token.href) ? renderImage(token) : '[外部图片未加载]';
export function preview(markdown, imageURL) {
  const body = markdown.replace(/{%\s*include\s+duck-stance\.html\s*%}/g, '> 八字站姿交互图将在文章页显示。');
  const html = marked.parse(body, { renderer, async:false, gfm:true });
  const fragment = purify.sanitize(html, {
    RETURN_DOM_FRAGMENT:true, ALLOW_DATA_ATTR:false, ALLOW_ARIA_ATTR:false,
    ALLOWED_TAGS:['h1','h2','h3','h4','h5','h6','p','br','hr','b','strong','em','i','del','s',
      'a','img','pre','code','ul','ol','li','blockquote','table','tbody','thead','tr','th','td','sup','sub'],
    ALLOWED_ATTR:['href','title','src','alt','start']
  });
  fragment.querySelectorAll('a').forEach(link => {
    if (!/^https?:$/.test(link.protocol)) link.removeAttribute('href');
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
  for (const img of fragment.querySelectorAll('img')) {
    const src = img.getAttribute('src');
    if (!localImage(src)) img.replaceWith(document.createTextNode('[外部图片未加载]'));
    else img.src = imageURL(src);
  }
  return fragment;
}

export async function attachment(file) {
  const allowed = {'image/jpeg':'jpg','image/webp':'webp','image/png':'png','image/gif':'gif'};
  const ext = allowed[file.type];
  if (!ext || !file.size || file.size > 5 * 1024 * 1024) throw new Error('请选择 5 MB 以内的 JPG、PNG、WebP 或 GIF 图片。');
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    if (image.naturalWidth * image.naturalHeight > 40000000) throw new Error();
  } catch {
    throw new Error('图片损坏或尺寸过大，请选择其他图片。');
  } finally { URL.revokeObjectURL(url); }
  return {path:'/assets/uploads/' + crypto.randomUUID() + '.' + ext, blob:file};
}

export function attached(draft) {
  return draft.images.filter(img => draft.body.includes(img.path) || draft.cover === img.path);
}

// Drafts include pending image blobs so reloads don't turn them into broken links.
let database;
async function store(mode, action) {
  if (!database) {
    // Preserve the existing browser's drafts for the repository owner only.
    const user = currentUser();
    const name = user.owner ? 'tita-writing' : 'tita-writing-' + user.id;
    database = await new Promise((resolve,reject) => {
      const r = indexedDB.open(name,1);
      r.onupgradeneeded = () => r.result.createObjectStore('drafts',{keyPath:'id'});
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  return new Promise((resolve,reject) => {
    const tx = database.transaction('drafts', mode);
    const request = action(tx.objectStore('drafts'));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}
export const listDrafts = () => store('readonly', s => s.getAll());
export const saveDraft = draft => store('readwrite', s => s.put(draft));
export const forgetDraft = id => store('readwrite', s => s.delete(id));
