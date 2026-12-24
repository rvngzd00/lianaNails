const { chromium, webkit, firefox } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { report, listen, scan, load, log, dir, url } = require('./matrix.cjs');
const { messages } = require('../src/i18n.js');
Object.assign(report, require('./atelier/results.json'), {
  flows: [],
  accessibility: [],
});
async function run(b, engine, width, lang) {
  const t = messages[lang],
    mobile = width < 500,
    chrome = engine === 'chromium',
    id = engine + '-' + lang + '-' + width;
  const ctx = await b.newContext({
    locale: { lv: 'lv-LV', en: 'en-GB', ru: 'ru-RU' }[lang],
    viewport: { width, height: mobile ? 844 : 980 },
    hasTouch: mobile,
    isMobile: mobile && engine !== 'firefox',
    reducedMotion: 'reduce',
  });
  const p = await ctx.newPage();
  listen(p);
  const l = (x) => p.locator(x),
    press = (x, n = 0) => (mobile ? l(x).nth(n).tap() : l(x).nth(n).click());
  const flow = { id, checks: [] };
  report.flows.push(flow);
  const pass = (k) => {
    flow.checks.push(k);
    log();
  };
  const shot = async (name, selector) => {
    if (!chrome) return;
    const target = selector ? l(selector) : p;
    if (selector) {
      await target.evaluate((e) => e.scrollIntoView({ block: 'start' }));
      await p.evaluate(() =>
        Promise.all(
          [...document.images].filter((i) => i.complete).map((i) => i.decode()),
        ),
      );
    }
    const path = dir + id + '-' + name + '.png';
    if (!selector) await p.screenshot({ path });
    else {
      // Capture the section from the top of the document so sticky UI stays above the crop.
      await p.evaluate(() => scrollTo(0, 0));
      const clip = await target.boundingBox();
      await p.screenshot({ path, fullPage: true, clip });
    }
  };
  const keys = (key) => p.keyboard.press(key);
  const pan = async (selector, start, end) => {
    const el = l(selector);
    await el.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    const r = await el.boundingBox(),
      x = r.x + r.width * start,
      y = r.y + r.height * 0.48,
      right = r.x + r.width * end;
    if (mobile && chrome) {
      const dev = await ctx.newCDPSession(p);
      const touch = (type, x) =>
        dev.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
        });
      await touch('touchStart', x);
      for (let j = 1; j <= 6; j++)
        await touch('touchMove', x + ((right - x) * j) / 6);
      await touch('touchEnd', right);
      await dev.detach();
    } else {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(right, y, { steps: 6 });
      await p.mouse.up();
    }
  };
  await load(p, lang);
  assert.equal(await l('html').getAttribute('lang'), lang);
  assert((await p.title()).endsWith(t.footer));
  assert(
    (await l('meta[name=robots]').getAttribute('content')).includes('noindex'),
  );
  if (mobile) {
    await press('.menu-button');
    await keys('Escape');
    assert(await l('.nav').isHidden());
    await press('.menu-button');
    await press('.nav a', 2);
    assert(await l('.nav').isHidden());
  }
  pass('metadata + navigation');
  if (chrome && lang === 'lv') await shot('services', '#services');
  await press('.edition');
  await press('.modal .button');
  assert(
    (await l('.booking-design img').getAttribute('src')).endsWith(
      'campaign.webp',
    ),
  );
  await press('.booking-design button');
  await press('.service-list button', 1);
  assert.equal(await l('.booking-form select').inputValue(), 'pedicure');
  pass('hero + service transfer');
  await press('.swatches button', 2);
  await shot('light', '.designer-grid');
  await press('.swatches button', 5);
  await shot('dark', '.designer-grid');
  await press('.designer-visual .nail-mask > ellipse', 1);
  await press('.swatches button', 3);
  assert(await l('.inspecting').count());
  await shot('inspect', '.designer-grid');
  await l('.finger button').nth(3).press('Space');
  await l('.swatches button').nth(2).press('Enter');
  await press('.finish button', 1);
  assert.equal(
    await l('.designer-visual .reflection[opacity="0.065"]').count(),
    1,
  );
  assert.equal(await l('.designer-visual .nail-mask .polish').count(), 5);
  await shot('matte', '.designer-grid');
  await press('.finish button', 2);
  assert.equal(await l('.designer-visual .tip[opacity="1"]').count(), 5);
  for (let n = 1; n < 4; n++) {
    await press('.pattern button', n);
    assert.equal(
      await l(
        '.designer-visual [clip-path] > g:first-of-type:not(:empty)',
      ).count(),
      5,
    );
  }
  await press('.finger button');
  await shot('mixed', '.designer-grid');
  await press('.visual-tools button');
  await pan('.compare-grid .comparison', 0.35, 0.72);
  assert(
    Math.abs(Number(await l('.compare-grid input').inputValue()) - 72) <= 1,
  );
  await l('.compare-grid input').press('Home');
  await keys('ArrowRight');
  assert.equal(await l('.compare-grid input').inputValue(), '1');
  await l('.compare-grid input').fill('42');
  await shot('compare', '.compare-grid');
  pass('nail masks, 3 finishes, 3 patterns, drag + keys');
  await press('.heart', 1);
  await p.reload();
  await l('h1').waitFor();
  assert.equal(await l('html').getAttribute('lang'), lang);
  assert.equal(await l('.heart').nth(1).getAttribute('aria-pressed'), 'true');
  assert.deepEqual(
    await p.evaluate(() => JSON.parse(localStorage['ln.design'])),
    {
      colors: ['ink', 'red', 'milk', 'ink', 'ink'],
      finish: 'french',
      pattern: 'flower',
    },
  );
  await press('.control-actions .button');
  assert((await l('.booking-design').innerText()).includes(t.flower));
  pass('language + design + saved persistence');
  const review = () => press('button[type=submit]');
  await l('#date').fill('2001-01-02');
  await l('#phone').fill('-------');
  await review();
  assert.equal(await l('.error').count(), 3);
  assert.equal(await l('#date-error').innerText(), t.invalidDate);
  assert.equal(await l('#phone-error').innerText(), t.invalidPhone);
  await shot('invalid', '.booking-form');
  await l('#date').fill(await l('#date').getAttribute('min'));
  await l('#time').fill('00:00');
  await review();
  assert(await l('#time-error').isVisible());
  await l('#date').fill('2031-02-20');
  await l('#time').fill('14:20');
  await l('#name').fill('Example');
  await l('#specialist').fill('Example');
  await l('#notes').fill('A1');
  await l('#phone').fill('bad@a..example');
  await review();
  assert(await l('.request-summary').isHidden());
  await l('#phone').fill('+371 20 000 000');
  await review();
  assert(await l('.request-summary').isVisible());
  await l('#phone').fill('example@example.invalid');
  assert(await l('.request-summary').isHidden());
  await review();
  const summary = await l('.request-summary').innerText();
  for (let text of [
    t.ready,
    t.red,
    t.french,
    t.flower,
    t.gel,
    'example@example.invalid',
    '14:20',
    'A1',
  ])
    assert(summary.includes(text), text);
  assert(
    !JSON.stringify(await ctx.storageState()).includes(
      'example@example.invalid',
    ),
  );
  if (chrome) {
    await p.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.qaClipboard = text;
          },
        },
      }),
    );
    await press('.request-summary button');
    assert.equal(await l('.request-summary button').innerText(), t.copied);
    assert((await p.evaluate(() => window.qaClipboard)).includes(t.french));
    await p.evaluate(
      () => (navigator.clipboard.writeText = () => Promise.reject()),
    );
    await press('.request-summary button');
    assert.equal(await l('.request-summary button').innerText(), t.copyError);
    await l('#notes').fill('A2');
    await review();
  }
  await shot('review', '#appointment');
  pass(
    'inline errors, Riga date/time, valid local review, no persisted contact' +
      (chrome ? ', clipboard success/failure stubs' : ''),
  );
  if (chrome && lang === 'lv') await scan(p, id + ' review');
  await press('.control-actions .text-link');
  assert.equal(await l('.designer-visual path[fill="#711b34"]').count(), 5);
  await shot('gallery', '#gallery');
  await press('.gallery-image');
  await press('.work-nav button', 1);
  assert.equal(await l('#macro-name').innerText(), t.scarlet);
  await press('.zoom-window');
  assert.equal(await l('.modal input').inputValue(), '2.3');
  await press('.work-nav button');
  assert.equal(await l('.modal input').inputValue(), '1');
  await keys('ArrowRight');
  assert.equal(await l('#macro-name').innerText(), t.scarlet);
  await keys('Escape');
  await press('.filter button', 1);
  assert.equal(await l('.gallery-item').count(), 2);
  await l('.filter-bar select').selectOption('red');
  assert.equal(await l('.gallery-item').count(), 0);
  await press('.filter button', 3);
  assert.equal(await l('.gallery-item').count(), 1);
  await press('.gallery-image');
  await keys('Shift+Tab');
  assert(
    await l('.modal-bottom button').evaluate(
      (e) => e === document.activeElement,
    ),
  );
  await keys('Tab');
  assert(
    await l('.modal-top button').evaluate((e) => e === document.activeElement),
  );
  await l('.modal input').fill('2');
  await pan('.zoom-window', 0.35, 0.5);
  const style = () => l('.zoom-window img').getAttribute('style');
  assert(!(await style()).includes('translate(0px, 0px)'));
  const prev = await style();
  await l('.zoom-window').press('ArrowDown');
  assert.notEqual(await style(), prev);
  await shot('zoom');
  if (chrome && lang === 'lv' && mobile) await scan(p, id + ' dialog');
  await keys('Escape');
  await l('dialog').waitFor({ state: 'detached' });
  assert(
    await l('.gallery-image').evaluate((e) => e === document.activeElement),
  );
  await press('.gallery-image');
  await press('.modal-bottom button');
  assert(
    (await l('.booking-design img').getAttribute('src')).endsWith(
      'scarlet.webp',
    ),
  );
  await review();
  assert((await l('.request-summary').innerText()).includes(t.scarlet));
  await press('.heart');
  assert.equal(await l('.gallery-item').count(), 0);
  pass(
    'reset, filters, zoom, drag, keyboard pan, focus trap + return, exact gallery transfer',
  );
  await press('.style button', 1);
  await press('.volume button', 1);
  assert.equal(await l('.eye path').count(), 202);
  await l('.lash-controls input').fill('1.25');
  await pan('.lash .comparison', 0.3, 0.51);
  assert(
    Math.abs(Number(await l('.lash .compare-view input').inputValue()) - 51) <=
      1,
  );
  await shot('lashes', '#lashes');
  await press('.lash-controls button.button');
  assert.equal(await l('.booking-form select').inputValue(), 'lashes');
  assert.equal(await l('.booking-design .eye path').count(), 202);
  await review();
  assert((await l('.request-summary').innerText()).includes(t.catEye));
  await p.reload();
  assert.equal(await l('#phone').inputValue(), '');
  assert(await l('.request-summary').isHidden());
  pass('same-eye lash comparison + consultation, no form persistence');
  console.log(id, 'passed');
  await ctx.close();
}
(async () => {
  for (const engine of (process.env.ENGINES || 'chromium,webkit').split(',')) {
    const b = await { chromium, webkit, firefox }[engine].launch();
    report.engines[engine] = b.version();
    try {
      for (const lang of engine === 'chromium' ? ['lv', 'en', 'ru'] : ['en']) {
        for (const width of engine === 'chromium'
          ? [1440, 390]
          : [engine === 'webkit' ? 390 : 1440]) {
          try {
            await run(b, engine, width, lang);
          } catch (e) {
            const error =
              engine + ' ' + lang + ' ' + width + ' ' + e.stack.slice(0, 600);
            console.error(error);
            report.errors.push(error);
            log();
            break;
          }
        }
      }
    } finally {
      await b.close();
      log();
    }
  }
  if (
    report.errors.length ||
    report.matrix.some((m) => !m.pass) ||
    report.accessibility.some((a) => a.violations.length)
  )
    process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
