const { chromium, webkit, firefox } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const url = process.env.QA_URL || 'http://127.0.0.1:4176';
const widths = [320, 360, 375, 390, 414, 480, 768, 820, 1024, 1280, 1440, 1920];
const dir = __dirname + '/atelier/';
const report = {
  url,
  engines: {},
  errors: [],
  accessibility: [],
  matrix: [],
  flows: [],
};
const log = () =>
  fs.writeFileSync(dir + 'results.json', JSON.stringify(report, null, 2));
const listen = (p) => {
  p.setDefaultTimeout(4500);
  p.on('pageerror', (e) => report.errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') report.errors.push(m.text());
  });
  p.on('response', (r) => {
    if (r.status() >= 400) report.errors.push(r.url() + ' ' + r.status());
  });
  p.on('request', (r) => {
    if (!r.url().startsWith(url) || r.method() !== 'GET')
      report.errors.push(r.method() + ' ' + r.url().split('?')[0]);
  });
};
async function scan(p, at) {
  const { violations, incomplete } = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  report.accessibility.push({
    at,
    violations: violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
    manual: incomplete.map((i) => i.id),
  });
}
async function load(p, lang) {
  await p.goto(url);
  await p.locator('.languages [lang=' + lang + ']').click();
  await p.evaluate(async () => {
    for (const i of document.images) i.loading = 'eager';
    await Promise.all([...document.images].map((i) => i.decode()));
    await document.fonts.ready;
  });
}
async function matrix(b) {
  const ctx = await b.newContext({ reducedMotion: 'reduce', hasTouch: true });
  const p = await ctx.newPage();
  listen(p);
  const l = (x) => p.locator(x);
  for (const lang of ['lv', 'en', 'ru']) {
    await load(p, lang);
    for (const width of widths) {
      const height =
        { 360: 800, 768: 1024, 1280: 800 }[width] ??
        (width === 390
          ? 844
          : width < 500
            ? 740
            : width < 900
              ? 1080
              : width === 1024
                ? 768
                : width === 1920
                  ? 1080
                  : 900);
      await p.setViewportSize({ width, height });
      await p.evaluate(async () => {
        scrollTo(0, 0);
        await document.fonts.ready;
      });
      const result = await p.evaluate(async () => {
        document
          .querySelector('.visual-tools button[aria-pressed=false]')
          ?.click();
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const $ = (q) => document.querySelector(q),
          box = (q) => $(q).getBoundingClientRect();
        const over = [...document.querySelectorAll('body *:not(svg *)')]
          .filter(
            (e) =>
              e.clientWidth > 0 &&
              e.scrollWidth - e.clientWidth > 2 &&
              getComputedStyle(e).overflowX === 'visible' &&
              e.tagName !== 'IMG' &&
              !e.closest('.comparison'),
          )
          .map((e) => e.tagName + '.' + e.className);
        const masks = [
          ...document.querySelectorAll(
            '.designer-visual .nail-mask > g > path:first-child',
          ),
        ].map((e) => e.getBoundingClientRect());
        const v = box('.designer-visual');
        const delta = (a, b) =>
          Math.max(
            ...['x', 'y', 'width', 'height'].map((k) =>
              Math.abs(box(a)[k] - box(b)[k]),
            ),
          );
        const anchorLinks = [
          ...document.querySelectorAll('a[href^="#"]'),
        ].every((a) => $(a.hash));
        return {
          width: innerWidth,
          lang: document.documentElement.lang,
          overflow: document.documentElement.scrollWidth - innerWidth,
          over,
          maskCount: masks.length,
          unclipped: masks.every(
            (r) =>
              r.top >= v.top &&
              r.bottom <= v.bottom &&
              r.left >= v.left &&
              r.right <= v.right,
          ),
          registrationError: Math.max(
            delta('.designer-visual img', '.designer-visual svg'),
            delta(
              '.compare-grid .hand img',
              '.compare-grid .compare-before img',
            ),
            delta('.eye img', '.eye svg'),
          ),
          links: anchorLinks,
          loaded: [...document.images].every((i) => i.naturalWidth > 0),
          reduced: getComputedStyle($('.hero-copy')).animationName === 'none',
          sticky: getComputedStyle($('header')).position === 'sticky',
          meta: document.title + ' / ' + $('meta[name=description]').content,
        };
      });
      if ([390, 1440, 820, 320, 360, 768, 1024, 1280].includes(width))
        await p.screenshot({ path: dir + lang + '-' + width + '-hero.png' });
      if (width <= 820) {
        await l('.menu-button').tap();
        assert(await l('.nav').isVisible());
        await l('.nav a').nth(1).tap();
        assert(!(await l('.nav').isVisible()));
        result.menu = 'tap';
      } else await l('.nav a').nth(1).click();
      await l('.swatches button').nth(2).tap();
      assert.equal(await l('.designer-visual path[fill="#f0ded0"]').count(), 5);
      await l('.compare-grid input').press('Home');
      await l('.compare-grid input').press('ArrowRight');
      assert.equal(await l('.compare-grid input').inputValue(), '1');
      await l('.gallery-image').first().tap();
      result.modalOverflow = await l('.modal').evaluate(
        (d) => d.scrollWidth - d.clientWidth,
      );
      await p.keyboard.press('Escape');
      await l('.booking-form .button.dark').tap();
      result.inline = await l('.field .error').count();
      await l('footer').scrollIntoViewIfNeeded();
      result.headerTop = (await l('header').boundingBox()).y;
      result.pass =
        result.width === width &&
        result.lang === lang &&
        result.overflow === 0 &&
        !result.over.length &&
        result.maskCount === 5 &&
        result.unclipped &&
        result.registrationError < 0.1 &&
        result.links &&
        result.loaded &&
        result.reduced &&
        result.sticky &&
        result.modalOverflow === 0 &&
        result.inline === 3 &&
        result.headerTop === 0;
      report.matrix.push(result);
      if (!result.pass || result.over.length)
        console.log(
          width,
          lang,
          result.pass,
          result.over,
          result.registrationError,
          result.overflow,
          result.modalOverflow,
        );
      log();
    }
    console.log(lang, 'matrix done');
  }
  await ctx.close();
}
module.exports = { matrix, report, listen, scan, load, log, dir, url };
if (require.main === module)
  (async () => {
    const b = await chromium.launch();
    try {
      report.engines.chromium = b.version();
      await matrix(b);
    } finally {
      await b.close();
      log();
    }
  })().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
