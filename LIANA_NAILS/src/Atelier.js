import React from 'react';
import { Icon } from './Icon.js';
import { shades } from './data.js';
import { Hand, Compare, shade, asset } from './visuals.js';

const h = React.createElement;
export function Atelier({ t, design, finger, update, pick, book }) {
  const [compare, toggle] = React.useState(false);
  const { colors, finish, pattern } = design;
  const mixed = new Set(colors).size > 1;
  const current = finger >= 0 ? colors[finger] : mixed ? 'mix' : colors[0];
  function select(index) {
    toggle(false);
    update({ finger: finger === index ? -1 : index });
  }
  function reset() {
    toggle(false);
    update({
      colors: Array(5).fill('merlot'),
      finish: 'gloss',
      pattern: 'plain',
      finger: -1,
    });
  }
  function choices(key, items) {
    return h(
      'div',
      { className: 'choice-row' },
      h('span', { className: 'eyebrow' }, t[key]),
      h(
        'div',
        { className: 'pills ' + key, role: 'group', 'aria-label': t[key] },
        items.map((value) =>
          h(
            'button',
            {
              key: value,
              'aria-pressed': design[key] === value,
              className: design[key] === value ? 'active' : '',
              onClick: () => update({ [key]: value }),
            },
            key === 'pattern'
              ? h(Icon, { name: value })
              : h('span', {
                  className: 'finish-chip ' + value,
                  style: { '--swatch': shade(colors[Math.max(0, finger)]).hex },
                }),
            t[value],
          ),
        ),
      ),
    );
  }
  return h(
    'section',
    { className: 'atelier', id: 'designer' },
    h(
      'div',
      { className: 'designer-grid' },
      h(
        'div',
        { className: 'atelier-title' },
        h('span', { className: 'eyebrow' }, t.virtual),
        h('h2', null, t.designerA, ' ', h('em', null, t.designerB)),
        h('p', null, t.designerIntro),
      ),
      h(
        'div',
        {
          className:
            'designer-visual compare-grid' +
            (finger !== -1 ? ' inspecting' : ''),
        },
        h(Compare, {
          active: compare,
          label: t.comparison,
          before: t.before,
          after: t.after,
          original: h('img', {
            src: asset('hand'),
            alt: t.before,
            loading: 'lazy',
          }),
          changed: h(Hand, {
            ...design,
            id: 'design',
            onSelect: select,
            selected: finger,
            t,
          }),
        }),
        h(
          'div',
          { className: 'visual-tools' },
          h('small', null, compare ? t.compareNote : t.concept),
          finger >= 0
            ? h(
                'button',
                { onClick: () => select(-1) },
                h(Icon, { name: 'close' }),
                t.preview,
              )
            : h(
                'button',
                { 'aria-pressed': compare, onClick: () => toggle(!compare) },
                h(Icon, { name: 'compare' }),
                t.comparison,
              ),
        ),
      ),
      h(
        'div',
        { className: 'controls' },
        h(
          'div',
          { className: 'finger', role: 'group', 'aria-label': t.finger },
          [-1, 0, 1, 2, 3, 4].map((i) =>
            h(
              'button',
              {
                key: i,
                'aria-pressed': finger === i,
                title: i < 0 ? t.all : t.fingers[i],
                'aria-label':
                  i < 0
                    ? t.all
                    : i + 1 + ' · ' + t.fingers[i] + ' · ' + t[colors[i]],
                onClick: () => select(i),
              },
              i < 0
                ? t.all
                : h(
                    'span',
                    { style: { '--swatch': shade(colors[i]).hex } },
                    i + 1,
                  ),
            ),
          ),
        ),
        h(
          'div',
          { className: 'shade-name', 'aria-live': 'polite' },
          h(
            'span',
            { className: 'eyebrow' },
            finger < 0 ? t.color : t.fingers[finger],
          ),
          h('span', { key: current, className: 'selection' }, t[current]),
        ),
        h(
          'div',
          { className: 'swatches', role: 'group', 'aria-label': t.color },
          shades.map((c) =>
            h(
              'button',
              {
                key: c.id,
                title: t[c.id],
                'aria-label': t[c.id],
                'aria-pressed': current === c.id,
                onClick: () => pick(c.id),
              },
              h('span', { style: { '--swatch': c.hex } }),
            ),
          ),
        ),
        choices('finish', ['gloss', 'matte', 'french']),
        choices('pattern', ['plain', 'line', 'geo', 'flower']),
        h(
          'div',
          { className: 'design-summary' },
          h(Hand, { ...design, id: 'mini', t }),
          h(
            'div',
            null,
            h('strong', null, t[mixed ? 'mix' : colors[0]] + ' · ' + t[finish]),
            h('small', null, t.shape + ' · ' + t[pattern]),
            mixed &&
              h(
                'small',
                null,
                colors.map((c, i) => i + 1 + ' ' + t[c]).join(' / '),
              ),
          ),
        ),
        h(
          'div',
          { className: 'control-actions' },
          h(
            'button',
            { className: 'button light', onClick: book },
            t.add,
            h(Icon, { name: 'enter' }),
          ),
          h(
            'button',
            { className: 'text-link', onClick: reset },
            h(Icon, { name: 'reset' }),
            t.reset,
          ),
        ),
      ),
    ),
  );
}
