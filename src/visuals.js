import React from 'react';
import { masks, shades } from './data.js';
const h = React.createElement;
// The single-file preview supplies an embedded map. Vite serves local WebP files.
export const asset = (id) =>
  globalThis.lianaEmbedded?.[id] ?? '/assets/' + id + '.webp';
export const shade = (id) => shades.find((s) => s.id === id);
function motif(key) {
  const ink = { stroke: '#fff0cd', strokeWidth: 2, fill: 'none' };
  if (key === 'line')
    return h('path', { ...ink, d: 'M-40 49 Q14 39 -5 5 T20 -40' });
  if (key === 'geo')
    return h('path', { ...ink, d: 'M-40 6 L0 40 L43 1 M-40 17 L0 51 L43 12' });
  if (key === 'flower')
    return h(
      'g',
      { transform: 'translate(4 24)' },
      [0, 72, 144, 216, 288].map((a) =>
        h('ellipse', {
          key: a,
          cy: -8,
          rx: 4,
          ry: 7,
          fill: '#fff7ed',
          transform: 'rotate(' + a + ')',
        }),
      ),
      h('circle', { r: 4, fill: '#daa94d' }),
    );
}
// The green channel separates the hot reflection from the warm nail bed.
// Sample the five small nail regions once. Store light and shade independently
// so matte can suppress the narrow reflection without flattening the edges.
let lightMaps;
function extractLight(photo) {
  if (lightMaps) return lightMaps;
  const canvas = document.createElement('canvas');
  canvas.width = 680;
  canvas.height = 560;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(photo, -440, 0);
  const { data } = ctx.getImageData(0, 0, 680, 560);
  // Read each contour at source resolution to softly darken the curved
  // sidewalls. Normalizing within each row follows the angle of the thumb.
  ctx.clearRect(0, 0, 680, 560);
  ctx.translate(-440, 0);
  for (const [outline] of masks) ctx.fill(new Path2D(outline));
  const mask = ctx.getImageData(0, 0, 680, 560).data;
  const shadows = ctx.createImageData(680, 560);
  const highlights = ctx.createImageData(680, 560);
  const index = (x, y) => (y * 680 + x - 440) * 4;
  for (const [, , cx, cy] of masks) {
    for (let y = cy - 28; y <= cy + 90; y++) {
      let left = cx - 48,
        right = cx + 52;
      while (left <= right && !mask[index(left, y) + 3]) left++;
      while (right > left && !mask[index(right, y) + 3]) right--;
      for (let x = left; x <= right; x++) {
        const k = index(x, y);
        const g = data[k + 1];
        const wall = (x - left) / Math.max(1, right - left);
        const rolloff = 0.12 * (1 - wall) ** 6 + 0.27 * wall ** 4;
        const shade = Math.max(0, Math.min(0.4, (152 - g) / 215));
        const reflection = Math.max(0, (g - 162) / 93);
        shadows.data[k] = 32;
        shadows.data[k + 1] = 5;
        shadows.data[k + 2] = 10;
        shadows.data[k + 3] = 255 * Math.min(0.55, rolloff + shade);
        highlights.data[k] =
          highlights.data[k + 1] =
          highlights.data[k + 2] =
            255;
        highlights.data[k + 3] = 255 * reflection ** 1.25;
      }
    }
  }
  lightMaps = [shadows, highlights].map((map) => {
    ctx.putImageData(map, 0, 0);
    return canvas.toDataURL();
  });
  return lightMaps;
}
export function Hand({
  colors,
  finish,
  pattern,
  id,
  onSelect,
  selected = -1,
  t,
}) {
  const [maps, setMaps] = React.useState(lightMaps);
  const url = (name) => 'url(#' + id + name + ')';
  const [, , x, y] = masks[selected] || [];
  // Move the entire registered photo, including its SVG. Clamp at the top
  // so even the longest finger keeps the natural fabric above the free edge.
  const transform =
    selected < 0
      ? undefined
      : 'translate(' +
        ((768 - x) / 1536) * 325 +
        '%, ' +
        Math.min(112.5, ((512 - y - 21) / 1024) * 325) +
        '%) scale(3.25)';
  return h(
    'div',
    { className: 'photo hand', 'data-finish': finish, style: { transform } },
    h('img', {
      src: asset('hand'),
      loading: 'lazy',
      alt: t.concept,
      onLoad: (e) => setMaps(extractLight(e.currentTarget)),
    }),
    h(
      'svg',
      { viewBox: '0 0 1536 1024', className: 'hand-svg', 'aria-hidden': true },
      h(
        'defs',
        null,
        masks.map(([d], i) =>
          h('clipPath', { id: id + i, key: i }, h('path', { d })),
        ),
        h(
          'clipPath',
          { id: id + '-all' },
          masks.map(([d], i) => h('path', { key: i, d })),
        ),
      ),
      masks.map(([d, tip, x, y, angle], i) =>
        h(
          'g',
          {
            key: i,
            className: 'nail-mask',
            onClick: onSelect ? () => onSelect(i) : undefined,
          },
          h(
            'g',
            { clipPath: url(i) },
            h('path', { d, fill: shade(colors[i]).hex, className: 'polish' }),
            h('path', {
              d: tip,
              fill: '#fff8eb',
              className: 'tip',
              opacity: finish === 'french' ? 1 : 0,
            }),
            h(
              'g',
              {
                transform:
                  'translate(' + x + ' ' + y + ') rotate(' + angle + ')',
              },
              motif(pattern),
            ),
          ),
          onSelect &&
            h('ellipse', {
              cx: x,
              cy: y + 20,
              rx: 54,
              ry: 68,
              fill: 'transparent',
              cursor: selected === i ? 'zoom-out' : 'zoom-in',
            }),
        ),
      ),
      maps &&
        h(
          'g',
          { clipPath: url('-all'), pointerEvents: 'none' },
          maps.map((href, i) =>
            h('image', {
              key: i,
              href,
              x: 440,
              y: 0,
              width: 680,
              height: 560,
              className: i ? 'reflection' : 'shadow',
              opacity: i && finish === 'matte' ? 0.065 : 1,
            }),
          ),
        ),
    ),
  );
}

