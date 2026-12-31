from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os, threading, tempfile, json
os.chdir(Path(__file__).resolve().parents[1])
server=ThreadingHTTPServer(('127.0.0.1',0), SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)+'/'
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    context=browser.new_context(viewport={'width':1400,'height':940})
    pg=context.new_page()
    errors=[]
    pg.on('pageerror',lambda exc:errors.append(str(exc)))
    pg.goto(base)
    pg.wait_for_selector('#grid .tile')
    pg.evaluate('document.fonts.ready')
    pg.wait_for_function("document.getElementById('status').textContent==='Sẵn sàng ngoại tuyến'")
    for width in (1400,390,320):
        pg.set_viewport_size(dict(width=width,height=940))
        pg.screenshot(path='build/view'+str(width)+'.png')
        assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    pg.set_viewport_size(dict(width=1280,height=900))
    pg.locator('#query').fill('hoa')
    for n in [50,100,10]:
        pg.locator('#sizes').get_by_text(str(n),exact=True).click()
        assert pg.locator('.tile').count()==n
    pg.locator('#query').fill('trowif')
    pg.locator('#query').press('Enter')
    assert pg.locator('#editor').input_value()=='𡗶'
    pg.locator('#query').fill('Việt Nam')
    pg.locator('#insert').click()
    assert pg.locator('#editor').input_value()=='𡗶越南'
    pg.locator('#undo').click()
    assert pg.locator('#editor').input_value()=='𡗶'
    pg.locator('#star').click()
    pg.locator('nav a[href="#kho"]').click()
    pg.locator('#filter').select_option('saved')
    assert pg.locator('#results tr').count()==1
    pg.locator('#filter').select_option('')
    pg.locator('#query').fill('trời đất')
    assert '𡗶坦' in pg.locator('#witnessKey').text_content()
    assert 'Chinh phụ ngâm' in pg.locator('#witness').inner_text()
    pg.locator('.tile').nth(1).click()
    assert 'Chỉ trùng âm' in pg.locator('#witness').inner_text()
    pg.locator('#query').fill('nhân nghĩa')
    pg.locator('#work').select_option(label='Bình Ngô đại cáo')
    assert 'dòng 3' in pg.locator('#witness').inner_text()
    assert pg.locator('#witness .occurrence a').first.get_attribute('href').endswith('oldid=205842')
    pg.locator('#work').select_option('')
    pg.locator('#query').fill('trời')
    for route in ('kho','nguon','hoc','tai'):
        pg.goto(base+'#'+route)
        pg.wait_for_function("r=>document.body.dataset.view===r",arg=route)
        for width in (320,390,610,768,920,1024,1440):
            pg.set_viewport_size(dict(width=width,height=870))
            assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),(route,width)
            if width in [390,1440] and route in ['kho','nguon']:
                pg.screenshot(path='build/'+route+str(width)+'.png')
    pg.goto(base+'#nguon')
    pg.locator('#findRepo').fill('85')
    assert pg.locator('.entry').count()==1
    assert 'xulytiengviet/goNom' in pg.locator('.entry h3').inner_text()
    pg.locator('.entry button').click()
    pg.locator('#catalogReset').click()
    pg.locator('#quality').select_option('saved')
    assert pg.locator('.entry').count()==1
    pg.locator('#catalogReset').click()
    pg.locator('#layer').select_option('5')
    pg.locator('#category').select_option('ime')
    # Item 85 belongs to IMEs alongside the 25 originally tagged entries.
    assert '26 mục' in pg.locator('#catalogSummary').inner_text()
    with pg.expect_download() as dl:
        pg.locator('#catalogCsv').click()
    assert len(Path(dl.value.path()).read_text(encoding='utf-8-sig').splitlines())==27
    assert pg.locator('nav a[href*="nomlang"]').count()==1
    assert 'NNC. Trần Tư Bình - CVNSS4.0' in pg.locator('footer').inner_text()
    pg.locator('nav a[href="#kho"]').click()
    pg.locator('#query').fill('末')
    assert 'mắt' in pg.locator('#results').inner_text()
    pg.locator('a[href="#hoc"]').click()
    pg.locator('#lessons button').first.click()
    pg.wait_for_function("location.hash==='#go'")
    pg.locator('#detail').get_by_text('Mượn âm và nghĩa',exact=True).wait_for()
    pg.wait_for_function('!!navigator.serviceWorker.controller')
    print('SW',pg.url,pg.evaluate('navigator.serviceWorker.controller.scriptURL'))
    context.set_offline(True)
    pg.reload()
    pg.wait_for_selector('.tile')
    pg.goto(base+'index.html#kho')
    pg.wait_for_selector('#grid .tile')
    assert 'Truyện Kiều' in pg.locator('#witness').inner_text()
    pg.goto(base+'index.html#nguon')
    pg.wait_for_selector('.entry')
    assert not errors,errors
    pg.goto(Path('build/Offline/index.html').resolve().as_uri())
    pg.wait_for_selector('.tile')
    print('PASS browser, phones, offline reload, file URL')
    browser.close()
    ext=str(Path('build/Extension').resolve())
    with tempfile.TemporaryDirectory() as d:
        ctx=pw.chromium.launch_persistent_context(d,channel='chromium',headless=True,args=['--disable-extensions-except='+ext,'--load-extension='+ext])
        tab=ctx.new_page()
        tab.goto('chrome://extensions/')
        tab.wait_for_selector('extensions-item')
        eid=tab.locator('extensions-item').first.get_attribute('id')
        tab.goto('chrome-extension://'+eid+'/index.html?popup')
        tab.wait_for_selector('#grid .tile')
        tab.screenshot(path='build/popup.png')
        assert tab.locator('#push').is_visible()
        assert tab.locator('.tile').count()==10
        ctx.close()
        print('PASS unpacked MV3 popup')
server.shutdown()
