// Umami Cloud v3. The overview ZIP's x,y pairs count visitors, not views.
// Breakdown with only Path selected gives visits, bounces and duration as well.
function csvRow(line) {
  const cells = [];
  const cell = /(?:^|,)(?:"((?:[^"]|"")*)"|([^",]*))(?=,|$)/gy;
  let end = 0, match;
  while ((match = cell.exec(line)) && cell.lastIndex > end) {
    cells.push((match[1]?.replaceAll('""', '"') ?? match[2]).trim());
    end = cell.lastIndex;
  }
  if (end !== line.length) throw new Error('CSV 格式有误，请直接使用 Umami 导出的原文件。');
  return cells;
}

function count(value, field, line) {
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new Error('第 ' + line + ' 行的 ' + field + ' 需要是非负整数。');
  }
  return Number(value);
}

export function parseReport(text, posts) {
  const lines = text.trim().split(/\r\n?|\n/);
  const columns = csvRow(lines.shift()).map(s => s.toLowerCase());
  const breakdown = columns.includes('path');
  const key = breakdown ? 'path' : 'name';
  const pv = columns.includes('pageviews') ? 'pageviews' : 'views';
  const allowed = [key, pv, 'visitors', 'visits', 'bounces', 'totaltime'];
  if (!columns.includes(key) || !columns.includes(pv) || columns.some(s => !allowed.includes(s)) ||
      new Set(columns).size !== columns.length) {
    throw new Error('请下载按路径分组的 breakdown.csv 或页面明细 path.csv。普通 pages.csv 只有访客数，不能用作阅读次数。');
  }
  const published = new Set(posts.map(p => p.path));
  const rows = {};
  let skipped = 0;
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue;
    const cells = csvRow(line);
    const n = index + 2;
    if (cells.length !== columns.length) throw new Error('第 ' + n + ' 行的列数有误。');
    const get = name => cells[columns.indexOf(name)];
    const path = get(key).replace(/\/$/, '') + '/';
    if (!published.has(path)) { skipped++; continue; }
    if (rows[path]) throw new Error('报表中有重复路径，请只选择「路径」一个分组字段。');
    const views = count(get(pv), pv, n);
    const row = {views};
    for (const field of ['visitors', 'visits']) {
      if (columns.includes(field)) row[field] = count(get(field), field, n);
    }
    // The expanded Path table supplies placeholder zeros for time and bounces.
    if (breakdown && row.visits && columns.includes('bounces') && columns.includes('totaltime')) {
      row.bounces = count(get('bounces'), 'bounces', n);
      const time = get('totaltime');
      if (!/^\d+(\.\d+)?$/.test(time) || !Number.isFinite(Number(time)) || row.bounces > row.visits) {
        throw new Error('第 ' + n + ' 行的访问时长或跳出次数有误。');
      }
      row.totaltime = Number(time);
    }
    rows[path] = row;
  }
  if (!Object.keys(rows).length) throw new Error('没有匹配到已发布的文章，请检查站点、月份和分组字段。');
  return {rows, skipped};
}

export function monthRange(month, now = Date.now()) {
  const [year, number] = month.split('-').map(Number);
  const start = Date.UTC(year, number - 1, 1, -8);
  const end = Math.min(now, Date.UTC(year, number, 1, -8) - 1);
  return 'range:' + start + ':' + end;
}

export function recentMonths(now = Date.now()) {
  const local = new Date(now + 8 * 3600000);
  return Array.from({length: 6}, (_, offset) =>
    new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - offset, 1)).toISOString().slice(0, 7)
  );
}

export function mergeViews(previous, rows) {
  const views = {...previous};
  for (const [path, item] of Object.entries(rows)) views[path] = item.views;
  return views;
}

export function totals(months, path) {
  const values = Object.values(months).map(m => m.views[path]).filter(Number.isSafeInteger);
  return values.length ? values.reduce((a, b) => a + b, 0) : null;
}
