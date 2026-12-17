"""Run against local Jekyll. All GitHub requests are intercepted, with no real token."""
import base64
import shutil
from hashlib import sha1
from pathlib import Path
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[2]
URL = 'http://127.0.0.1:4000/admin/'
REPO = '/repos/tita-agent/tita-agent.github.io'
POSTS = {str(p.relative_to(ROOT)): p.read_bytes() for p in (ROOT / '_posts').glob('*.md')}
MOCK = 'github_pat_' + 'TEST_ONLY'


def blob_id(data):
    return sha1(b'blob %d\0' % len(data) + data).hexdigest()


class GitHub:
    user = 11
    writable = False
    expired = False

    def __init__(self):
        self.paths = []
        self.unexpected = []

    def serve(self, route):
        request = route.request
        url = urlsplit(request.url)
        path = unquote(url.path)
        self.paths.append(path)
        if url.netloc == '127.0.0.1:4000' and not request.headers.get('authorization'):
            return route.continue_()
        if (url.netloc != 'api.github.com' or request.method != 'GET' or
                request.headers.get('authorization') != 'Bearer ' + MOCK):
            self.unexpected.append((request.method, url.netloc, path))
            return route.abort()
        if self.expired:
            return route.fulfill(status=401, json={})
        if path == '/user':
            result = dict(id=self.user, login='writer-' + str(self.user))
        elif path == REPO:
            result = dict(id=1497581845, owner=dict(id=11), permissions=dict(push=self.writable))
        elif path == REPO + '/commits/main':
            result = dict(sha='head', commit=dict(tree=dict(sha='base')))
        elif path == REPO + '/git/trees/base':
            result = dict(sha='base', tree=[dict(type='blob', path=k, sha=blob_id(v))
                                            for k, v in POSTS.items()])
        elif path.startswith(REPO + '/contents/_posts/'):
            name = path[len(REPO + '/contents/'):]
            data = POSTS[name]
            result = dict(encoding='base64', path=name, sha=blob_id(data),
                          content=base64.b64encode(data).decode())
        else:
            self.unexpected.append((request.method, path))
            return route.abort()
        route.fulfill(json=result)