// Measured points on the upper lid in the original 1536px photograph.
const lid = [
  [372, 566],
  [430, 522],
  [500, 476],
  [570, 446],
  [640, 425],
  [700, 414],
  [770, 410],
  [840, 415],
  [910, 428],
  [980, 450],
  [1050, 478],
  [1120, 525],
  [1185, 572],
];
function lashes(style, volume) {
  const count = volume === 'full' ? 202 : 110;
  return Array.from({ length: count }, (_, i) => {
    const f = (i + 0.5) / count,
      n = f * (lid.length - 1),
      j = Math.floor(n),
      [x, y] = lid[j].map((v, k) => v + (lid[j + 1][k] - v) * (n - j));
    const arc = Math.sin(f * Math.PI),
      variation = 0.87 + 0.1 * Math.sin(i * 21.62) + 0.08 * Math.sin(i * 2.7);
    const len =
      (style === 'catEye'
        ? 37 + 140 * f
        : style === 'doll'
          ? 48 + 123 * arc ** 2
          : 42 + 80 * arc) * variation;
    const slope =
      (f - 0.39) * 1.75 +
      Math.sin(i * 4.25) * 0.21 +
      (style === 'catEye' ? f * 0.44 : 0);
    const dx = slope * len,
      dy = len * (0.52 + 0.48 * arc);
    // Taper both sides of each curved fibre to a shared point.
    return h('path', {
      key: i,
      d:
        'M' +
        x +
        ' ' +
        y +
        ' q' +
        (dx * 0.57 - 6) +
        ' -9 ' +
        dx +
        ' ' +
        -dy +
        ' Q' +
        (x + dx * 0.57 + 4) +
        ' ' +
        (y - 12) +
        ' ' +
        (x + 3) +
        ' ' +
        y +
        'Z',
      opacity: 0.63 + 0.2 * Math.cos(i),
      fill: '#1c0c09',
    });
  });
}
const Fringe = React.memo(({ style, volume }) =>
  h(
    'svg',
    { viewBox: '0 0 1536 1024', 'aria-hidden': true },
    lashes(style, volume),
  ),
);
export function Eye({ style, volume, zoom = 1, t, base = false }) {
  return h(
    'div',
    { className: 'photo eye' },
    h(
      'div',
      { style: { transform: 'scale(' + zoom + ')' } },
      h('img', { src: asset('iris'), loading: 'lazy', alt: t.concept }),
      !base && h(Fringe, { style, volume }),
    ),
  );
}
export function Compare({
  original,
  changed,
  before,
  after,
  label,
  initial = 50,
  active = true,
}) {
  const [value, setValue] = React.useState(initial);
  function drag(e) {
    const r = e.currentTarget.getBoundingClientRect();
    setValue(
      Math.round(
        Math.min(100, Math.max(0, ((e.clientX - r.left) * 100) / r.width)),
      ),
    );
  }
  return h(
    'div',
    { className: 'compare-view' + (active ? ' comparing' : '') },
    h(
      'div',
      {
        className: 'comparison',
        onPointerDown: (e) => {
          if (!active) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(e);
        },
        onPointerMove: (e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e);
        },
      },
      changed,
      h(
        'div',
        {
          className: 'compare-before',
          hidden: !active,
          style: { clipPath: 'inset(0 ' + (100 - value) + '% 0 0)' },
        },
        original,
      ),
      active &&
        h(
          'div',
          { className: 'compare-line', style: { left: value + '%' } },
          h('span', null, '↔'),
        ),
      active && value > 15 && h('span', { className: 'before-label' }, before),
      active && value < 85 && h('span', { className: 'after-label' }, after),
    ),
    h('input', {
      type: 'range',
      hidden: !active,
      'aria-label': label,
      min: 0,
      max: 100,
      value,
      onChange: (e) => setValue(+e.target.value),
      'aria-valuetext':
        before + ' ' + value + '%, ' + after + ' ' + (100 - value) + '%',
    }),
  );
}
