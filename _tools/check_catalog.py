"""Check the built Jekyll catalog and home filters against the site's search index."""
import shutil
from urllib.parse import parse_qs, urlencode, urlsplit
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright


def verify(browser, base='http://127.0.0.1:4000'):
    page = browser.new_page(base_url=base, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    posts = page.request.get('/search.json').json()
    feed = ElementTree.fromstring(page.request.get('/feed.xml').body())
    paths = [post['path'] for post in posts]
    assert [urlsplit(el.text).path for el in feed.findall('./channel/item/link')] == paths[:20]

    def check_cards(expected):
        cards = page.locator('.entry:visible .entry-link')
        expect(cards).to_have_count(len(expected))
        paths = cards.evaluate_all('links => links.map(link => link.pathname)')
        assert paths == [post['path'] for post in expected], paths

    page.goto('/')
    check_cards(posts[:6])
    for option in page.locator('[data-field=category] button[value]:not([value=""])').all():
        category = option.get_attribute('value')
        option.click()
        matches = [post for post in posts if post['category'] == category]
        assert matches
        check_cards(matches[:6])
        link = urlsplit(page.locator('#all-posts').get_attribute('href'))
        assert link.path == '/categories/' and parse_qs(link.query) == {'category': [category]}
    page.goto('/categories/')
    check_cards(posts)
    assert page.locator('.entry a a').count() == 0
    for post in posts:
        assert isinstance(post['tags'], list)
        if post['category'] and post['kind'] and post['tags']:
            break
    else:
        raise AssertionError('The test needs a post with a category, kind and tag.')

    filters = {key: post[key] for key in ('category', 'kind', 'series', 'status') if post[key]}
    filters['tag'] = post['tags'][-1]
    filtered = [p for p in posts if all(value in p['tags'] if key == 'tag' else p[key] == value
                                        for key, value in filters.items())]
    page.goto('/categories/?' + urlencode(filters))
    check_cards(filtered)
    page.locator('.catalog-bar .clear').click()
    check_cards(posts)
    page.go_back()
    check_cards(filtered)
    page.go_forward()
    check_cards(posts)
    page.set_viewport_size(dict(width=375, height=812))
    tags = page.locator('select[data-field=tag]')
    expect(tags).to_be_visible()
    tags.select_option(filters['tag'])
    check_cards([p for p in posts if filters['tag'] in p['tags']])
    page.reload()
    expect(tags).to_have_value(filters['tag'])
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('.find').click()
    page.locator('#query').fill('#' + filters['tag'])
    expect(page.locator('#results')).to_contain_text(post['title'])
    page.keyboard.press('Escape')
    page.goto('/archive/')
    current = page.locator('.item:not([data-superseded-by]) .entry-link')
    assert current.evaluate_all('links => links.map(link => link.pathname)') == paths
    historical = page.locator('.item[data-superseded-by]').evaluate_all("""items => items.map(item => ({
      path: item.querySelector('.entry-link').pathname,
      current: item.dataset.supersededBy,
      filter: item.querySelector('.tracking').href
    }))""")
    page.locator('.item a[rel=tag]').first.click()
    expect(page.locator('.catalog-bar .clear')).to_be_visible()
    for version in historical:
        assert version['path'] not in paths and version['current'] in paths
        page.goto(version['filter'])
        link = page.locator('.entry-link[href="' + version['path'] + '"]')
        expect(link).to_be_visible()
        link.click()
        expect(page.locator('.version-notice a')).to_have_attribute('href', version['current'])
    assert not errors, errors
    page.close()
    static = browser.new_page(base_url=base, java_script_enabled=False)
    static.goto('/categories/')
    expect(static.locator('.entry:visible')).to_have_count(len(posts))
    expect(static.locator('.filters')).to_be_hidden()
    static.close()
    print(f'OK – {len(posts)} posts, filters, history, mobile, search, archive, feed and no JS.')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch(executable_path=shutil.which('chromium'))
        verify(chromium)
        chromium.close()
