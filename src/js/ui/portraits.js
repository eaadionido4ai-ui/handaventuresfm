export const CHARACTER_NAMES = {
  you: 'You',
  mama: 'Mama',
  papa: 'Papa',
  lola: 'Lola',
  migo: 'Migo',
  tonton: 'Tonton',
  kuya: 'Kuya Jojo',
  radio: 'Radio',
  teacher: 'Ma’am Joy',
  tanod: 'Tanod Ben',
  firefighter: 'Firefighter',
  police: 'Police officer',
  neighbor: 'Tita Bing',
  pa: 'Principal',
  door: 'Voice at the door',
};
export const EMBLEMS = {
  star: '<path d="M50 25l6.6 15.6 17 1.4-12.9 11.2 3.9 16.6L50 61l-14.6 8.8 3.9-16.6L26.4 42l17-1.4z" fill="#fff"/>',
  house: '<path d="M28 52L50 32l22 20v20H28z" fill="#fff"/><rect x="45" y="56" width="10" height="16" fill="COL"/>',
  umbrella:
    '<path d="M27 53a23 23 0 0 1 46 0z" fill="#fff"/><path d="M50 53v15a5 5 0 0 1-10 0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>',
  cyclone:
    '<circle cx="50" cy="50" r="8" fill="none" stroke="#fff" stroke-width="5.5"/><path d="M50 42C50 29 61 24 72 27M50 58C50 71 39 76 28 73" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>',
  wave: '<path d="M24 44 q6.5 -8 13 0 t13 0 t13 0 t13 0M24 58 q6.5 -8 13 0 t13 0 t13 0 t13 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  crack:
    '<path d="M32 72 V38 L50 26 L68 38 V72Z" fill="#fff"/><path d="M51 31 l-5 11 7 9 -6 10 4 10" fill="none" stroke="COL" stroke-width="3.5" stroke-linejoin="round"/>',
  flame:
    '<path d="M50 24 C58 36 70 42 66 58 C63 70 54 74 50 74 C42 74 34 68 34 58 C34 48 42 44 44 36 C48 42 50 46 52 46 C54 38 52 30 50 24Z" fill="#fff"/>',
  door: '<rect x="35" y="25" width="30" height="50" rx="2" fill="#fff"/><circle cx="58" cy="52" r="3.2" fill="COL"/>',
  unknown:
    '<text x="50" y="66" text-anchor="middle" font-size="46" font-weight="800" fill="#fff" font-family="Bowlby One, sans-serif">?</text>',
};
const INK = '#1F1A17';
const PEOPLE = {
  youGirl: {
    bg: '#FFD36B',
    skin: '#D7A178',
    shirt: '#E4473A',
    kid: true,
    back: `<circle cx="15.5" cy="21" r="6.2" fill="${INK}"/><circle cx="48.5" cy="21" r="6.2" fill="${INK}"/><rect x="19" y="18.5" width="3.2" height="5" rx="1.2" fill="#2E6FD0"/><rect x="41.8" y="18.5" width="3.2" height="5" rx="1.2" fill="#2E6FD0"/>`,
    front: `<path d="M18.5 28 C18 15 25 12 32 12 C39 12 46 15 45.5 28 C43 21 37 18.5 32 21.5 C27 18.5 21 21 18.5 28Z" fill="${INK}"/>`,
  },
  youBoy: {
    bg: '#8FD0F5',
    skin: '#B87A4C',
    shirt: '#2E6FD0',
    kid: true,
    front: `<path d="M18.5 27 C17.5 15 25 11 32 11 C39 11 46.5 15 45.5 27 C43.5 21 40 19 36 19.5 L34 16.5 L31.5 20 L28 17.5 L26.5 20.5 C22.5 21 20 23.5 18.5 27Z" fill="${INK}"/>`,
  },
  mama: {
    bg: '#F7B9A8',
    skin: '#C88A5C',
    shirt: '#2A9D8F',
    back: `<path d="M17 31 C15.5 14 24 10 32 10 C40 10 48.5 14 47 31 C47.5 37 48.5 42 46.5 47 L17.5 47 C15.5 42 16.5 37 17 31Z" fill="${INK}"/>`,
    front: `<path d="M19 27 C19.5 15 27 11.5 34 12 C41 12.5 45.5 18 45 26 C41 20 34 17.5 27 21 C24 22.5 21 24.5 19 27Z" fill="${INK}"/>`,
    extra: '<circle cx="19" cy="34" r="1.6" fill="#F4B400"/><circle cx="45" cy="34" r="1.6" fill="#F4B400"/>',
  },
  papa: {
    bg: '#B9DBA3',
    skin: '#A86D44',
    shirt: '#3E7D4F',
    front: `<path d="M19 25 C19 15 25 12 32 12 C39 12 45 15 45 25 C43 19 38 17.5 32 17.5 C26 17.5 21 19 19 25Z" fill="${INK}"/>`,
    shirtx:
      '<path d="M26.5 46 l5.5 5.5 5.5 -5.5" fill="none" stroke="#2A5A37" stroke-width="2.2" stroke-linejoin="round"/>',
    extra: `<path d="M26.8 32.6 q2.6-2 5.2-.4 q2.6-1.6 5.2.4 q-2.2 1.9-5.2.8 q-3 1.1-5.2-.8Z" fill="${INK}"/>`,
    mouthY: 1,
  },
  lola: {
    bg: '#D9C6EE',
    skin: '#C88A5C',
    shirt: '#7B5EA7',
    browC: '#9C9893',
    back: '<circle cx="32" cy="11.5" r="6.2" fill="#D4D2CF"/>',
    front:
      '<path d="M19 26 C19 15 25 13 32 13 C39 13 45 15 45 26 C42 19 37 17 32 18 C27 17 22 19 19 26Z" fill="#D4D2CF"/>',
    extra:
      '<g fill="none" stroke="#5B4636" stroke-width="1.4"><circle cx="27" cy="29.5" r="3.9"/><circle cx="37" cy="29.5" r="3.9"/><path d="M30.9 29.5h2.2"/></g>',
  },
  migo: {
    bg: '#B8E6D8',
    skin: '#D7A178',
    shirt: '#F4B400',
    kid: true,
    shirtx: '<path d="M12.5 54h39M11 59.5h42" stroke="#D97F00" stroke-width="2.2"/>',
    shirtxTall: '<path d="M11.5 54h41M9 60h46M8 66h48M7.5 72h49M7.2 78h49.6" stroke="#D97F00" stroke-width="2.2"/>',
    front: `<path d="M20 25 C20 16 26 13 32 13 C38 13 44 16 44 25 C40 21 36 20 32 20 C28 20 24 21 20 25Z" fill="${INK}"/><path d="M31 13.5 q1.5-5.5 6-4.5 q-3.5 1-3.5 4.5Z" fill="${INK}"/>`,
  },
  tonton: {
    bg: '#FFC99A',
    skin: '#A86D44',
    shirt: '#F26B3A',
    kid: true,
    front:
      '<path d="M18 23 C18 12 26 9 32 9 C38 9 46 12 46 23 C40 20 24 20 18 23Z" fill="#2B59C3"/><path d="M18.5 21.5 C14 20.5 11 21.5 9.5 24 C12.5 25 15.5 25 19 24Z" fill="#1E3F8F"/><circle cx="32" cy="9.6" r="1.5" fill="#1E3F8F"/>',
  },
  kuya: {
    bg: '#C9D3F2',
    skin: '#B87A4C',
    shirt: '#5A4FCF',
    front: `<path d="M18.5 27 C17 13 25 9.5 32 10 C40 10 47 14 45.5 27 C44 22 42 19 38 18 C35 20 30 20 27 18 C23 19 20 22 18.5 27Z" fill="${INK}"/>`,
  },
  teacher: {
    bg: '#F9D5E5',
    skin: '#C88A5C',
    shirt: '#8E3B5A',
    back: `<path d="M17.5 33 C16 16 24 10.5 32 10.5 C40 10.5 48 16 46.5 33 C46.5 38 44.5 41 41.5 41 L22.5 41 C19.5 41 17.5 38 17.5 33Z" fill="${INK}"/>`,
    front: `<path d="M19 26.5 C19.5 16 26 12 32 12 C38 12 44.5 16 45 26.5 C42 21 37 18.5 31 19.5 C26 20.5 21.5 23 19 26.5Z" fill="${INK}"/>`,
    shirtx:
      '<path d="M24.5 46.5 L32 57 L39.5 46.5" fill="none" stroke="#2E6FD0" stroke-width="1.6"/><rect x="28.5" y="56" width="7" height="9" rx="1.2" fill="#FFFFFF" stroke="#2E6FD0" stroke-width="1.2"/>',
    extra: '<circle cx="19" cy="34" r="1.4" fill="#E9E1D0"/><circle cx="45" cy="34" r="1.4" fill="#E9E1D0"/>',
  },
  tanod: {
    bg: '#FFE0A3',
    skin: '#A86D44',
    shirt: '#1F3A68',
    shirtx:
      '<path d="M12 66 C12 54 18 48.5 25.5 46.8 L28.5 66Z M52 66 C52 54 46 48.5 38.5 46.8 L35.5 66Z" fill="#F28C28"/><path d="M14 58 H27.5 M36.5 58 H50" stroke="#FFE066" stroke-width="2.2"/>',
    shirtxTall:
      '<path d="M9 84 C9 62 16 50 25.5 46.8 L28.5 84Z M55 84 C55 62 48 50 38.5 46.8 L35.5 84Z" fill="#F28C28"/><path d="M11 62 H27.5 M36.5 62 H53 M10 72 H28 M36 72 H54" stroke="#FFE066" stroke-width="2.2"/>',
    front:
      '<path d="M18 22 C18 13 25 9.5 32 9.5 C39 9.5 46 13 46 22 C40 19.5 24 19.5 18 22Z" fill="#1F3A68"/><path d="M17 21.5 C22 23.5 42 23.5 47 21.5 L47.5 23 C42 25.2 22 25.2 16.5 23Z" fill="#152B4F"/><text x="32" y="18.2" text-anchor="middle" font-size="4.6" font-weight="800" fill="#FFE066" font-family="Grandstander, Trebuchet MS, sans-serif">TANOD</text>',
  },
  firefighter: {
    bg: '#FFD2C2',
    skin: '#B87A4C',
    shirt: '#C9A05A',
    shirtx:
      '<path d="M10 58 H54 M9 63 H55" stroke="#E6E6E6" stroke-width="2.4"/><path d="M10 60.5 H54" stroke="#F4D35E" stroke-width="1.2"/>',
    shirtxTall:
      '<path d="M9 62 H55 M8 70 H56" stroke="#E6E6E6" stroke-width="2.6"/><path d="M9 66 H55" stroke="#F4D35E" stroke-width="1.4"/>',
    front:
      '<path d="M16.5 22 C16.5 11 24 7 32 7 C40 7 47.5 11 47.5 22Z" fill="#D62828"/><path d="M12 21 C20 24 44 24 52 21 L52.5 23.5 C44 27 20 27 11.5 23.5Z" fill="#A61B1B"/><path d="M32 7.5 V21" stroke="#A61B1B" stroke-width="2"/><rect x="28.5" y="11" width="7" height="8" rx="1.5" fill="#F4D35E" stroke="#A61B1B" stroke-width="1"/>',
  },
  police: {
    bg: '#CFE3FF',
    skin: '#C88A5C',
    shirt: '#2B4C8C',
    shirtx:
      '<path d="M39 52 l2.5 -2 2.5 2 -0.8 3.4 -1.7 1 -1.7 -1Z" fill="#F4D35E" stroke="#1E2F57" stroke-width=".6"/><path d="M26.5 46 l5.5 4.5 5.5 -4.5" fill="none" stroke="#1E2F57" stroke-width="1.8"/>',
    front:
      '<path d="M17 20.5 C17 12.5 24.5 9 32 9 C39.5 9 47 12.5 47 20.5Z" fill="#1E2F57"/><path d="M17.5 20 C23 22.8 41 22.8 46.5 20 L47 22.3 C41 25 23 25 17 22.3Z" fill="#0F1A33"/><circle cx="32" cy="15" r="2.4" fill="#F4D35E"/>',
  },
  neighbor: {
    bg: '#FFE4B5',
    skin: '#D7A178',
    shirt: '#E76F51',
    back: `<g fill="${INK}"><circle cx="20" cy="22" r="6"/><circle cx="26" cy="15" r="6"/><circle cx="34" cy="12.5" r="6.5"/><circle cx="42" cy="16" r="6"/><circle cx="46" cy="24" r="5.5"/><circle cx="18" cy="31" r="4.5"/><circle cx="46.5" cy="32" r="4.5"/></g>`,
    front: `<path d="M20 25 C21 17 27 14.5 32 15 C38 15 43 17.5 44 25 C40 21.5 35.5 20.5 32 21.5 C28 20.5 24 21.5 20 25Z" fill="${INK}"/>`,
    shirtx:
      '<g fill="#FFFFFF" opacity=".85"><circle cx="20" cy="56" r="1.6"/><circle cx="27" cy="60" r="1.6"/><circle cx="40" cy="57" r="1.6"/><circle cx="46" cy="61" r="1.6"/><circle cx="33" cy="62" r="1.6"/></g>',
  },
};
const OBJECTS = {
  radio: {
    bg: '#F2E2B8',
    fy: 28,
    body: '<path d="M44 26 L52 11" stroke="#3B2F25" stroke-width="2.2" stroke-linecap="round"/><circle cx="52" cy="11" r="2.2" fill="#3B2F25"/><path d="M56 8 q3 3 0 6M59.5 5 q5 6 0 12" fill="none" stroke="#C0392B" stroke-width="1.6" stroke-linecap="round"/><rect x="10" y="25" width="44" height="28" rx="6" fill="#D2483A" stroke="#3B2F25" stroke-width="2"/><circle cx="23" cy="39" r="8.5" fill="#2E2A28"/><g fill="#8A8480"><circle cx="20" cy="36" r="1"/><circle cx="23" cy="36" r="1"/><circle cx="26" cy="36" r="1"/><circle cx="20" cy="39" r="1"/><circle cx="23" cy="39" r="1"/><circle cx="26" cy="39" r="1"/><circle cx="20" cy="42" r="1"/><circle cx="23" cy="42" r="1"/><circle cx="26" cy="42" r="1"/></g><rect x="35" y="31" width="14" height="7" rx="1.5" fill="#F7E9C0" stroke="#3B2F25" stroke-width="1.2"/><path d="M39 31v7" stroke="#C0392B" stroke-width="1.2"/><circle cx="42" cy="45.5" r="3.2" fill="#F4B400" stroke="#3B2F25" stroke-width="1.2"/>',
  },
  pa: {
    bg: '#E3E8F2',
    fy: 22,
    body: '<path d="M17 40 V60" stroke="#3B2F25" stroke-width="2.6"/><rect x="11" y="27" width="9" height="13" rx="2" fill="#7A8396" stroke="#3B2F25" stroke-width="2"/><path d="M20 27 L33 27 L47 17 V50 L33 40 L20 40Z" fill="#AEB6C6" stroke="#3B2F25" stroke-width="2" stroke-linejoin="round"/><path d="M52 25 q5 8.5 0 17 M56.5 20 q9 13.5 0 27" fill="none" stroke="#2E6FD0" stroke-width="2.2" stroke-linecap="round"/>',
  },
  door: {
    bg: '#E9E2D6',
    fy: 24,
    body: '<rect x="19" y="8" width="27" height="50" rx="2" fill="#8A5A36" stroke="#3B2F25" stroke-width="2"/><rect x="24" y="13" width="17" height="14" fill="#BFD9E8" stroke="#3B2F25" stroke-width="1.4"/><circle cx="41" cy="36" r="2.4" fill="#F4D35E" stroke="#3B2F25" stroke-width="1"/><text x="32.5" y="52" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFDF7" font-family="Grandstander, Trebuchet MS, sans-serif">?</text>',
  },
};
function portraitFace(e, t, n) {
  t = t || 'calm';
  const i = e.mouthY || 0;
  const o = {
    calm: `<circle cx="27" cy="29.5" r="1.9" fill="${INK}"/><circle cx="37" cy="29.5" r="1.9" fill="${INK}"/>`,
    happy: `<path d="M25 30.2 q2-2.6 4 0M35 30.2 q2-2.6 4 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
    worried: `<circle cx="27" cy="30" r="1.9" fill="${INK}"/><circle cx="37" cy="30" r="1.9" fill="${INK}"/>`,
    shock: `<circle cx="27" cy="29.5" r="2.5" fill="${INK}"/><circle cx="37" cy="29.5" r="2.5" fill="${INK}"/><circle cx="27.8" cy="28.7" r=".8" fill="#fff"/><circle cx="37.8" cy="28.7" r=".8" fill="#fff"/>`,
  }[t];
  const s = {
    calm: 'M24.5 25 q2.5-1.4 5 0M34.5 25 q2.5-1.4 5 0',
    happy: 'M24.5 24.2 q2.5-1.6 5 0M34.5 24.2 q2.5-1.6 5 0',
    worried: 'M24.5 25.4 L29.5 23.4M34.5 23.4 L39.5 25.4',
    shock: 'M24.5 22.8 q2.5-2 5 0M34.5 22.8 q2.5-2 5 0',
  }[t];
  const a = {
    calm: `<path d="M28.5 ${35 + i} q3.5 2.6 7 0" fill="none" stroke="#6B2A22" stroke-width="1.7" stroke-linecap="round"/>`,
    happy: `<path d="M27.5 ${34 + i} q4.5 5.6 9 0Z" fill="#7A2E26"/>`,
    worried: `<path d="M28.5 ${36.6 + i} q3.5-2.2 7 0" fill="none" stroke="#6B2A22" stroke-width="1.7" stroke-linecap="round"/>`,
    shock: `<ellipse cx="32" cy="${36 + i}" rx="2.3" ry="2.9" fill="#7A2E26"/>`,
  }[t];
  const r =
    e.kid || t === 'happy'
      ? '<circle cx="23.8" cy="33.6" r="2.4" fill="#E9806E" opacity=".5"/><circle cx="40.2" cy="33.6" r="2.4" fill="#E9806E" opacity=".5"/>'
      : '';
  const l = n ? '0 0 64 84' : '0 0 64 64';
  const c = n ? '' : `<rect width="64" height="64" fill="${e.bg}"/>`;
  const h = n
    ? `<path d="M7 84 C7 64 10 52 20 47.6 C24 46 28 45.5 32 45.5 C36 45.5 40 46 44 47.6 C54 52 57 64 57 84Z" fill="${e.shirt}"/>`
    : `<path d="M9 66 C9 51 19 45.5 32 45.5 C45 45.5 55 51 55 66Z" fill="${e.shirt}"/>`;
  const u = n ? e.shirtxTall || e.shirtx || '' : e.shirtx || '';
  return `<svg viewBox="${l}" aria-hidden="true">${c}${h}${e.back || ''}<rect x="28" y="37" width="8" height="10" rx="2" fill="${e.skin}"/>${u}<circle cx="19" cy="29.5" r="2.7" fill="${e.skin}"/><circle cx="45" cy="29.5" r="2.7" fill="${e.skin}"/><ellipse cx="32" cy="28.5" rx="13" ry="14" fill="${e.skin}"/>${e.front || ''}${r}<path d="${s}" fill="none" stroke="${e.browC || INK}" stroke-width="1.6" stroke-linecap="round"/>${o}${e.extra || ''}${a}</svg>`;
}
export const portrait = (e, t, n = 'happy') => {
  const i = OBJECTS[e];
  return i
    ? `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${i.bg}"/>${i.body}</svg>`
    : portraitFace(PEOPLE[e === 'you' ? (t === 'kuya' ? 'youBoy' : 'youGirl') : e] ?? PEOPLE.tonton, n);
};
export const portraitColor = (e, t) =>
  OBJECTS[e]
    ? OBJECTS[e].bg
    : (PEOPLE[e === 'you' ? (t === 'kuya' ? 'youBoy' : 'youGirl') : e] ?? { bg: '#ffe27a' }).bg;
