export const business = {
  name: 'LIANA NAILS',
  address: 'Dzirnavu iela 100, Rīga, LV-1050',
  addressStatus: 'corroborated, owner confirmation required',
  phone: '+37128789486',
  facebook: 'https://www.facebook.com/1555261378058327/',
  listing: 'https://skaists.lv/m/liana-nails-manikira-studija-riga',
  demo: true,
};
export const shades = [
  { id: 'rose', hex: '#c68e88' },
  { id: 'merlot', hex: '#711b34' },
  { id: 'milk', hex: '#f0ded0' },
  { id: 'red', hex: '#bd2038' },
  { id: 'cocoa', hex: '#61403b' },
  { id: 'ink', hex: '#241e2a' },
  { id: 'olive', hex: '#77785d' },
  { id: 'plum', hex: '#855b83' },
];
// Hand photo is 1536 x 1024. Paths are registered to the original image, not the viewport.
// Outline, free edge, highlight center and tilt (little finger to thumb).
export const masks = [
  [
    'M473 263 Q475 244 493 245 Q513 246 515 268 C517 287 514 310 508 316 Q497 326 481 320 C471 314 471 281 473 263Z',
    'M469 273 Q490 239 521 275 V239 H469Z',
    493,
    265,
    3,
  ],
  [
    'M627 115 Q633 96 653 97 Q680 99 681 127 L674 166 C671 183 661 190 644 186 C628 184 620 177 621 162 Q623 133 627 115Z',
    'M618 134 Q648 87 685 135 V90 H618Z',
    650,
    120,
    9,
  ],
  [
    'M738 53 Q742 26 766 27 Q795 28 798 54 Q799 79 793 106 Q789 125 764 123 C741 122 735 115 735 94Z',
    'M733 65 Q763 13 802 67 V20 H733Z',
    765,
    52,
    4,
  ],
  [
    'M873 125 Q879 94 903 98 C925 100 934 116 929 141 L919 174 Q913 192 891 185 C868 181 865 174 868 156Z',
    'M867 131 Q903 86 935 144 V90 H867Z',
    897,
    130,
    10,
  ],
  [
    'M1043 450 C1056 442 1077 441 1083 453 Q1088 462 1079 484 L1058 540 Q1055 549 1045 545 C1022 537 1012 527 1017 506 Q1025 465 1043 450Z',
    'M1023 482 Q1051 432 1088 475 V429 H1023Z',
    1042,
    464,
    24,
  ],
];
export const gallery = [
  { id: 'pearl', color: 'milk', style: 'minimal', finish: 'gloss' },
  { id: 'scarlet', color: 'red', style: 'bold', finish: 'gloss' },
  { id: 'mocha', color: 'cocoa', style: 'minimal', finish: 'matte' },
  { id: 'roseart', color: 'rose', style: 'bold', finish: 'gloss' },
];
export const campaign = { id: 'campaign', color: 'merlot', finish: 'gloss' };
export const services = [
  'gel',
  'pedicure',
  'extensions',
  'japanese',
  'lashes',
  'brows',
  'wax',
];
