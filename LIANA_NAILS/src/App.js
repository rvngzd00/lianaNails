import React from 'react';
import { messages } from './i18n.js';
import { business, campaign, gallery, services, shades } from './data.js';
import { asset, Eye, Compare } from './visuals.js';
import { Macro } from './Macro.js';
import { Atelier } from './Atelier.js';
import { Icon } from './Icon.js';
import { Appointment } from './Appointment.js';
const h = React.createElement,
  el = (tag, props, ...children) => h(tag, props, ...children.flat(Infinity)),
  btn = (text, onClick, props = {}) =>
    el('button', { type: 'button', onClick, ...props }, text);
const local = (key, defaultValue) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? defaultValue;
  } catch {
    return defaultValue;
  }
};
const store = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};
function Heading({ n, title, desc }) {
  return el(
    'div',
    { className: 'section-head' },
    el('span', { className: 'eyebrow' }, n),
    el('h2', null, title),
    desc && el('p', null, desc),
  );
}
class App extends React.Component {
  constructor(p) {
    super(p);
    const lang = local('ln.lang', 'lv'),
      saved = local('ln.saved', []),
      design = local('ln.design', {});
    this.state = {
      lang: ['lv', 'en', 'ru'].includes(lang) ? lang : 'lv',
      menu: false,
      colors:
        Array.isArray(design.colors) &&
        design.colors.length === 5 &&
        design.colors.every((v) => shades.some((c) => c.id === v))
          ? design.colors
          : Array(5).fill('merlot'),
      finish: ['matte', 'gloss', 'french'].includes(design.finish)
        ? design.finish
        : 'gloss',
      pattern: ['geo', 'flower', 'line'].includes(design.pattern)
        ? design.pattern
        : 'plain',
      finger: -1,
      filter: 'allStyles',
      filterColor: '',
      modal: null,
      saved: Array.isArray(saved) ? saved : [],
      selected: null,
      service: 'gel',
      revision: 0,
      style: 'classic',
      volume: 'light',
      eyeZoom: 1,
    };
    this.onKey = this.onKey.bind(this);
    this.onScroll = () =>
      document
        .querySelector('.header')
        ?.classList.toggle('solid', window.scrollY > 24);
  }
  componentDidMount() {
    this.updateLanguage();
    this.onScroll();
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('keydown', this.onKey);
  }
  componentWillUnmount() {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('keydown', this.onKey);
  }
  componentDidUpdate(prev, s) {
    const { lang, colors, finish, pattern, saved } = this.state;
    if (s.saved !== saved) store('ln.saved', saved);
    if (s.lang !== lang) this.updateLanguage();
    if (s.colors !== colors || s.finish !== finish || s.pattern !== pattern)
      store('ln.design', { colors, finish, pattern });
  }
  updateLanguage() {
    const lang = this.state.lang in messages ? this.state.lang : 'lv';
    document.documentElement.lang = lang;
    document.title = 'LIANA NAILS — ' + messages[lang].footer;
    document.querySelector('meta[name=description]').content =
      messages[lang].intro + ' ' + messages[lang].demo;
  }

  onKey(e) {
    if (e.key === 'Escape' && this.state.menu) {
      this.set('menu', false);
      document.querySelector('.menu-button').focus();
    }
  }
  set(k, v) {
    this.setState({ [k]: v });
  }
  open(e, item) {
    this.trigger = e.currentTarget;
    this.set('modal', item);
  }
  close() {
    this.setState({ modal: null }, () =>
      this.trigger?.focus({ preventScroll: true }),
    );
  }
  goBook(service, selected) {
    this.setState(
      (s) => ({
        service,
        selected: selected === undefined ? s.selected : selected,
        menu: false,
        modal: null,
        revision: s.revision + 1,
      }),
      () => {
        const section = document.getElementById('appointment');
        section.focus({ preventScroll: true });
        section.scrollIntoView();
      },
    );
  }
  pick(id) {
    this.setState((s) => ({
      colors: s.colors.map((c, i) =>
        s.finger === -1 || s.finger === i ? id : c,
      ),
    }));
  }
  save(id) {
    this.setState((s) => {
      const saved = s.saved.includes(id)
        ? s.saved.filter((x) => x !== id)
        : [...s.saved, id];
      return { saved };
    });
  }

