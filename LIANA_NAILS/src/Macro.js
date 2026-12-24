import React from 'react';
import { Icon } from './Icon.js';
import { asset } from './visuals.js';
const h = React.createElement;
export function Macro({ item: initial, items, t, onClose, onSelect }) {
  const dialog = React.useRef(null),
    photo = React.useRef(null),
    drag = React.useRef(null);
  const [zoom, setZoom] = React.useState(1),
    [offset, setOffset] = React.useState([0, 0]);
  React.useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    const resize = () => setOffset([0, 0]);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      node.close();
    };
  }, []);
  const [index, setIndex] = React.useState(() => items.indexOf(initial));
  const item = items[index];
  function step(delta) {
    setZoom(1);
    setOffset([0, 0]);
    drag.current = null;
    setIndex((i) => (i + delta + items.length) % items.length);
  }
  function pan(x, y, scale = zoom) {
    const img = photo.current;
    const clamp = (v, d) =>
      Math.sign(v) * Math.min(Math.abs(v), (d * (scale - 1)) / 2);
    setOffset([clamp(x, img.offsetWidth), clamp(y, img.offsetHeight)]);
  }
  function key(e) {
    if (
      items.length > 1 &&
      zoom === 1 &&
      e.target.tagName !== 'INPUT' &&
      ['ArrowLeft', 'ArrowRight'].includes(e.key)
    ) {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
    const controls = dialog.current.querySelectorAll(
      'button,input,[tabindex="0"]',
    );
    if (e.key === 'Tab') {
      const first = controls[0],
        last = controls[controls.length - 1];
      if (document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    }
  }
  return h(
    'dialog',
    {
      className: 'modal',
      ref: dialog,
      'aria-labelledby': 'macro-name',
      onCancel: (e) => {
        e.preventDefault();
        onClose();
      },
      onKeyDown: key,
    },
    h(
      'div',
      { className: 'modal-top' },
      h('h2', { id: 'macro-name', 'aria-live': 'polite' }, t[item.id]),
      h(
        'button',
        { className: 'small-link', onClick: onClose },
        t.close,
        h(Icon, { name: 'close' }),
      ),
    ),
    h(
      'div',
      {
        className: 'zoom-window' + (zoom > 1 ? ' zoomed' : ''),
        onPointerUp: (e) => {
          const start = drag.current;
          if (!start) return;
          drag.current = null;
          const dx = e.clientX - start.x,
            dy = e.clientY - start.y;
          if (
            zoom === 1 &&
            Math.abs(dx) > 55 &&
            Math.abs(dx) > Math.abs(dy) &&
            items.length > 1
          )
            step(dx < 0 ? 1 : -1);
          else if (Math.hypot(dx, dy) < 6) {
            const r = photo.current.getBoundingClientRect();
            const next = zoom === 1 ? 2.3 : 1;
            setZoom(next);
            pan(
              (r.left + r.width / 2 - e.clientX) * next,
              (r.top + r.height / 2 - e.clientY) * next,
              next,
            );
          }
        },
        onPointerCancel: () => {
          drag.current = null;
        },
        tabIndex: 0,
        role: 'group',
        'aria-label': t.pan,
        onPointerDown: (e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, offset };
        },
        onPointerMove: (e) => {
          if (
            drag.current &&
            zoom > 1 &&
            e.currentTarget.hasPointerCapture(e.pointerId)
          )
            pan(
              e.clientX - drag.current.x + drag.current.offset[0],
              e.clientY - drag.current.y + drag.current.offset[1],
            );
        },
        onKeyDown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setZoom(zoom === 1 ? 2.3 : 1);
            setOffset([0, 0]);
          }
          if (zoom === 1) return;
          const delta = {
            ArrowLeft: [50, 0],
            ArrowRight: [-50, 0],
            ArrowUp: [0, 50],
            ArrowDown: [0, -50],
          }[e.key];
          if (delta) {
            e.preventDefault();
            pan(offset[0] + delta[0], offset[1] + delta[1]);
          }
        },
      },
      h('img', {
        key: item.id,
        src: asset(item.id),
        ref: photo,
        draggable: false,
        alt: t[item.id] + ' · ' + t.concept,
        style: {
          transform:
            'translate(' +
            offset[0] +
            'px,' +
            offset[1] +
            'px) scale(' +
            zoom +
            ')',
        },
      }),
    ),
    h(
      'div',
      { className: 'macro-info' },
      h(
        'span',
        null,
        [t[item.color], t[item.finish], item.style && t[item.style]]
          .filter(Boolean)
          .join(' · '),
      ),
      items.length > 1 &&
        h(
          'div',
          { className: 'work-nav' },
          h(
            'button',
            { 'aria-label': t.previous, onClick: () => step(-1) },
            h(Icon, { name: 'arrow' }),
          ),
          h('span', null, '0' + (index + 1) + ' / 0' + items.length),
          h(
            'button',
            { 'aria-label': t.next, onClick: () => step(1) },
            h(Icon, { name: 'arrow' }),
          ),
        ),
    ),
    h(
      'div',
      { className: 'modal-bottom' },
      h(
        'label',
        { className: 'range-label' },
        t.zoom + ' · ' + Math.round(zoom * 100) + '%',
        h('input', {
          type: 'range',
          min: 1,
          max: 4,
          step: 0.1,
          value: zoom,
          onChange: (e) => {
            setZoom(+e.target.value);
            setOffset([0, 0]);
          },
        }),
      ),
      h('small', null, t.concept, h('br'), t.pan),
      h(
        'button',
        { className: 'button light', onClick: () => onSelect(item) },
        t.add,
      ),
    ),
  );
}
