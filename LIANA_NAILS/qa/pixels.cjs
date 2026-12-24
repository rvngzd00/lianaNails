const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('node:fs');
const { url, dir } = require('./matrix.cjs');
const luma = ([r, g, b]) =>
  [r, g, b].reduce(
    (sum, c, i) =>
      sum +
      [0.2126, 0.7152, 0.0722][i] *
        (c <= 10 ? c / 3294.6 : ((c / 255 + 0.055) / 1.055) ** 2.4),
    0,
  );
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const raw = (png) =>
  sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const pixel = ({ data, info }, x, y) => {
  const i = 3 * (Math.floor(y) * info.width + Math.floor(x));
  return [...data.subarray(i, i + 3)];
};
const results = [];
async function hero(p) {
  const labels = await p.evaluate(() => {
    const walker = document.createTreeWalker(
      document.getElementById('root'),
      NodeFilter.SHOW_TEXT,
    );
    const list = [];
    while (walker.nextNode()) {
      const text = walker.currentNode,
        e = text.parentElement,
        css = getComputedStyle(e);
      if (!e.closest('.hero,.header') || !e.getClientRects().length) continue;
      if (!text.textContent.trim() || e.classList.contains('inspect')) continue;
      const r = new Range();
      r.selectNodeContents(text);
      list.push({
        text: text.textContent.trim(),
        color: css.color.match(/\d+/g).map(Number),
        large: parseFloat(css.fontSize) >= 24,
        rects: [...r.getClientRects()].map(({ x, y, width, height }) => ({
          x,
          y,
          width,
          height,
        })),
      });
    }
    return list;
  });
  const clip = await p.locator('.hero').boundingBox();
  const opts = { clip, fullPage: true };
  const visible = await raw(await p.screenshot(opts)),
    base = await raw(
      await p.screenshot({
        ...opts,
        style:
          '.header *, .hero *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}',
      }),
    );
  for (const label of labels) {
    const ink = luma(label.color),
      samples = [];
    for (const r of label.rects) {
      for (
        let y = Math.max(0, Math.floor(r.y - clip.y));
        y < Math.min(visible.info.height, r.y - clip.y + r.height);
        y++
      )
        for (let x = Math.floor(r.x); x < r.x + r.width; x++) {
          const bg = pixel(base, x, y),
            fg = pixel(visible, x, y);
          if (bg.some((c, i) => Math.abs(fg[i] - c) > 20))
            samples.push(ratio(ink, luma(bg)));
        }
    }
    label.min = Number(samples.sort((a, b) => a - b)[0]?.toFixed(2));
    delete label.rects;
    delete label.color;
  }
  return labels;
}
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ reducedMotion: 'reduce' });
    await p.goto(url);
    await p.locator('h1').waitFor();
    for (const lang of ['lv', 'en', 'ru']) {
      await p.locator('.languages [lang=' + lang + ']').click();
      for (const width of [320, 390, 768, 820, 1024, 1280, 1440, 1920]) {
        await p.setViewportSize({ width, height: 1100 });
        await p.evaluate(async () => {
          scrollTo(0, 0);
          await document.fonts.ready;
        });
        const labels = await hero(p);
        const fails = labels.filter((l) => !(l.min >= (l.large ? 3 : 4.5)));
        if (fails.length) console.log(width, lang, fails);
        results.push({ lang, width, labels, pass: !fails.length });
      }
    }
    await p.setViewportSize({ width: 1920, height: 1200 });
    const hand = p.locator('.designer-visual .photo');
    const colors = {};
    for (const [k, i] of [
      ['light', 2],
      ['dark', 5],
      ['matte', 5],
      ['french', 1],
    ]) {
      await p.locator('.swatches button').nth(i).click();
      if (k === 'matte') await p.locator('.finish button').nth(1).click();
      if (k === 'french') await p.locator('.finish button').last().click();
      await p.locator('.designer-visual .hand img').evaluate((i) => i.decode());
      await p.evaluate(() => scrollTo(0, 0));
      const clip = await p
        .locator('.designer-visual .comparison')
        .boundingBox();
      const [left, width] = await hand.evaluate((e) => [
        e.getBoundingClientRect().x,
        e.getBoundingClientRect().width,
      ]);
      const img = await raw(
        await p.screenshot({
          path: dir + 'detail-' + k + '.png',
          fullPage: true,
          clip,
        }),
      );
      const sample = (x, y) =>
        pixel(
          img,
          left - clip.x + (x * width) / 1536,
          (y * img.info.height) / 1024,
        );
      colors[k] = [
        [494, 300],
        [652, 155],
        [767, 90],
        [897, 156],
        [1040, 512],
      ].map((pair) => sample(...pair));
      colors[k + 'Highlight'] = sample(765, 51);
    }
    console.log(colors);
    fs.writeFileSync(
      dir + 'pixel-audit.json',
      JSON.stringify({ results, colors }, null, 2),
    );
    if (
      luma(colors.darkHighlight) <= luma(colors.matteHighlight) ||
      results.some((x) => !x.pass) ||
      colors.light.some((rgb, i) => luma(rgb) <= luma(colors.dark[i]))
    )
      process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
