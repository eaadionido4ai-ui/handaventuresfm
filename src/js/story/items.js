export const ITEMS = [
  {
    id: 'flashlight',
    name: 'Flashlight',
    kind: 'good',
    note: 'Lights the way when the power goes out.',
    icon: '<path d="M7 16h14v8H7z"/><path d="M21 13l7-4v22l-7-4z"/><path d="M32 13l4-2M33 20h4M32 27l4 2"/>',
  },
  {
    id: 'candle',
    name: 'Candles',
    kind: 'bad',
    note: 'Candles can tip over and start a fire. A flashlight is safer.',
    icon: '<rect x="15" y="18" width="10" height="15" rx="1"/><path d="M20 18v-2"/><path d="M20 15c-3.5-3 0-8.5 0-8.5s3.5 5.5 0 8.5z"/><path d="M10 34h20"/>',
  },
  {
    id: 'water',
    name: 'Bottled water',
    kind: 'good',
    note: 'Clean water to drink if the tap stops working.',
    icon: '<path d="M17 5h6v4l3 4v21a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V13l3-4z"/><path d="M14 19h12M14 27h12"/>',
  },
  {
    id: 'console',
    name: 'Game console',
    kind: 'bad',
    note: 'It’s heavy and needs charging. Save the space for things you need.',
    icon: '<rect x="4" y="12" width="32" height="17" rx="8.5"/><path d="M12 17.5v7M8.5 21h7"/><circle cx="26" cy="18.5" r="1.4"/><circle cx="29.5" cy="23" r="1.4"/>',
  },
  {
    id: 'firstaid',
    name: 'First aid kit',
    kind: 'good',
    note: 'For cleaning and covering small cuts and scrapes.',
    icon: '<rect x="6" y="12" width="28" height="21" rx="3"/><path d="M15 12V8.5h10V12"/><path d="M20 17v11M14.5 22.5h11"/>',
  },
  {
    id: 'toy',
    name: 'Small stuffed toy',
    kind: 'ok',
    note: 'A small comfort toy is okay. It can help you feel brave!',
    icon: '<circle cx="12.5" cy="13" r="4.5"/><circle cx="27.5" cy="13" r="4.5"/><circle class="fillp" cx="20" cy="22" r="11"/><circle cx="16.5" cy="20" r=".8"/><circle cx="23.5" cy="20" r=".8"/><path d="M17.5 26c1.6 1.4 3.4 1.4 5 0"/>',
  },
  {
    id: 'whistle',
    name: 'Whistle',
    kind: 'good',
    note: 'Blow it to call for help. It’s louder than shouting.',
    icon: '<path d="M15 15h20v7H23"/><circle class="fillp" cx="15" cy="23" r="8.5"/><circle cx="15" cy="23" r="2.5"/>',
  },
  {
    id: 'powerbank',
    name: 'Power bank',
    kind: 'good',
    note: 'Keeps a phone charged for news and calls.',
    icon: '<rect x="10" y="5" width="20" height="30" rx="4"/><path d="M21.5 11l-5.5 9.5h7L19 29"/>',
  },
  {
    id: 'papers',
    name: 'Papers in a plastic bag',
    kind: 'good',
    note: 'IDs and important papers stay dry in a sealed plastic bag.',
    icon: '<rect x="6" y="9" width="28" height="27" rx="3" stroke-dasharray="3 2.5"/><path d="M13 13h11l4 4v15H13z"/><path d="M16 21h9M16 25h9M16 29h6"/>',
  },
  {
    id: 'medicine',
    name: 'Medicine',
    kind: 'good',
    note: 'Lola’s medicine has to come with the family.',
    icon: '<rect x="12" y="13" width="16" height="21" rx="3"/><rect x="13.5" y="7" width="13" height="6" rx="1.5"/><path d="M20 19v10M15 24h10"/>',
  },
  {
    id: 'clothes',
    name: 'Dry clothes in plastic',
    kind: 'good',
    note: 'Dry clothes help you stay warm and healthy.',
    icon: '<path d="M14 7l-8 5 3 7 4-2v17h14V17l4 2 3-7-8-5c-1 3-3.5 4.5-6 4.5S15 10 14 7z"/>',
  },
];
export const DEFAULT_BAG_ITEMS = [
  'flashlight',
  'candle',
  'water',
  'console',
  'firstaid',
  'toy',
  'whistle',
  'powerbank',
];
export const findItem = (e) => ITEMS.find((t) => t.id === e);
export const SIGNAL_WINDS = {
  1: '39 to 61 km/h winds',
  2: '62 to 88 km/h winds',
  3: '89 to 117 km/h winds',
  4: '118 to 184 km/h winds',
  5: '185 km/h or stronger',
};
export const RAIN_WARNINGS = {
  yellow: { c: '#F5C400', t: 'Yellow Warning', s: 'Flooding possible' },
  orange: { c: '#F28C28', t: 'Orange Warning', s: 'Flooding threatens' },
  red: { c: '#D93025', t: 'Red Warning', s: 'Serious flooding' },
};
