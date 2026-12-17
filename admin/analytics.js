import {currentUser, readAnalytics, publishAnalytics} from './github.js';
import {parseReport, monthRange, recentMonths, mergeViews, totals} from './report.js';

const format = n => Number.isFinite(n) ? n.toLocaleString('zh-CN') : '—';
const label = month => month.slice(0, 4) + ' 年 ' + Number(month.slice(5)) + ' 月';
const outward = '<svg class="icon" aria-hidden="true"><use href="#external"/></svg>';
const template = `
  <button class="plain" id="statsBack"><svg class="icon" aria-hidden="true"><use href="#left"/></svg>文章管理</button>
  <div class="heading">
    <h1 tabindex="-1">阅读统计</h1>
    <div id="statsTools" hidden>
      <select id="statsMonth" aria-label="统计月份"></select>
      <button class="button main" id="importToggle" aria-controls="importPanel">导入报表</button>
    </div>
  </div>
  <p id="statsMessage" role="status" hidden></p>
  <section class="stats-panel setup" id="binding" hidden>
    <h2>连接 Umami Cloud</h2>
    <p>在 <a class="text" href="https://cloud.umami.is/login" target="_blank" rel="noopener noreferrer">Umami Cloud ↗</a> 添加网站 <strong>tita-agent.github.io</strong>。打开网站设置，复制 Tracking code 中的 data-website-id。</p>
    <label for="siteIdentifier">Website ID</label>
    <div class="bind-row">
      <input id="siteIdentifier" type="text" placeholder="粘贴公开的站点 ID" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="36">
      <button class="button main" id="bindSite">绑定并启用</button>
    </div>
    <small>站点 ID 会随博客公开。请勿输入密码、API 密钥或分享链接。</small>
  </section>
  <div id="dashboard" hidden>
    <section class="stats-panel" id="importPanel" hidden>
      <div class="import-row">
        <div><h2 id="importTitle"></h2>
          <p>打开 Umami 的 Breakdown，保留默认的 Path（路径）分组，下载 breakdown.csv。</p>
          <p>按北京时间分月。重复导入会替换该月对应文章的次数，未匹配的文章保持原值。</p>
        </div>
        <div class="import-buttons">
          <a class="button" id="downloadReport" target="_blank" rel="noopener noreferrer">打开报表 ${outward}</a>
          <button class="button" id="pickReport">选择 CSV</button>
          <input type="file" accept=".csv,text/csv" id="reportFile" hidden>
        </div>
      </div>
      <div id="confirmBox" hidden>
        <p id="previewNote"></p>
        <label><input type="checkbox" id="correctMonth"> <span id="checkMonth"></span></label>
        <div class="import-buttons">
          <button id="discardReport" class="button">取消预览</button>
          <button id="publishViews" class="button main" disabled>确认发布阅读次数</button>
        </div>
      </div>
    </section>
    <div class="stats-panel stats-list">
      <div class="stats-summary">
        <div><small>本月阅读</small><strong id="periodTotal"></strong></div>
        <div><small>累计阅读</small><strong id="allTotal"></strong></div>
        <div><small>本月有阅读的文章</small><strong id="activePosts"></strong></div>
        <p id="asOf"></p>
      </div>
      <div class="stats-head" aria-hidden="true"><span>文章</span><span>本月阅读</span><span>独立访客</span><span>累计阅读</span><span></span></div>
      <div id="reportRows"></div>
    </div>
    <p class="stats-foot">点击文章查看月度趋势和访问明细。阅读按页面浏览次数（PV）统计，同一访客可以阅读多次。横线表示暂无数据。</p>
    <p class="stats-foot">每月阅读次数会发布到公开仓库。访客、访问时长等明细只保留在此浏览器，可重新导入或登录 Umami 查看。<button class="text" id="clearDetails">清除本机明细</button></p>
  </div>
  <template id="statsArticle">
    <details class="stats-post">
      <summary>
        <span class="report-name"></span>
        <span class="report-value"><small>本月阅读</small><b></b></span>
        <span class="report-value"><small>独立访客</small><b></b></span>
        <span class="report-value"><small>累计阅读</small><b></b></span>
        <svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="post-report">
        <div><h3>月度阅读趋势</h3><div class="monthly-bars"></div></div>
        <div><h3>本月访问明细</h3>
          <dl><dt>访问次数</dt><dd></dd><dt>平均访问时长</dt><dd></dd><dt>跳出率</dt><dd></dd></dl>
          <a target="_blank" class="text" rel="noopener noreferrer">在 Umami 查看来源、设备和趋势 ${outward}</a>
        </div>
      </div>
    </details>
  </template>`;

