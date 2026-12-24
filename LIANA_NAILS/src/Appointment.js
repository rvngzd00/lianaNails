import React from 'react';
import { Icon } from './Icon.js';
import { services } from './data.js';
import { asset, Hand, Eye } from './visuals.js';
const h = React.createElement;
function rigaTime() {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Riga',
    dateStyle: 'short',
    timeStyle: 'short',
  }).formatToParts(new Date());
  const part = (key) => parts.find((p) => p.type === key).value;
  return {
    date: ['year', 'month', 'day'].map(part).join('-'),
    time: part('hour') + ':' + part('minute'),
  };
}
function validate(s) {
  const now = rigaTime(),
    errors = {};
  if (!s.date || s.date < now.date || s.date.length !== 10)
    errors.date = 'invalidDate';
  if (s.date === now.date && s.time && s.time <= now.time)
    errors.time = 'invalidTime';
  if (!s.name.trim()) errors.name = 'invalidName';
  const value = s.phone.trim();
  const email =
    /^[\p{L}\d_+'%-]+(?:\.[\p{L}\d_+'%-]+)*@(?:[\p{L}\d](?:[\p{L}\d-]*[\p{L}\d])?\.)+\p{L}{2,}$/u;
  const phone = /^\+?(?:\d|\(\d{1,5}\))(?:[ -]?(?:\d|\(\d{1,5}\)))*$/;
  if (
    !email.test(value) &&
    !(phone.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, '')))
  )
    errors.phone = 'invalidPhone';
  return errors;
}
function describe(d, t) {
  if (!d) return t.none;
  if (d.volume) return [t.lashLab, t[d.style], t[d.volume]].join(' · ');
  if (d.id) return [t[d.id], t[d.color], t[d.finish]].join(' · ');
  const palette =
    new Set(d.colors).size === 1
      ? t[d.colors[0]]
      : d.colors.map((c, i) => t.fingers[i] + ' — ' + t[c]).join(', ');
  return [palette, t.shape, t[d.finish], t[d.pattern]].join(' · ');
}
function Reference({ d, t }) {
  if (d.volume) return h(Eye, { ...d, t });
  if (d.id)
    return h('img', { className: 'reference', src: asset(d.id), alt: t[d.id] });
  return h(Hand, { ...d, id: 'selected', t });
}
export function Appointment({
  t,
  service,
  selected,
  changeService,
  remove,
  revision,
}) {
  const [s, set] = React.useState({
    name: '',
    phone: '',
    date: '',
    time: '',
    specialist: '',
    notes: '',
  });
  const [attempted, attempt] = React.useState(false),
    [review, show] = React.useState(false),
    [copyState, copy] = React.useState('copy');
  const summaryRef = React.useRef(null);
  const errors = attempted ? validate(s) : {};
  function reset() {
    show(false);
    copy('copy');
  }
  React.useEffect(() => {
    reset();
    attempt(false);
  }, [revision, selected, service]);
  React.useEffect(() => copy('copy'), [t]);
  const onChange = (e) => {
    reset();
    set({ ...s, [e.target.name]: e.target.value });
  };
  function field(name, type = 'text', required = false) {
    const error = errors[name];
    return h(
      'div',
      { className: 'field' },
      h(
        'label',
        { htmlFor: name },
        t[name],
        !required && h('small', null, ' · ' + t.optional),
      ),
      h(type === 'textarea' ? 'textarea' : 'input', {
        name,
        id: name,
        type: type === 'textarea' ? undefined : type,
        rows: 2,
        required,
        value: s[name],
        min: name === 'date' ? rigaTime().date : undefined,
        onChange,
        autoComplete: name === 'name' ? 'name' : 'off',
        'aria-invalid': !!error,
        'aria-describedby': error ? name + '-error' : undefined,
      }),
      error &&
        h(
          'span',
          { id: name + '-error', className: 'error', role: 'alert' },
          t[error],
        ),
    );
  }
  const desc = describe(selected, t);
  const rows = [
    ['service', t[service]],
    ['specialist', s.specialist.trim() || t.any],
    ['date', s.date],
    ['time', s.time || t.any],
    ['name', s.name.trim()],
    ['phone', s.phone.trim()],
    ['selected', desc],
    ['notes', s.notes.trim() || '—'],
  ];
  const summary = rows.map(([key, v]) => t[key] + ': ' + v).join('\n');
  function submit(e) {
    e.preventDefault();
    const first = Object.keys(validate(s))[0];
    attempt(true);
    show(!first);
    if (first)
      requestAnimationFrame(() => {
        const input = document.getElementById(first);
        input.focus({ preventScroll: true });
        input.scrollIntoView({ block: 'center' });
      });
    else requestAnimationFrame(() => summaryRef.current?.focus());
  }
  async function copyText() {
    try {
      await navigator.clipboard.writeText(summary);
      copy('copied');
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(summaryRef.current.querySelector('dl'));
      copy('copyError');
    }
  }
  return h(
    'section',
    { id: 'appointment', className: 'section booking', tabIndex: -1 },
    h(
      'div',
      { className: 'booking-intro' },
      h(
        'div',
        { className: 'section-head' },
        h('span', { className: 'eyebrow' }, t.book),
        h('h2', null, t.requestA, ' ', h('em', null, t.requestB)),
        h('p', null, t.requestNote),
      ),
      h(
        'figure',
        { className: 'drop-study' },
        h('img', { src: asset('drop'), alt: t.drop, loading: 'lazy' }),
        h('figcaption', null, t.concept),
      ),
    ),
    h(
      'form',
      { className: 'booking-form', onSubmit: submit, noValidate: true },
      h(
        'fieldset',
        null,
        h('legend', null, h('span', { className: 'num' }, '01'), t.plan),
        h(
          'label',
          { className: 'field' },
          t.service,
          h(
            'span',
            { className: 'service-picker' },
            h('span', { 'aria-hidden': true }, t[service]),
            h(
              'select',
              {
                'aria-label': t.service,
                value: service,
                onChange: (e) => changeService(e.target.value),
              },
              services.map((id) => h('option', { key: id, value: id }, t[id])),
            ),
          ),
        ),
        selected
          ? h(
              'div',
              { className: 'booking-design' },
              h(Reference, { d: selected, t }),
              h(
                'div',
                null,
                h('strong', null, t.selected),
                h('p', null, desc),
                h('small', null, t.concept),
                h(
                  'button',
                  { type: 'button', className: 'small-link', onClick: remove },
                  t.remove,
                ),
              ),
            )
          : ['gel', 'pedicure', 'extensions', 'japanese'].includes(service) &&
              h(
                'a',
                { href: '#designer', className: 'small-link' },
                t.explore,
                h(Icon, { name: 'enter' }),
              ),
        field('specialist'),
        h(
          'div',
          { className: 'form-pair' },
          field('date', 'date', true),
          field('time', 'time'),
        ),
      ),
      h(
        'fieldset',
        null,
        h('legend', null, h('span', { className: 'num' }, '02'), t.details),
        h(
          'div',
          { className: 'form-pair' },
          field('name', 'text', true),
          field('phone', 'text', true),
        ),
        field('notes', 'textarea'),
      ),
      h(
        'button',
        { className: 'button dark', type: 'submit' },
        t.review,
        h(Icon, { name: 'arrow' }),
      ),
      review &&
        h(
          'div',
          {
            className: 'request-summary',
            tabIndex: -1,
            ref: summaryRef,
            role: 'status',
          },
          h('h3', null, t.ready),
          h(
            'dl',
            null,
            rows.map(([key, value]) =>
              h('div', { key }, h('dt', null, t[key]), h('dd', null, value)),
            ),
          ),
          h(
            'button',
            { className: 'button outline', type: 'button', onClick: copyText },
            t[copyState],
          ),
        ),
    ),
  );
}
