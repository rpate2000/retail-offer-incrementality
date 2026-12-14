import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--disable-dev-shm-usage'])
    for width in (1440,390,320):
        page=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce',accept_downloads=True)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(Path('index.html').resolve().as_uri())
        assert '72 randomized pairs' in page.locator('#scope').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth===window.innerWidth')
        for key,val in [('market','1'),('cat','1'),('window','late'),('baseline','recent'),('spill','exclude')]:
            page.locator('[name="'+key+'"]').select_option(val)
        assert '14 randomized pairs' in page.locator('#scope').inner_text()
        assert 'Consider' in page.locator('#recommend').inner_text()
        with page.expect_download() as downloaded:
            page.locator('#export').press('Enter')
        rows=Path(downloaded.value.path()).read_text().splitlines()
        assert len(rows)==15 and all(row.split(',')[2]=='false' for row in rows[1:])
        page.locator('[type=reset]').press('Enter')
        page.wait_for_function("document.querySelector('#scope').textContent.includes('72 randomized pairs')")
        assert not errors,errors
        if width==1440:page.screenshot(path='/tmp/dec15/offer-desktop.png')
        page.close()
    print('Desktop and mobile workflows pass at 1440, 390 and 320 px.')