def verify(page, github):
    def signed_out():
        expect(page.locator('#connectButton')).to_be_enabled()
        expect(page.locator('#entry')).to_be_visible()
        expect(page.locator('#library, #editor, #posts, #create, #body, #metadata')).to_have_count(0)
        expect(page.locator('#access')).to_have_value('')

    def sign_in():
        page.fill('#access', MOCK)
        page.click('#connectButton')

    def logout():
        page.click('#account')
        page.click('#logout')
        signed_out()

    page.goto(URL, wait_until='networkidle')
    signed_out()
    assert '/user' not in github.paths
    github.expired = True
    sign_in()
    expect(page.locator('#loginError')).to_contain_text('失效')
    signed_out()
    github.expired = False
    sign_in()
    expect(page.locator('#loginError')).to_contain_text('写入权限')
    signed_out()
    # No editor, article list or draft store, even when a login was rejected.
    blocked = {'/admin/app.js', '/admin/workspace.js', '/admin/article.js', '/admin/vendor.js',
               '/search.json', '/admin/posts.json', REPO + '/commits/main'}
    assert blocked.isdisjoint(github.paths)
    assert not page.evaluate('indexedDB.databases()')
    github.writable = True
    sign_in()
    expect(page.locator('.row')).to_have_count(len(POSTS))
    assert MOCK not in str(page.context.storage_state(indexed_db=True))

    for path, data in POSTS.items():
        result = page.evaluate("""async path => {
            const git = await import('/admin/github.js');
            const article = await import('/admin/article.js');
            const file = await git.readPost(path);
            const draft = article.decode(file);
            const rendered = article.encode(draft);
            const saved = article.decode({...file, text:rendered});
            for (const key of ['category','kind','tags','series','status','layout']) {
                if (saved[key] !== draft[key]) throw Error('Lost field ' + key);
            }
            return {sha: file.sha, text: file.text, rendered};
        }""", path)
        assert result['sha'] == blob_id(data) and result['text'].encode() == data
        if b'layout: heelside' in data:
            assert 'layout: heelside' in result['rendered']
            assert '{% include duck-stance.html %}' in result['rendered']

    # A legacy single label can contain spaces. Repeated exports must not duplicate updates.
    saved = page.evaluate(r"""async () => {
        const article = await import('/admin/article.js');
        const { parseDocument } = await import('/admin/vendor.js');
        const draft = article.decode({text:'---\ntag: AI 与社会\ncustom: value\nupdates:\n  - note: 旧记录\n---\n内容'});
        draft.tags += '，摄影, #摄影、C++，C#';
        draft.updateNote = '新增图片';
        article.encode(draft);
        const meta = parseDocument(article.encode(draft).split('---')[1]).toJS();
        draft.tags = '';
        const cleared = parseDocument(article.encode(draft).split('---')[1]).toJS();
        return {meta, cleared, today:article.today()};
    }""")
    assert saved['meta']['tags'] == ['AI 与社会', '摄影', 'C++', 'C#']
    assert 'tag' not in saved['meta'] and 'tags' not in saved['cleared']
    assert saved['meta']['custom'] == 'value'
    assert saved['meta']['updates'] == [dict(date=saved['today'], note='新增图片'), dict(note='旧记录')]

    page.click('#create')
    page.fill('#title', '草稿测试')
    page.fill('#body', '## 标题\n\n**预览**\n')
    expect(page.locator('#previewBody strong')).to_have_text('预览')
    page.click('#settingsButton')
    expect(page.locator('#categories option[value="潜水"]')).to_have_count(1)
    expect(page.locator('#kinds option[value="论文导读"]')).to_have_count(1)
    page.fill('#category', '摄影')
    page.fill('#kind', '技术分析')
    page.fill('#tags', '微距，水下摄影')
    page.fill('#series', '潜水摄影')
    page.select_option('#status', '长期维护')
    page.fill('#updateNote', '更新光圈说明')
    page.click('#later')
    expect(page.locator('#previewMeta')).to_contain_text('摄影 · 技术分析 · 潜水摄影 · 长期维护 · #微距 #水下摄影')
    page.locator('#body').press('Control+End')
    page.locator('#inlineFile').set_input_files(ROOT / 'assets/share.png')
    expect(page.locator('#mediaCount')).to_contain_text('1 张')
    expect(page.locator('#saved')).to_have_text('草稿已保存到本机')
    logout()
    assert '草稿测试' not in page.locator('body').inner_text()

    # A different writer must not inherit another account's browser drafts.
    github.user = 22
    sign_in()
    expect(page.locator('.row')).to_have_count(len(POSTS))
    expect(page.locator('.is-draft')).to_have_count(0)
    page.goto('http://127.0.0.1:4000/')
    page.go_back()
    signed_out()

    github.user = 11
    page.set_viewport_size({'width': 375, 'height': 812})
    sign_in()
    expect(page.locator('.is-draft')).to_have_count(1)
    page.reload()
    signed_out()
    sign_in()
    page.click('[data-filter=draft]')
    page.fill('#query', '微距')
    expect(page.locator('.is-draft')).to_have_count(1)
    page.fill('#query', '')
    page.click('.is-draft .modify')
    expect(page.locator('#title')).to_have_value('草稿测试')
    page.click('button[data-mode=preview]')
    expect(page.locator('#previewBody strong')).to_have_text('预览')
    page.wait_for_function("document.querySelector('#previewBody img')?.naturalWidth > 0")
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.click('#publish')
    expect(page.locator('#metadata')).to_be_visible()
    for key, value in dict(category='摄影', kind='技术分析', tags='微距，水下摄影',
                           series='潜水摄影', status='长期维护', updateNote='更新光圈说明').items():
        expect(page.locator('#' + key)).to_have_value(value)
    assert page.locator('#metadata').evaluate('dialog => dialog.scrollWidth <= dialog.clientWidth')
    expect(page.locator('#confirmText')).to_be_in_viewport()
    expect(page.locator('#confirmPublish')).to_be_in_viewport()
    page.locator('#cover').scroll_into_view_if_needed()
    expect(page.locator('#confirmPublish')).to_be_in_viewport()
    page.keyboard.press('Escape')
    page.click('#back')
    page.click('.is-draft .remove')
    page.click('#confirmDelete')
    expect(page.locator('.is-draft')).to_have_count(0)

    # An expired token or revoked write access must close the editor.
    github.expired = True
    page.locator('.row .openArticle').first.click()
    signed_out()
    github.expired = False
    sign_in()
    expect(page.locator('.row')).to_have_count(len(POSTS))
    github.writable = False
    page.evaluate("import('/admin/github.js').then(git => git.revalidate())")
    signed_out()
    assert not github.unexpected, github.unexpected


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'))
    static = browser.new_page(java_script_enabled=False)
    static.goto(URL)
    expect(static.locator('#connectButton')).to_be_disabled()
    expect(static.locator('#library, #editor, #create')).to_have_count(0)
    static.close()
    page = browser.new_page(service_workers='block')
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    github = GitHub()
    page.route('**/*', github.serve)
    verify(page, github)
    assert not errors, errors
    browser.close()
    print('OK – permissions, articles, classification, updates, drafts, mobile, logout and revocation.')