  render() {
    const s = this.state,
      t = messages[s.lang];
    const nav = [
      ['services', 'services'],
      ['designer', 'design'],
      ['gallery', 'gallery'],
      ['contact', 'contact'],
    ];
    const design = { colors: s.colors, finish: s.finish, pattern: s.pattern };
    const lash = { style: s.style, volume: s.volume };
    const filtered = gallery.filter(
      (g) =>
        (s.filter === 'allStyles' ||
          s.filter === g.style ||
          (s.filter === 'saved' && s.saved.includes(g.id))) &&
        (!s.filterColor || s.filterColor === g.color),
    );
    const options = (items, key) =>
      el(
        'div',
        {
          className: 'pills ' + key,
          role: 'group',
          'aria-label': t[key] || t.style,
        },
        items.map((v) =>
          btn(t[v], () => this.set(key, v), {
            key: v,
            'aria-pressed': s[key] === v,
            className: s[key] === v ? 'active' : '',
          }),
        ),
      );
    return el(
      React.Fragment,
      null,
      el('a', { className: 'skip', href: '#top' }, t.skip),
      el(
        'header',
        {
          className: 'header',
          onBlur: (e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              this.set('menu', false);
          },
        },
        el(
          'a',
          {
            className: 'brand',
            href: '#top',
            onClick: () => this.set('menu', false),
          },
          'LIANA',
          el('i', null, 'NAILS'),
        ),
        el(
          'nav',
          {
            className: s.menu ? 'nav open' : 'nav',
            id: 'navigation',
            'aria-label': t.menu,
          },
          [...nav, ['appointment', 'book']].map(([id, key]) =>
            el(
              'a',
              {
                key: id,
                href: '#' + id,
                onClick: () => this.set('menu', false),
              },
              t[key],
            ),
          ),
        ),
        el(
          'div',
          { className: 'header-actions' },
          el(
            'div',
            { className: 'languages', role: 'group', 'aria-label': t.language },
            ['lv', 'en', 'ru'].map((lang) =>
              btn(
                lang.toUpperCase(),
                () => {
                  store('ln.lang', lang);
                  this.setState({ lang, menu: false });
                },
                { key: lang, lang, 'aria-pressed': s.lang === lang },
              ),
            ),
          ),
          el(
            'a',
            { href: '#appointment', className: 'button dark header-book' },
            t.book,
            el(Icon, { name: 'enter' }),
          ),
          btn(
            el(
              'svg',
              { viewBox: '0 0 24 24', className: 'icon', 'aria-hidden': true },
              el('path', {
                d: s.menu ? 'M4 4L20 20M4 20L20 4' : 'M2 7H22 M2 16H22',
              }),
            ),
            () =>
              this.setState({ menu: !s.menu }, () => {
                if (this.state.menu) document.querySelector('nav a').focus();
              }),
            {
              className: 'menu-button',
              'aria-label': t.menu,
              'aria-expanded': s.menu,
              'aria-controls': 'navigation',
            },
          ),
        ),
      ),
      el(
        'main',
        { id: 'top' },
        el(
          'section',
          { className: 'hero' },
          el(
            'div',
            { className: 'hero-art' },
            el('img', {
              src: asset('campaign'),
              alt: t.concept,
              fetchpriority: 'high',
            }),
          ),
          el(
            'div',
            { className: 'hero-copy' },
            el('span', { className: 'eyebrow' }, t.location),
            el('h1', null, t.heroA, el('em', null, t.heroB)),
            el('p', null, t.intro),
            el(
              'div',
              { className: 'hero-actions' },
              el(
                'a',
                { className: 'button light', href: '#appointment' },
                t.book,
                el(Icon, { name: 'enter' }),
              ),
              el(
                'a',
                { className: 'text-link', href: '#designer' },
                t.explore,
                el(Icon, { name: 'arrow' }),
              ),
            ),
          ),
          el(
            'div',
            { className: 'hero-foot' },
            el('small', null, t.demo),
            btn(
              [
                el('span', { className: 'sample', key: 'color' }),
                el(
                  'span',
                  { key: 'name' },
                  t.campaign,
                  el('small', null, t.concept),
                ),
                el(
                  'span',
                  { className: 'inspect', key: 'inspect', 'aria-hidden': true },
                  el(Icon, { name: 'zoom' }),
                ),
              ],
              (e) => this.open(e, campaign),
              {
                className: 'edition',
                'aria-haspopup': 'dialog',
                title: t.zoom,
              },
            ),
          ),
        ),
        el(
          'section',
          { className: 'section services', id: 'services' },
          el(Heading, {
            n: t.services,
            title: t.serviceIntro,
            desc: t.serviceNote,
          }),
          el(
            'div',
            { className: 'service-layout' },
            el(
              'figure',
              { className: 'service-photo' },
              el('img', {
                src: asset('lacquer'),
                loading: 'lazy',
                alt: t.concept,
              }),
              el('figcaption', null, t.concept),
            ),
            el(
              'div',
              { className: 'service-list' },
              services.map((id, i) =>
                el(
                  'article',
                  { key: id },
                  el(
                    'span',
                    { className: 'num' },
                    String(i + 1).padStart(2, '0'),
                  ),
                  el(
                    'div',
                    null,
                    el('h3', null, t[id]),
                    id === 'gel' && el('p', null, t.price),
                    id === 'lashes' &&
                      el(
                        'a',
                        { href: '#lashes', className: 'small-link' },
                        t.lashLab,
                      ),
                  ),
                  btn(
                    el(Icon, { name: 'enter' }),
                    () => this.goBook(id, null),
                    {
                      'aria-label': t.choose + ' · ' + t[id],
                      className: 'small-link',
                    },
                  ),
                ),
              ),
            ),
          ),
          el(
            'aside',
            { className: 'slots' },
            el(
              'div',
              null,
              el('h3', null, t.slots),
              el('p', null, t.slotsNote),
            ),
            el(
              'a',
              { href: '#contact', className: 'button outline' },
              t.contact,
            ),
          ),
        ),
        el(Atelier, {
          t,
          design,
          finger: s.finger,
          pick: (id) => this.pick(id),
          update: (patch) => this.setState(patch),
          book: () => this.goBook('gel', design),
        }),
        el(
          'section',
          { className: 'section', id: 'gallery' },
          el(Heading, { n: t.gallery, title: t.galleryA, desc: t.galleryNote }),
          el(
            'div',
            { className: 'filter-bar' },
            options(['allStyles', 'minimal', 'bold', 'saved'], 'filter'),
            el(
              'select',
              {
                'aria-label': t.color,
                value: s.filterColor,
                onChange: (e) => this.set('filterColor', e.target.value),
              },
              el('option', { value: '' }, t.anyColor),
              gallery.map((g) =>
                el('option', { key: g.id, value: g.color }, t[g.color]),
              ),
            ),
          ),
          el(
            'div',
            { className: 'gallery-grid', 'data-count': filtered.length },
            !filtered.length && el('p', { role: 'status' }, t.empty),
            filtered.map((g) =>
              el(
                'article',
                { className: 'gallery-item', key: g.id },
                btn(
                  el('img', {
                    src: asset(g.id),
                    loading: 'lazy',
                    alt: t[g.id] + ' · ' + t.concept,
                  }),
                  (e) => this.open(e, g),
                  {
                    className: 'gallery-image',
                    'aria-label': t.zoom + ' ' + t[g.id],
                  },
                ),
                el(
                  'div',
                  { className: 'gallery-caption' },
                  el(
                    'div',
                    null,
                    el(
                      'h3',
                      null,
                      el(
                        'span',
                        { className: 'num' },
                        '0' + (gallery.indexOf(g) + 1),
                      ),
                      t[g.id],
                    ),
                    el('small', null, t[g.style] + ' · ' + t[g.finish]),
                  ),
                  btn(
                    el(
                      'svg',
                      {
                        viewBox: '0 0 24 24',
                        width: 24,
                        height: 24,
                        stroke: 'currentColor',
                        strokeWidth: 1.35,
                        fill: s.saved.includes(g.id) ? 'currentColor' : 'none',
                        'aria-hidden': true,
                      },
                      el('path', {
                        d: 'M12 21C9 18 2 14 2 8A5 5 0 0 1 12 7A5 5 0 0 1 22 8C22 14 15 18 12 21Z',
                      }),
                    ),
                    () => this.save(g.id),
                    {
                      'aria-label':
                        (s.saved.includes(g.id) ? t.unsave : t.save) +
                        ' · ' +
                        t[g.id],
                      'aria-pressed': s.saved.includes(g.id),
                      className: 'heart',
                    },
                  ),
                ),
                btn(t.add, () => this.goBook('gel', g), {
                  className: 'small-link',
                }),
              ),
            ),
          ),
        ),
        el(
          'section',
          { className: 'section lash', id: 'lashes' },
          el(
            'div',
            null,
            el(Heading, {
              n: t.lashLab,
              title: t.lashHeading,
              desc: t.lashNote,
            }),
            el(
              'div',
              { className: 'lash-controls' },
              el('span', { className: 'eyebrow' }, t.style),
              options(['classic', 'catEye', 'doll'], 'style'),
              el('span', { className: 'eyebrow' }, t.volume),
              options(['light', 'full'], 'volume'),
              el(
                'label',
                { className: 'range-label' },
                t.zoom,
                el('input', {
                  type: 'range',
                  min: 1,
                  max: 1.55,
                  step: 0.05,
                  value: s.eyeZoom,
                  onChange: (e) => this.set('eyeZoom', +e.target.value),
                }),
              ),
              btn(t.consult, () => this.goBook('lashes', lash), {
                className: 'button dark',
              }),
            ),
          ),
          el(Compare, {
            label: t.lashLab,
            initial: 27,
            before: t.natural,
            after: t.simulation,
            original: el(Eye, { t, zoom: s.eyeZoom, base: true }),
            changed: el(Eye, { t, ...lash, zoom: s.eyeZoom }),
          }),
        ),
        el(Appointment, {
          t,
          service: s.service,
          selected: s.selected,
          revision: s.revision,
          changeService: (service) =>
            this.setState({
              service,
              selected:
                s.selected &&
                (s.selected.volume
                  ? service === 'lashes'
                  : ['gel', 'pedicure', 'extensions', 'japanese'].includes(
                      service,
                    ))
                  ? s.selected
                  : null,
            }),
          remove: () => this.set('selected', null),
        }),
        el(
          'section',
          { id: 'contact', className: 'contact section' },
          el(Heading, { n: t.contact, title: 'LIANA NAILS' }),
          el(
            'div',
            null,
            el('p', null, business.address),
            el('small', null, t.addressNote),
          ),
          el(
            'div',
            { className: 'contact-links' },
            el(
              'a',
              { href: 'tel:' + business.phone },
              t.call + ' · +371 28 789 486',
            ),
            el(
              'a',
              { href: business.listing, target: '_blank', rel: 'noreferrer' },
              t.profile + ' ↗',
            ),
            el(
              'a',
              {
                href:
                  'https://www.google.com/maps/search/?api=1&query=' +
                  encodeURIComponent(business.address),
                target: '_blank',
                rel: 'noreferrer',
              },
              t.directions + ' ↗',
            ),
          ),
        ),
      ),

      el(
        'footer',
        null,
        el('span', null, 'LIANA NAILS'),
        el('span', null, t.demo),
        el('a', { href: '#top' }, t.location),
      ),
      s.modal &&
        el(Macro, {
          item: s.modal,
          items: s.modal === campaign ? [campaign] : filtered,
          t,
          onClose: () => this.close(),
          onSelect: (g) => this.goBook('gel', g),
        }),
    );
  }
}
export default App;
