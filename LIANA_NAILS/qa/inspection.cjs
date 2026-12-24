const { chromium } = require('playwright');
const { url, dir } = require('./matrix.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { messages } = require('../src/i18n.js');
const shots = [];
async function run(browser, width, height) {
  const mobile = width < 600;
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const issues = [];
  p.on('pageerror', (e) => issues.push(e.message));
  const l = (s) => p.locator(s);
  await p.goto(url);
  await p.evaluate(async () => {
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = 'eager';
        return i.decode();
      }),
    );
    await document.fonts.ready;
  });
  const shot = async (n) => {
    let file = width + '-' + n + '.png';
    await p.screenshot({ path: dir + file });
    shots.push(file);
  };
  if (mobile) {
    await l('.menu-button').tap();
    await shot('menu');
    await p.keyboard.press('Escape');
  }
  for (const s of ['designer', 'gallery', 'appointment', 'contact']) {
    await l('#' + s).evaluate((e) => e.scrollIntoView());
    await shot(s);
  }
  await l('#designer').evaluate((e) => e.scrollIntoView());
  for (let i = 0; i < 5; i++) {
    const nail = l('.designer-visual .nail-mask').nth(i);
    await nail.locator('ellipse').tap();
    await l('.swatches button')
      .nth(i + 2)
      .tap();
    const target = await nail.locator('.polish').boundingBox(),
      area = await l('.designer-visual .comparison').boundingBox();
    assert(
      target.y >= area.y &&
        target.y + target.height <= area.y + area.height &&
        target.x >= area.x &&
        target.x + target.width <= area.x + area.width,
    );
    assert.equal(
      await l('.finger button')
        .nth(i + 1)
        .getAttribute('aria-pressed'),
      'true',
    );
    assert.equal(
      await l('.swatches button')
        .nth(i + 2)
        .getAttribute('aria-pressed'),
      'true',
    );
    if (i === 4) await shot('thumb');
    await l('.visual-tools button').tap();
  }
  await l('.finish button').nth(1).tap();
  await l('.pattern button').nth(2).tap();
  await shot('pattern');
  await l('.control-actions .button').tap();
  const summary = l('.booking-design');
  for (let lang of ['en', 'ru', 'lv']) {
    await l('.languages [lang=' + lang + ']').tap();
    const t = messages[lang];
    for (let key of [
      'shape',
      'milk',
      'red',
      'cocoa',
      'ink',
      'olive',
      'matte',
      'geo',
    ])
      assert((await summary.innerText()).includes(t[key]));
  }
  await l('.booking-form select').selectOption('brows');
  assert.equal(await summary.count(), 0);
  const gallery = l('.gallery-image').first();
  await gallery.tap();
  const client = await p.context().newCDPSession(p);
  const r = await l('.zoom-window').boundingBox();
  const touch = (type, x) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints:
        type === 'touchEnd'
          ? []
          : [{ x: r.x + r.width * x, y: r.y + r.height * 0.5 }],
    });
  await touch('touchStart', 0.8);
  for (let i = 7; i >= 2; i--) await touch('touchMove', i / 10);
  await touch('touchEnd', 0);
  await p
    .getByRole('heading', { name: messages.lv.scarlet })
    .filter({ visible: true })
    .first()
    .waitFor();
  assert.equal(await l('#macro-name').innerText(), messages.lv.scarlet);
  await shot('viewer');
  await l('.zoom-window').press('Enter');
  assert.equal(await l('.modal input').inputValue(), '2.3');
  await p.keyboard.press('Escape');
  assert(await gallery.evaluate((e) => document.activeElement === e));
  assert.deepEqual(issues, []);
  console.log(width, 'passed');
  await p.close();
}
async function fonts(b) {
  const p = await b.newPage();
  await p.goto(url);
  await p.evaluate(async () => {
    const text =
      'āēīūčģķļņšžĀĒĪŪČĢĶĻŅŠŽЁё' +
      Array.from({ length: 64 }, (_, i) => String.fromCodePoint(i + 1040)).join(
        '',
      ) +
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    for (const [id, font] of [
      ['regular', '400 42px var(--serif)'],
      ['italic', 'italic 400 42px var(--serif)'],
      ['interface', '500 18px var(--sans)'],
    ]) {
      const span = document.createElement('span');
      span.id = id;
      span.style.font = font;
      span.textContent = text;
      document.body.append(span);
      span.getBoundingClientRect();
    }
    await document.fonts.ready;
  });
  const c = await p.context().newCDPSession(p);
  await c.send('DOM.enable');
  await c.send('CSS.enable');
  const { root } = await c.send('DOM.getDocument');
  for (let id of ['regular', 'italic', 'interface']) {
    const { nodeId } = await c.send('DOM.querySelector', {
      nodeId: root.nodeId,
      selector: '#' + id,
    });
    const { fonts } = await c.send('CSS.getPlatformFontsForNode', { nodeId });
    console.log(id, fonts);
    assert(
      fonts.length &&
        fonts.every(
          (f) =>
            f.isCustomFont &&
            f.familyName.includes(
              id === 'interface' ? 'Onest' : 'Old Standard',
            ),
        ),
    );
  }
  await p.close();
}
(async () => {
  const b = await chromium.launch();
  try {
    await fonts(b);
    for (const size of [
      [1440, 900],
      [768, 1024],
      [390, 844],
      [360, 800],
    ])
      await run(b, ...size);
    fs.writeFileSync(dir + 'inspection.json', JSON.stringify(shots, null, 2));
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
