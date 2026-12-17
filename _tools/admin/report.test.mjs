import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseReport, mergeViews, monthRange, recentMonths, totals} from '../../admin/report.js';

const path = '/posts/hello-world/';
const posts = [{path}];
const header = 'views,visitors,visits,bounces,totaltime,path';
test('Breakdown reads PV, skips unrelated paths, handles quoted CSV and a UTF-8 BOM', () => {
  const result = parseReport('\ufeff' + header + '\r\n23,4,7,2,15.4,"' + path + '"\r\n29,9,11,0,0,/admin/', posts);
  assert.deepEqual(result, {skipped:1, rows:{[path]:{views:23, visitors:4, visits:7, bounces:2, totaltime:15.4}}});
});
test('expanded paths have real PV and no time or bounce metrics', () => {
  const {rows} = parseReport('name,pageviews,visitors,visits,bounces,totaltime\n' + path + ',12,7,8,0,0', posts);
  assert.deepEqual(rows[path], {views:12, visitors:7, visits:8});
});
test('reject invalid numbers, duplicate paths, extra dimensions and visitor-only data', () => {
  for (const csv of ['x,y\n' + path + ',12', 'path,views\n' + path + ',-7', 'path,views\n' + path + ',1.1',
      'path,views\n' + path + ',1\n' + path + ',2', 'path,views,country\n' + path + ',6,US',
      'path,views\n' + path + ',=42', 'path,views\n/not-an-article,42']) {
    assert.throws(() => parseReport(csv, posts));
  }
});
test('a new report replaces just matched articles and repeated imports are idempotent', () => {
  const previous = {[path]:12, '/posts/other/':6};
  const report = {[path]:{views:21, visitors:7}};
  const views = mergeViews(previous, report);
  assert.deepEqual(views, {[path]:21, '/posts/other/':6});
  assert.deepEqual(mergeViews(views, report), views);
  assert.equal(totals({a:{views:previous}, b:{views}},path), 33);
  assert.equal(totals({},path),null);
  assert.equal(totals({m:{views:{[path]:0}}},path),0);
});
test('Shanghai month boundaries cover adjacent months without overlap', () => {
  const end=Date.parse('2026-12-31T16:00:00Z');
  assert.equal(recentMonths(end)[0],'2027-01');
  assert.equal(recentMonths(end-1)[0],'2026-12');
  assert.equal(monthRange('2026-12', end), 'range:' + Date.parse('2026-11-30T16:00:00Z') + ':' + (end-1));
  assert.equal(monthRange('2027-01', end+20), 'range:' + end + ':' + (end+20));
});
