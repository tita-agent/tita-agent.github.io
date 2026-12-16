import * as github from './github.js';

const entry = document.getElementById('entry');
const workspace = document.getElementById('workspace');
const form = document.getElementById('connect');
const input = document.getElementById('access');
const submit = document.getElementById('connectButton');
const problem = document.getElementById('loginError');
let leaving = false;

function error(message) {
  problem.textContent = message;
  problem.hidden = false;
}

function clearPage() {
  input.value = '';
  workspace.hidden = true;
  workspace.replaceChildren();
}

// Never restore the editor, its form values or credentials via back/forward.
window.addEventListener('pagehide', () => {
  leaving = true;
  clearPage();
  github.disconnect();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});

if (window.top !== window.self) {
  document.body.textContent = '请在独立标签页中打开写作后台。';
} else if (!window.isSecureContext) {
  error('请通过 HTTPS 打开写作后台。');
} else {
  submit.disabled = input.disabled = false;
}

form.onsubmit = async event => {
  event.preventDefault();
  if (submit.disabled || leaving) return;
  submit.disabled = input.disabled = true;
  submit.textContent = '正在验证 GitHub 权限…';
  problem.hidden = true;
  try {
    const attempt = github.connect(input.value.trim());
    input.value = '';
    await attempt;
    if (leaving) return github.disconnect();

    // Neither editor markup nor the draft store is loaded before authorization.
    const editor = await import('./app.js');
    if (leaving) return;
    github.currentUser();
    github.sessionEvents.addEventListener('end', async () => {
      if (leaving) return;
      clearPage();
      try { await editor.close(); }
      finally { location.reload(); }
    }, {once:true});
    entry.hidden = true;
    workspace.hidden = false;
    document.title = '写作后台 · Tita Blog';
    editor.start();
  } catch (e) {
    github.disconnect();
    clearPage();
    error(e.message || '登录失败，请稍后重试。');
    submit.textContent = '登录本站编辑器';
    submit.disabled = input.disabled = false;
    input.focus();
  }
};
