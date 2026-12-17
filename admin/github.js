// Credentials are held only by this module. Requests never follow redirects.
const root = 'https://api.github.com';
const repo = '/repos/tita-agent/tita-agent.github.io';
const branch = 'main';
const postFile = /^_posts\/(\d{4}-\d{2}-\d{2})-([^/\\?#\x00-\x1f]+)\.md$/;
const assetFile = /^assets\/uploads\/[a-f\d-]{36}\.(jpg|png|webp|gif)$/;
let key = '';
let account = null;
export const sessionEvents = new EventTarget();

export function currentUser() {
  if (!account) throw new Error('请先登录写作后台。');
  return account;
}

export function disconnect() {
  key = '';
  if (!account) return;
  account = null;
  sessionEvents.dispatchEvent(new Event('end'));
}

async function request(path, {method = 'GET', data, token = key} = {}) {
  if (!token) throw new Error('请先登录写作后台。');
  const headers = { Accept: 'application/vnd.github+json', Authorization:'Bearer ' + token };
  if (data) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(root + path, {
      headers, method, credentials: 'omit', cache: 'no-store', redirect: 'error',
      referrerPolicy: 'no-referrer', body: data ? JSON.stringify(data) : undefined,
      signal: AbortSignal.timeout(30000)
    });
  } catch {
    throw new Error('无法连接 GitHub。请检查网络，重新提交前先确认仓库版本。');
  }
  if (!response.ok) {
    const status = response.status;
    if (token === key && (status === 401 || status === 403 || (status === 404 && path === repo))) disconnect();
    if (response.headers.get('X-RateLimit-Remaining') === '0') throw new Error('GitHub 请求次数已用完，请稍后再试。');
    if (status === 401) throw new Error('GitHub 连接失效，请检查令牌或重新连接。');
    if (status === 403) throw new Error('GitHub 拒绝了操作，请检查该仓库的 Contents 读写权限。');
    if (status === 404) throw new Error('未找到文章或仓库，请刷新列表并检查授权范围。');
    if (status === 409 || status === 422) throw new Error('提交未完成。请检查分支权限及文章是否已被其他人更新。');
    throw new Error('GitHub 操作失败（' + status + '），请稍后再试。');
  }
  return response.json();
}

function canWrite(project) {
  return project.id === 1497581845 && project.permissions?.push === true;
}

export async function connect(token) {
  if (account) throw new Error('切换账号前请先退出登录。');
  if (!/^github_pat_[A-Za-z0-9_]+$/.test(token)) throw new Error('请使用 GitHub 细粒度个人访问令牌。');
  const user = await request('/user', {token});
  if (!Number.isSafeInteger(user.id) || !user.login) throw new Error('无法确认 GitHub 身份。');
  const project = await request(repo, {token});
  if (!canWrite(project)) throw new Error('该 GitHub 账号没有博客仓库的写入权限。');
  account = Object.freeze({id:user.id, login:user.login, owner:user.id === project.owner?.id});
  key = token;
}

export async function revalidate() {
  const previous = currentUser();
  const project = await request(repo);
  if (account === previous && !canWrite(project)) disconnect();
}

function fileParts(path) {
  const match = postFile.exec(path);
  if (!match || match[2] === '..' || match[2] === '.') throw new Error('文章文件名无效。');
  return {date:match[1], slug:match[2]};
}

export async function readPost(path) {
  const fields = fileParts(path);
  const file = await request(repo + '/contents/_posts/' + encodeURIComponent(path.slice(7)) + '?ref=' + branch);
  if (file.encoding !== 'base64' || !file.content || file.path !== path) throw new Error('无法读取文章源文件。');
  const bytes = Uint8Array.from(atob(file.content), char => char.charCodeAt(0));
  return { ...fields, path, sha:file.sha, text:new TextDecoder('utf-8',{fatal:true}).decode(bytes) };
}

// Pin reads to a single head commit. Unrelated edits already on main are retained.
async function snapshot() {
  const head = await request(repo + '/commits/' + branch);
  const parent = head.sha;
  const tree = await request(repo + '/git/trees/' + head.commit.tree.sha + '?recursive=1');
  if (tree.truncated) throw new Error('仓库目录不完整。为保护现有文章，已停止操作。');
  const entries = new Map(tree.tree.filter(item => item.type === 'blob').map(item => [item.path, item.sha]));
  return { parent, tree:tree.sha, entries };
}

export async function listFiles() {
  const {entries} = await snapshot();
  return [...entries.keys()].filter(path => postFile.test(path)).map(path => ({path, ...fileParts(path)}));
}

async function upload(path, blob) {
  const filename = path.slice(1);
  if (!assetFile.test(filename)) throw new Error('图片路径有误，请重新选择图片。');
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let start=0; start<bytes.length; start+=8192) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 8192));
  }
  const result = await request(repo + '/git/blobs', {
    method:'POST', data:{content:btoa(binary), encoding:'base64'}
  });
  return {path:filename, mode:'100644', type:'blob', sha:result.sha};
}

