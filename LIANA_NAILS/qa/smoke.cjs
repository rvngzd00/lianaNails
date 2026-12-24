const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { url } = require('./matrix.cjs');
(async () => {
  const b = await chromium.launch();
  const report = [];
  try {
    for (const address of [
      pathToFileURL(__dirname + '/../preview/standalone.html').href,
      process.env.DEV_URL || 'http://127.0.0.1:5176',
      url,
    ]) {
      const p = await b.newPage();
      const errors = [],
        requests = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => {
        if (['warning', 'error'].includes(m.type()))
          errors.push(m.text().slice(0, 200));
      });
      p.on('request', (r) => requests.push(r.url()));
      await p.goto(address);
      await p.locator('h1').waitFor({ timeout: 4000 });
      const stats = await p.evaluate(async () => {
        for (const i of document.images) i.loading = 'eager';
        await Promise.all([...document.images].map((i) => i.decode()));
        await document.fonts.ready;
        return {
          lang: document.documentElement.lang,
          images: document.images.length,
          fonts: [...document.fonts].filter((f) => f.status === 'loaded')
            .length,
          anim: getComputedStyle(document.querySelector('.hero-copy'))
            .animationName,
        };
      });
      assert.equal(stats.lang, 'lv');
      await p.locator('.edition').click();
      await p.keyboard.press('Escape');
      await p.locator('.swatches button').nth(3).click();
      await p.locator('.control-actions button').first().click();
      await p.waitForTimeout(1400);
      const red = await p.locator('.booking-design [fill="#bd2038"]').count();
      assert.equal(red, 5);
      assert.deepEqual(errors, []);
      if (address.startsWith('file:')) assert.equal(requests.length, 1);
      report.push({
        url: address.startsWith('file:') ? 'preview/standalone.html' : address,
        errors,
        stats,
        requests: requests.length,
        top: (await p.locator('#appointment').boundingBox()).y,
        red,
      });
      await p.close();
    }
    const p = await b.newPage({ reducedMotion: 'reduce' });
    await p.route('**/campaign.webp', async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await p.route('**/mocha.webp', (route) => route.fulfill({ status: 404 }));
    await p.goto(url, { waitUntil: 'domcontentloaded' });
    assert(await p.locator('h1').isVisible());
    const waiting = await p
      .locator('.hero-art img')
      .evaluate((i) => !i.complete);
    await p.locator('.hero-art img').evaluate((i) => i.decode());
    await p.locator('.gallery-image').nth(2).scrollIntoViewIfNeeded();
    const failed = p.locator('.gallery-image img').nth(2);
    await failed.evaluate((i) => i.decode().catch(() => {}));
    const alt = await failed.getAttribute('alt');
    assert(alt && (await failed.evaluate((i) => !i.naturalWidth)));
    await p.locator('.gallery-image').nth(1).click();
    await p.keyboard.press('Escape');
    await p.locator('.hero-actions a').first().click();
    assert((await p.locator('#appointment').boundingBox()).y < 100);
    report.push({
      injectedFailure: 'mocha.webp HTTP 404',
      alt,
      headingVisibleWhileHeroPending: waiting,
      otherGalleryAndRequestAccessible: true,
    });
    fs.writeFileSync(
      __dirname + '/atelier/smoke.json',
      JSON.stringify(report, null, 2),
    );
  } finally {
    await b.close();
  }
})();
