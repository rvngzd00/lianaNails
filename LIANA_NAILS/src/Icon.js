import React from 'react';
const paths = {
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  enter: 'M5 19 19 5M6 5h13v13',
  close: 'M5 5l14 14M5 19 19 5',
  zoom: 'M20.5 20.5l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M7 10.5h7M10.5 7v7',
  compare: 'M12 2v20M9 5H3v14h6m6 0h6V5h-6',
  reset: 'M4 10a8.3 8.3 0 1 1 2 8M4 4v6h6',
  plain: 'M4 20 20 4',
  line: 'M4 20C19 19 5 5 20 4',
  geo: 'M12 3 21 12 12 21 3 12Z',
  flower: 'M12 8C8-1 1 7 8 12c-9 4-1 11 4 4 4 9 11 1 4-4 9-4 1-11-4-4Z',
};
export function Icon({ name }) {
  return React.createElement(
    'svg',
    { className: 'icon ' + name, viewBox: '0 0 24 24', 'aria-hidden': true },
    React.createElement('path', { d: paths[name] }),
  );
}