// One tree + one fast-forward update publishes an article and its media together.
// A changed post or a concurrent branch update must never be overwritten.
export async function commit({path, sha, text, images = []}) {
  currentUser();
  const {slug} = fileParts(path);
  const remove = text === null;
  const base = await snapshot();
  if (sha) {
    if (base.entries.get(path) !== sha) throw new Error('远端文章已更改或移除。请先导出本机草稿，再读取新版合并。');
  } else {
    if (remove) throw new Error('不能删除没有版本信息的文章。');
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error('请使用小写英文、数字和连字符作为网址短名。');
    for (const name of base.entries.keys()) {
      if (postFile.exec(name)?.[2].toLowerCase() === slug) throw new Error('这个网址短名已在使用，请更换。');
    }
  }
  const changes = [{path, mode:'100644', type:'blob', ...(remove ? {sha:null} : {content:text})}];
  if (!remove) {
    for (const image of images) {
      if (base.entries.has(image.path.slice(1))) throw new Error('图片已存在，请重新选择图片。');
      changes.push(await upload(image.path, image.blob));
    }
  }
  const tree = await request(repo + '/git/trees', {
    method:'POST', data:{base_tree:base.tree, tree:changes}
  });
  if (tree.sha === base.tree) throw new Error('文章与线上版本相同，无需再次发布。');
  const change = await request(repo + '/git/commits', {
    method:'POST', data:{
      message: (remove ? '删除文章 ' : sha ? '更新文章 ' : '发布文章 ') + slug,
      tree:tree.sha, parents:[base.parent]
    }
  });
  await request(repo + '/git/refs/heads/' + branch, {
    method:'PATCH', data:{sha:change.sha, force:false}
  });
  return change.sha;
}

// This file is public. Only the site ID and per-article view counts belong here.
const analyticsPath = '_data/umami.json';
export async function readAnalytics() {
  const file = await request(repo + '/contents/' + analyticsPath + '?ref=' + branch);
  if (file.path !== analyticsPath || file.encoding !== 'base64' || !file.sha) {
    throw new Error('无法读取 Umami 配置。');
  }
  const bytes = Uint8Array.from(atob(file.content), c => c.charCodeAt(0));
  return { sha: file.sha, config: JSON.parse(new TextDecoder().decode(bytes)) };
}

export async function publishAnalytics(sha, {websiteId, months}) {
  currentUser();
  if (!sha || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(websiteId)) {
    throw new Error('请检查 Umami Website ID。');
  }
  const reports = {};
  for (const [month, {updatedAt, views}] of Object.entries(months)) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('统计月份无效。');
    const counts = {};
    for (const [path, count] of Object.entries(views)) {
      if (!/^\/posts\/[a-z0-9-]+\/$/.test(path) || !Number.isSafeInteger(count) || count < 0) {
        throw new Error('文章路径或阅读次数无效。');
      }
      counts[path] = count;
    }
    reports[month] = {updatedAt: new Date(updatedAt).toISOString(), views: counts};
  }
  const content = JSON.stringify({websiteId, months: reports}, null, 2) + '\n';
  // Contents API rejects stale revisions, including concurrent report imports.
  const result = await request(repo + '/contents/' + analyticsPath, {
    method: 'PUT',
    data: {branch, sha, message: '更新博客 Umami 阅读统计', content: btoa(content)}
  });
  return result.content.sha;
}