function renderRows(container, posts, months, period, details, site) {
  const rows = container.querySelector('#reportRows');
  rows.replaceChildren();
  const values = months[period]?.views || {};
  const sorted = [...posts].sort((a, b) => (values[b.path] ?? -1) - (values[a.path] ?? -1));
  for (const {path, title} of sorted) {
    const item = container.querySelector('#statsArticle').content.firstElementChild.cloneNode(true);
    item.querySelector('.report-name').textContent = title;
    const stats = details[path] || {};
    const counts = [values[path], stats.visitors, totals(months, path)];
    item.querySelectorAll('.report-value b').forEach((cell, i) => { cell.textContent = format(counts[i]); });
    const metrics = item.querySelectorAll('dd');
    metrics[0].textContent = format(stats.visits);
    const seconds = Math.round(stats.totaltime / stats.visits);
    metrics[1].textContent = Number.isFinite(seconds)
      ? (seconds >= 60 ? Math.floor(seconds / 60) + ' 分 ' : '') + (seconds % 60) + ' 秒' : '—';
    metrics[2].textContent = stats.visits && stats.bounces != null
      ? (100 * stats.bounces / stats.visits).toFixed(1) + '%' : '—';
    const date = monthRange(period);
    item.querySelector('a').href = site + '?' + new URLSearchParams({date, path: 'eq.' + path});
    const periods = recentMonths(Date.parse(period + '-15T00:00:00Z')).reverse();
    const peak = Math.max(1, ...periods.map(key => months[key]?.views[path] ?? 0));
    for (const key of periods) {
      const n = months[key]?.views[path];
      const line = document.createElement('div');
      const bar = document.createElement('progress');
      bar.max = peak;
      bar.value = n ?? 0;
      bar.setAttribute('aria-hidden', 'true');
      const number = document.createElement('span');
      number.textContent = format(n);
      line.append(key, bar, number);
      item.querySelector('.monthly-bars').append(line);
    }
    rows.append(item);
  }
}

