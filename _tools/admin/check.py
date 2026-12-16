"""Run against local Jekyll. No authentication or external requests are used."""
import shutil
from hashlib import sha1
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[2]
URL = 'http://127.0.0.1:4000/admin/'


def verify(page, items):
    # Check the source used when opening a deployed post without authentication.
    for item in items:
        if 'source' not in item:
            continue
        data = (ROOT / item['path']).read_bytes()
        assert data == item['source'].encode(), item['path']
        expected = sha1(b'blob %d\0' % len(data) + data).hexdigest()
        sha = page.evaluate("""async item => {
            const git = await import('/admin/github.js');
            return (await git.deployedPost(item)).sha;
        }""", item)
        assert sha == expected, item['path']
        if 'layout: heelside' in item['source']:
            rendered = page.evaluate("""async item => {
                const git = await import('/admin/github.js');
                const article = await import('/admin/article.js');
                return article.encode(article.decode(await git.deployedPost(item)));
            }""", item)
            assert 'layout: heelside' in rendered and '{% include duck-stance.html %}' in rendered

    # Unpublished images and Markdown should survive refresh without a token.
    page.click('#create')
    page.fill('#title', '草稿测试')
    page.fill('#body', '## 标题\n\n**预览**\n')
    expect(page.locator('#previewBody strong')).to_have_text('预览')
    page.locator('#body').press('Control+End')
    page.locator('#inlineFile').set_input_files(ROOT / 'assets/share.png')
    expect(page.locator('#mediaCount')).to_contain_text('1 张')
    expect(page.locator('#saved')).to_have_text('草稿已保存到本机')
    page.set_viewport_size({'width': 375, 'height': 820})
    page.reload()
    page.click('[data-filter=draft]')
    page.click('.is-draft .modify')
    expect(page.locator('#title')).to_have_value('草稿测试')
    page.click('button[data-mode=preview]')
    expect(page.locator('#previewBody strong')).to_have_text('预览')
    page.wait_for_function("document.querySelector('#previewBody img')?.naturalWidth > 0")
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.click('#publish')
    expect(page.locator('#auth')).to_be_visible()
    page.keyboard.press('Escape')
    page.click('#back')
    page.click('.is-draft .remove')
    page.click('#confirmDelete')
    expect(page.locator('.is-draft')).to_have_count(0)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(service_workers='block')
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda route: route.continue_()
               if urlsplit(route.request.url).netloc == '127.0.0.1:4000' else route.abort())
    with page.expect_response(URL + 'posts.json') as response:
        page.goto(URL)
    verify(page, response.value.json())
    assert not errors, errors
    browser.close()
    print('OK – deployed Markdown, Git hashes, desktop and mobile drafts, image preview, login prompt.')