export async function openAnalytics(root, library) {
  let [{sha, config}, posts] = await Promise.all([
    readAnalytics(),
    fetch('/admin/posts.json', {cache: 'no-store'}).then(r => {
      if (!r.ok) throw new Error('无法读取已发布的文章。');
      return r.json();
    })
  ]);
  const user = currentUser();
  const months = config.months;
  const recent = recentMonths();
  const keys = [...new Set([...recent, ...Object.keys(months)])].sort().reverse();
  let draft = null;
  let details = {};
  root.innerHTML = template;
  const el = id => root.querySelector('#' + id);
  const select = el('statsMonth');
  keys.forEach(key => select.add(new Option(label(key), key)));
  library.hidden = true;
  root.hidden = false;
  document.title = '阅读统计 · Tita Blog';
  root.querySelector('h1').focus({preventScroll:true});
  window.scrollTo({top:0, behavior:'instant'});

  function message(text = '', error = false) {
    el('statsMessage').hidden = !text;
    el('statsMessage').classList.toggle('error', error);
    el('statsMessage').textContent = text;
  }
  function cacheKey(month) {
    return ['tita.stats', user.id, config.websiteId, month].join('.');
  }
  function site() { return 'https://cloud.umami.is/websites/' + config.websiteId; }
  function importPanel(show) {
    el('importPanel').hidden = !show;
    el('importToggle').setAttribute('aria-expanded', String(show));
    el('importToggle').textContent = show ? '收起导入' : '导入报表';
  }
  function render() {
    const period = select.value;
    const source = months[period];
    const data = draft ? {...months, [period]: {views:mergeViews(source?.views, draft.rows)}} : months;
    const views = data[period]?.views;
    const active = posts.filter(p => views?.[p.path] > 0);
    const sum = values => values.some(Number.isFinite)
      ? values.reduce((v, n) => v + (n ?? 0), 0) : null;
    el('periodTotal').textContent = format(sum(posts.map(p => views?.[p.path])));
    el('allTotal').textContent = format(sum(posts.map(p => totals(data, p.path))));
    el('activePosts').textContent = views ? active.length + ' / ' + posts.length : '—';
    el('asOf').textContent = draft ? '导入预览 · 尚未发布' : source
      ? '上次导入 ' + new Date(source.updatedAt).toLocaleString('zh-CN', {timeZone:'Asia/Shanghai', dateStyle:'short', timeStyle:'short'})
      : '这个月还没有导入报表';
    el('confirmBox').hidden = !draft;
    select.disabled = el('importToggle').disabled = Boolean(draft);
    el('correctMonth').checked = false;
    el('publishViews').disabled = true;
    if (draft) {
      const rows = Object.entries(draft.rows);
      const decreased = rows.filter(([path, row]) => source?.views[path] > row.views).length;
      el('previewNote').textContent = '已匹配 ' + rows.length + ' 篇，跳过 ' + draft.skipped + ' 条其他路径。'
        + (decreased ? '有 ' + decreased + ' 篇阅读次数减少，请核对日期范围。' : '');
      el('checkMonth').textContent = '确认报表月份为 ' + label(period) + '，下方预览无误';
    }
    renderRows(root, posts, data, period, {...details, ...draft?.rows}, site());
  }
  function loadPeriod() {
    const period = select.value;
    const canImport = recent.includes(period);
    draft = null;
    details = {};
    try {
      const saved = JSON.parse(localStorage.getItem(cacheKey(period)));
      if (saved && saved.updatedAt === months[period]?.updatedAt) details = saved.rows;
    } catch {}
    el('importToggle').hidden = !canImport;
    importPanel(canImport && !months[period]);
    el('importTitle').textContent = '导入 ' + label(period) + ' 的阅读数据';
    const reportLink = el('downloadReport');
    const updateUrl = () => { reportLink.href = site() + '/breakdown?date=' + monthRange(period); };
    updateUrl();
    reportLink.onclick = updateUrl;
    render();
  }
  function show() {
    el('binding').hidden = Boolean(config.websiteId);
    el('dashboard').hidden = el('statsTools').hidden = !config.websiteId;
    if (config.websiteId) loadPeriod();
  }
  async function submit(button, work) {
    const original = button.textContent;
    const controls = [...root.querySelectorAll('input,button,select')].filter(control => !control.disabled);
    controls.forEach(control => {control.disabled = true;});
    button.textContent = '处理中…';
    message();
    try {
      await work();
    } catch (error) {
      message(error.message, true);
    } finally {
      controls.forEach(control => {control.disabled = false;});
      button.textContent = original;
      if (config.websiteId) render();
    }
  }

  el('statsBack').onclick = () => {
    root.hidden = true;
    root.replaceChildren();
    library.hidden = false;
    document.title = '写作后台 · Tita Blog';
    document.getElementById('readership').focus();
  };
  el('bindSite').onclick = () => submit(el('bindSite'), async () => {
    const websiteId = el('siteIdentifier').value.trim().toLowerCase();
    if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(websiteId)) {
      throw new Error('请只粘贴 Tracking code 中的 36 位 Website ID。');
    }
    sha = await publishAnalytics(sha, {websiteId, months});
    config.websiteId = websiteId;
    show();
    message('站点 ID 已提交。GitHub Pages 构建完成后，新访问会开始计入 Umami。');
  });
  select.onchange = () => { message(); loadPeriod(); };
  el('importToggle').onclick = () => importPanel(el('importPanel').hidden);
  el('pickReport').onclick = () => el('reportFile').click();
  el('reportFile').onchange = () => {
    const file = el('reportFile').files[0];
    if (!file) return;
    el('reportFile').value = '';
    submit(el('pickReport'), async () => {
      draft = null;
      if (file.size > 2000000 || !/\.csv$/i.test(file.name)) throw new Error('请选择小于 2 MB 的 CSV 报表。');
      draft = parseReport(await file.text(), posts);
    });
  };
  el('discardReport').onclick = () => { message(); draft = null; render(); };
  el('correctMonth').onchange = () => { el('publishViews').disabled = !el('correctMonth').checked; };
  el('publishViews').onclick = () => {
    if (!draft || !el('correctMonth').checked) return;
    const period = select.value;
    submit(el('publishViews'), async () => {
      const previous = months[period]?.views;
      const views = mergeViews(previous, draft.rows);
      const changed = Object.keys(views).some(path => views[path] !== previous?.[path]);
      if (changed) {
        const report = {views, updatedAt: new Date().toISOString()};
        sha = await publishAnalytics(sha, {websiteId:config.websiteId, months:{...months, [period]:report}});
        months[period] = report;
      }
      Object.assign(details, draft.rows);
      let note = changed ? '阅读次数已提交，GitHub Pages 构建完成后生效。' : '本月的阅读次数没有变化，已更新本机明细。';
      try {
        localStorage.setItem(cacheKey(period), JSON.stringify({updatedAt:months[period].updatedAt, rows:details}));
      } catch { note += '浏览器未能保存访问明细，关闭后需重新导入。'; }
      draft = null;
      importPanel(false);
      message(note);
    });
  };
  el('clearDetails').onclick = () => {
    try {
      keys.forEach(month => localStorage.removeItem(cacheKey(month)));
      details = {};
      render();
      message('当前账号的本机明细已清除。公开的阅读次数保持不变。');
    } catch { message('无法清除本机明细，请检查浏览器存储权限。', true); }
  };
  show();
}
