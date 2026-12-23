import { RAIN_WARNINGS, SIGNAL_WINDS, findItem } from '../story/items.js';
import { CHARACTER_NAMES, EMBLEMS, portrait, portraitColor } from './portraits.js';
import { CUT } from '../engine/director.js';
export const byId = (id) => document.getElementById(id);
export const escapeHtml = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );
const STAR_PATH =
  'M12 1.800l3 6.700 7.300.700-5.500 4.900 1.600 7.200L12 17.500l-6.400 3.800 1.600-7.200L1.700 9.200 9 8.500z';
export const starIcon = (earned, size = 24) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}" fill="${earned ? '#ffc400' : '#e3e9f3'}" stroke="#1b2a4a" stroke-width="2" stroke-linejoin="round"/></svg>`;
const heartIcon = (full) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.500 2 4.500 4.300 2.500 7 2.500c2 0 3.800 1 5 3 1.200-2 3-3 5-3 2.700 0 5 2 5 5 0 3.500-2 7.500-10 13.500z" fill="${full ? '#e23d28' : '#e3e9f3'}" stroke="#1b2a4a" stroke-width="2" stroke-linejoin="round"/></svg>`;
export const markIcon = (kind) =>
  `<span class="mk ${kind === 'good' || kind === 'ok' ? '' : kind}"><svg viewBox="0 0 16 16"><path d="${kind === 'bad' ? 'M4.500 4.500l7 7M11.500 4.500l-7 7' : kind === 'meh' ? 'M4 8h8' : 'M3.500 8.500l3 3 6-7'}"/></svg></span>`;
const itemIcon = (id) => `<svg viewBox="0 0 40 40" aria-hidden="true">${findItem(id).icon}</svg>`;
const CLOSE_BUTTON =
  '<button class="x" data-close aria-label="Close"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="#1b2a4a" stroke-width="3.800" stroke-linecap="round"/></svg></button>';
export const emblem = (icon, color, found = true) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${found ? color : '#c5cfde'}" stroke="#1b2a4a" stroke-width="6"/>${(found ? EMBLEMS[icon] : EMBLEMS.unknown).split('COL').join(found ? color : '#c5cfde')}</svg>`;
const ENDING_COLORS = { hero: '#e0a100', safe: '#1f9c5c', lucky: '#d8702a' };
const ENDING_ICONS = { hero: 'star', safe: 'house', lucky: 'umbrella' };
export const endingEmblem = (story, endingId, found) =>
  emblem(
    story.endings[endingId].icon ?? ENDING_ICONS[endingId],
    story.endings[endingId].color ?? ENDING_COLORS[endingId],
    found,
  );
const BOND_TEXT = {
  you: [],
  mama: ['is worried', 'is hopeful', 'counts on you', 'is proud of you', 'is very proud of you'],
  papa: ['is worried', 'is watching over you', 'counts on you', 'is proud of you', 'is very proud of you'],
  lola: ['is worried', 'is praying for everyone', 'feels looked after', 'trusts you', 'trusts you with everything'],
  migo: [
    'is scared',
    'follows you around',
    'feels safer with you',
    'feels safe with you',
    'thinks you are the bravest',
  ],
  tonton: ['is in trouble too', 'is your friend', 'listens to you', 'trusts you', 'wants to be like you'],
  teacher: ['is worried', 'is watching over you', 'counts on you', 'is proud of you', 'is very proud of you'],
};
const SHORT_STATUS = {
  'Everyone accounted for': 'Everyone is here',
  'Aftershocks may still happen': 'Aftershocks may come',
  'At the evacuation area': 'Evacuation area',
  'Intensity IV · Moderately strong': 'Moderately strong',
  'Teachers are counting students': 'Counting students',
  'The house next door is burning': 'Next door is burning',
};
// While a sheet is open, the keyboard and screen readers stay inside it.
const setBackgroundInert = (inert) => {
  for (const id of ['top', 'dock', 'shelf']) {
    byId(id).inert = inert;
  }
};

export class UI {
  constructor() {
    this.set = { snd: true, pace: 'auto', big: false, tts: false };
    this.pend = null;
    this.k = this.kT = 0;
    this.kr = null;
    this.slipT = 0;
    this.chapT = 0;
    this.unread = 0;
    this.who = null;
    this.hero = 'ate';
    this.kind = 'typhoon';
    this.ir = document.querySelector('#iris path');
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.drawIris(0);
    byId('panel').addEventListener('submit', (event) => {
      event.preventDefault();
      const input = byId('own');
      const typed = input?.value.trim();
      if (!typed) {
        input?.focus();
        return;
      }
      input.blur();
      this.pick({ typed: typed });
    });
    byId('panel').addEventListener('click', (event) => {
      const button = event.target.closest('[data-i],[data-it],[data-do]');
      if (!(!button || button.disabled)) {
        if (button.dataset.i != null) {
          this.pick({ i: +button.dataset.i });
        } else if (button.dataset.it) {
          this.toggle(button.dataset.it);
        } else if (button.dataset.do === 'zip') {
          this.pick({ picks: this.picks.slice() });
        } else if (button.dataset.do === 'redo') {
          this.onRedo?.();
        } else {
          this.pick(button.dataset.do);
        }
      }
    });
    byId('sheet').addEventListener('click', (event) => {
      if (event.target.closest('[data-close]')) {
        this.close();
        return;
      }
      const button = event.target.closest('[data-a]');
      if (button) {
        this.onSheetAct?.(button.dataset.a, button);
      }
    });
    byId('oSheet').addEventListener('click', (event) => {
      if (event.target === byId('oSheet') && !this.locked) {
        this.close();
      }
    });
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', () => {
      const hidden = Math.max(0, innerHeight - viewport.height - viewport.offsetTop);
      document.documentElement.style.setProperty('--kb', (hidden > 80 ? hidden : 0) + 'px');
    });
  }
  theme(entry) {
    this.kind = entry.id;
    const style = document.documentElement.style;
    style.setProperty('--acc', entry.c);
    style.setProperty('--acc2', entry.c2);
  }
  status(status, time) {
    let html = '';
    if (status?.k === 'signal') {
      const signal = status.n;
      html = `<div class="bars" aria-hidden="true">${[1, 2, 3, 4, 5].map((level) => `<i class="${level <= signal ? 'on' : ''}"></i>`).join('')}</div><div><b>${signal ? 'Signal No. ' + signal : 'Signals lifted'}</b><small>${signal ? SIGNAL_WINDS[signal] : 'Typhoon has left'}</small></div>`;
    } else if (status?.k === 'rain') {
      const warning = RAIN_WARNINGS[status.level];
      html = warning
        ? `<span class="sw1" style="background:${warning.c}"></span><div><b>${warning.t}</b><small>${warning.s}</small></div>`
        : '<span class="lamp ok"></span><div><b>Warning lifted</b><small>The rain has stopped</small></div>';
    } else if (status) {
      const shorten = (label) => SHORT_STATUS[label] ?? label;
      html = `<span class="lamp ${status.tone ?? 'info'}"></span><div><b>${shorten(status.t)}</b>${status.s ? `<small>${shorten(status.s)}</small>` : ''}</div>`;
    }
    byId('now').innerHTML = html;
    byId('now').hidden = !html;
    this.time = time;
  }
  stars(count, celebrate) {
    const badge = byId('stars');
    badge.innerHTML = starIcon(true, 25) + `<span>${count}</span>`;
    badge.setAttribute('aria-label', count + ' safety stars');
    if (celebrate) {
      badge.classList.remove('pop');
      badge.offsetWidth;
      badge.classList.add('pop');
    }
  }
  chapter(title, subtitle) {
    const banner = byId('chap');
    banner.firstElementChild.textContent = title;
    banner.lastElementChild.textContent = subtitle;
    banner.classList.add('on');
    this.chapT = 2.5;
  }
  readTime(text) {
    const pace = this.set.pace;
    return pace === 'tap' ? 1e6 : (1.15 + text.length * 0.066) * (pace === 'slow' ? 1.6 : 1);
  }
  balloon(line) {
    const balloon = byId('bal');
    balloon.className = 'bal ' + line.kind + '-k';
    byId('nm').textContent = line.name ?? '';
    byId('nm').hidden = !line.name;
    byId('nm').style.setProperty('--pc', line.who ? portraitColor(line.who, this.hero) : '#ffe27a');
    byId('txt').textContent = line.text;
    byId('say').classList.remove('off');
    this.of = line.of ?? null;
    balloon.querySelector('.tail').style.visibility = this.of ? 'visible' : 'hidden';
  }
  hush() {
    byId('say').classList.add('off');
    this.of = null;
  }
  quiet() {
    byId('sfx').replaceChildren();
  }
  burst(text, options = {}) {
    const burst = document.createElement('b');
    const long = text.length > 8;
    burst.textContent = text;
    if (long) {
      burst.className = 'two';
    }
    burst.style.setProperty('--a', (options.a ?? (Math.random() < 0.5 ? -7 : 6)) + 'deg');
    if (options.c) {
      burst.style.setProperty('--c', options.c);
    }
    if (options.x) {
      burst.style.left = options.x * 100 + '%';
    }
    if (options.y) {
      burst.style.top = options.y * 100 + '%';
    }
    byId('sfx').append(burst);
    setTimeout(() => burst.remove(), this.calm ? 1500 : 1300);
  }
  buzz(duration) {
    if (this.set.snd && !this.calm) {
      try {
        navigator.vibrate?.(Math.min(90, duration));
      } catch {}
    }
  }
  slip(html) {
    byId('slip').innerHTML = html;
    byId('slip').classList.add('on');
    this.slipT = 2.6;
  }
  badge() {
    this.unread++;
    byId('nBook').textContent = Math.min(9, this.unread);
    byId('nBook').hidden = false;
  }
  ask(html) {
    byId('panel').innerHTML = html;
    byId('dock').classList.add('ask');
    document.documentElement.classList.add('asking');
    byId('bSkip').hidden = true;
    byId('panel').scrollTop = 0;
    this.k1 = performance.now();
    return new Promise((resolve, reject) => {
      this.pend = { res: resolve, rej: reject };
    });
  }
  pick(answer) {
    const pending = this.pend;
    if (!(!pending || performance.now() - this.k1 < 280)) {
      this.pend = null;
      this.shut();
      this.onPick?.(answer);
      pending.res(answer);
    }
  }
  shut() {
    byId('dock').classList.remove('ask');
    document.documentElement.classList.remove('asking');
    byId('bSkip').hidden = false;
    this.bagSc = null;
    if (document.activeElement && byId('panel').contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }
  cancel() {
    const pending = this.pend;
    this.pend = null;
    this.shut();
    this.hush();
    pending?.rej(CUT);
  }
  get asking() {
    return !!this.pend;
  }
  foot(canRedo) {
    return `<div class="foot"><button type="button" class="lk" data-do="redo"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h8a4.500 4.500 0 0 1 0 9H8M4 8l4-4M4 8l4 4"/></svg>${canRedo ? 'Redo last scene' : 'Start this scene again'}</button><span>${escapeHtml(this.time ?? '')}</span></div>`;
  }
  choose(choices, options) {
    return this.ask(
      `<h3>What will you do?</h3>${choices.map((choice, position) => `<button type="button" class="ch" data-i="${choice.i}"><i>${'ABC'[position]}</i><span>${escapeHtml(choice.label)}</span></button>`).join('')}<div class="own"><input id="own" type="text" maxlength="120" enterkeyhint="go" aria-label="Type your own move" placeholder="Or type your own move"><button class="btn y">Go</button></div>${this.foot(options.n)}`,
    );
  }
  bag(scene, itemIds, options) {
    this.picks = [];
    this.bagSc = scene;
    this.bagIds = itemIds;
    this.onToggle = options.toggle;
    const answer = this.ask('');
    this.bagN = options.n;
    this.drawBag();
    return answer;
  }
  drawBag() {
    const count = this.picks.length;
    const limit = this.bagSc.pick;
    byId('panel').innerHTML =
      `<h3>Pack ${limit} things<small>${count} of ${limit} in the bag</small></h3><div class="grid">${this.bagIds.map((id) => `<button type="button" class="it" data-it="${id}" aria-pressed="${this.picks.includes(id)}">${itemIcon(id)}<span>${escapeHtml(findItem(id).name)}</span></button>`).join('')}</div><button type="button" class="btn y big" data-do="zip" ${count === limit ? '' : 'disabled'}>Zip up the Go Bag</button><div class="own"><input id="own" type="text" maxlength="120" enterkeyhint="go" aria-label="Type what to pack" placeholder="Or type what to pack"><button class="btn">Go</button></div>${this.foot(this.bagN)}`;
  }
  toggle(id) {
    const index = this.picks.indexOf(id);
    if (index >= 0) {
      this.picks.splice(index, 1);
      this.onToggle?.(id, false);
    } else if (this.picks.length < this.bagSc.pick) {
      this.picks.push(id);
      this.onToggle?.(id, true);
    } else {
      this.slip('The bag is full. Tap an item to take it out.');
      return;
    }
    this.drawBag();
    byId('panel').querySelector(`[data-it="${id}"]`)?.focus({ preventScroll: true });
  }
  tip(outcome, run, watching) {
    const stamp = { good: ['HANDA!', 'good'], bad: ['INGAT!', 'bad'], meh: ['TEKA...', 'meh'] }[outcome.kind];
    return this.ask(
      `<div class="tip ${stamp[1]}"><header><span class="stamp">${stamp[0]}</span><h3>${escapeHtml(outcome.head)}${outcome.kind === 'good' ? `<br><span class="plus">${starIcon(true, 18)}1 safety star</span>` : ''}</h3></header><div class="why">${
        outcome.bag
          ? `<ul class="packed">${run.bag
              .map((id) => {
                const item = findItem(id);
                return `<li>${markIcon(item.kind)}<span><strong>${escapeHtml(item.name)}.</strong> ${escapeHtml(item.note)}</span></li>`;
              })
              .join('')}</ul><hr style="border:0;border-top:2.500px solid #d9e0ec;margin:9px 0">`
          : ''
      }<b>Safety tip</b>${escapeHtml(outcome.tip)}</div></div><div class="two"><button type="button" class="btn" data-do="again">${watching ? 'Choose again' : outcome.kind === 'good' ? 'See another way' : 'Try another way'}</button><button type="button" class="btn y" data-do="next">${watching ? (watching === 'end' ? 'Back to my ending' : 'Back to my story') : outcome.next === 'END' ? 'My ending' : 'Go on'}</button></div>`,
    );
  }
  shown(html) {
    byId('panel').innerHTML = html;
    byId('dock').classList.add('ask');
    document.documentElement.classList.add('asking');
    byId('bSkip').hidden = true;
    byId('panel').scrollTop = 0;
  }
  showPick(choices, picked, typed) {
    this.shown(
      `<h3>What you chose<small>Watching again</small></h3>${choices.map((choice, position) => `<button type="button" class="ch${choice.i === picked && !typed ? ' on' : ''}" disabled aria-pressed="${choice.i === picked && !typed}"><i>${'ABC'[position]}</i><span>${escapeHtml(choice.label)}</span></button>`).join('')}${typed ? `<div class="own on"><input type="text" readonly tabindex="-1" value="${escapeHtml(typed)}" aria-label="What you typed"><button type="button" class="btn y" disabled>Go</button></div>` : ''}`,
    );
  }
  showBag(scene, itemIds, picks) {
    this.shown(
      `<h3>What you packed<small>${picks.length} of ${scene.pick} in the bag</small></h3><div class="grid">${itemIds.map((id) => `<button type="button" class="it" disabled aria-pressed="${picks.includes(id)}">${itemIcon(id)}<span>${escapeHtml(findItem(id).name)}</span></button>`).join('')}</div>`,
    );
  }
  safe() {
    const height = innerHeight;
    const sideways = innerWidth > innerHeight && height <= 560;
    const onShelf = !byId('shelf').hidden;
    if (sideways) {
      return onShelf ? [0.04, 0.05, 0.5] : this.pend ? [0.16, 0.05, 0.5] : [0.15, 0.27, 0];
    }
    if (onShelf) {
      return [
        Math.min(0.3, (document.querySelector('.mast').offsetHeight + 6) / height),
        Math.min(0.6, (byId('card').offsetHeight + 24) / height),
      ];
    }
    const top = byId('top').hidden ? 0.03 : (byId('top').getBoundingClientRect().bottom + 6) / height;
    return this.pend
      ? [
          top,
          Math.min(
            0.64,
            (byId('panel').offsetHeight + (byId('say').classList.contains('off') ? 8 : byId('say').offsetHeight)) /
              height,
          ),
        ]
      : [top, 0.185];
  }
  sheet(title, body, options = {}) {
    if (!this.covered) {
      this.back = document.activeElement;
    }
    this.locked = !!options.locked;
    byId('sheet').innerHTML = `<header><h2>${title}</h2>${options.locked ? '' : CLOSE_BUTTON}</header>` + body;
    byId('sheet').setAttribute('aria-label', title);
    byId('oSheet').classList.add('on');
    byId('sheet').scrollTop = 0;
    setBackgroundInert(true);
    byId('sheet').focus({ preventScroll: true });
    this.onSheet?.(true);
  }
  close() {
    if (!byId('oSheet').classList.contains('on')) {
      return;
    }
    byId('oSheet').classList.remove('on');
    this.locked = false;
    setBackgroundInert(false);
    this.back?.focus?.({ preventScroll: true });
    this.onSheet?.(false);
    const after = this.after;
    this.after = null;
    after?.();
  }
  get covered() {
    return byId('oSheet').classList.contains('on');
  }
  book(run, story, options = {}) {
    const people = run.met.filter((who) => who !== 'you' && BOND_TEXT[who]);
    const packed = run.bag
      .map((id) => {
        const item = findItem(id);
        return `<li><span class="ic">${itemIcon(id)}</span><div><b>${escapeHtml(item.name)}</b>${escapeHtml(run.used[id] ?? item.note)}</div></li>`;
      })
      .join('');
    this.unread = 0;
    byId('nBook').hidden = true;
    this.sheet(
      escapeHtml(run.name) + '’s handa notebook',
      (run.log.length + people.length
        ? ''
        : '<p class="note">Nothing yet. The people you help, the things you pack and the choices you make will be written here.</p>') +
        (people.length
          ? `<h3>People</h3><ul class="li">${people
              .map((who) => {
                const bond = run.bond[who] ?? 1;
                return `<li><span class="pf">${portrait(who, run.hero, bond ? 'happy' : 'worried')}</span><div><b>${escapeHtml(CHARACTER_NAMES[who])}</b><div class="hearts" role="img" aria-label="${bond} of 5 hearts">${[1, 2, 3, 4, 5].map((heart) => heartIcon(heart <= bond)).join('')}</div>${escapeHtml(CHARACTER_NAMES[who])} ${BOND_TEXT[who][Math.min(4, bond)]}.</div></li>`;
              })
              .join('')}</ul>`
          : '') +
        (packed ? `<h3>In the go bag</h3><ul class="li">${packed}</ul>` : '') +
        (run.log.length
          ? `<h3>What you decided</h3><ul class="li">${run.log.map((entry) => `<li>${markIcon(entry.kind)}<div>${entry.own ? `<b>You typed: “${escapeHtml(entry.own)}”</b>` : ''}${escapeHtml(entry.label)}</div></li>`).join('')}</ul>`
          : '') +
        (options.chap ? `<button class="btn" data-a="chap">${options.chap}Chapters</button>` : ''),
    );
  }
  iris(open) {
    return this.calm
      ? ((this.k = this.kT = open ? 1 : 0), this.drawIris(this.k), Promise.resolve())
      : (this.kr?.(),
        (this.kr = null),
        (this.kT = open ? 1 : 0),
        this.k === this.kT
          ? (this.drawIris(this.k), Promise.resolve())
          : new Promise((resolve) => {
              this.kr = resolve;
            }));
  }
  drawIris(amount) {
    const width = innerWidth;
    const height = innerHeight;
    const svg = this.ir.parentNode;
    if (amount >= 1) {
      svg.style.display = 'none';
      return;
    }
    svg.style.display = '';
    const eased = amount * amount * (3 - 2 * amount);
    const radius = Math.hypot(width, height) * 0.74 * eased;
    const centerX = width / 2;
    const centerY = height * 0.42;
    const points = 96;
    const kind = this.kind;
    const spin = (1 - eased) * 3.4;
    let path = `M-9-9H${width + 9}V${height + 9}H-9Z`;
    if (eased > 0.001) {
      for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const zigzag = Math.abs((((i / points) * 11) % 1) - 0.5) * 2;
        const wobble =
          kind === 'typhoon'
            ? 1 + 0.17 * Math.sin(3 * angle + spin * 2.2) + 0.05 * Math.sin(6 * angle + spin * 3)
            : kind === 'flood'
              ? 1 + 0.07 * Math.sin(9 * angle + spin * 3)
              : kind === 'quake'
                ? 0.88 + 0.24 * zigzag
                : kind === 'fire'
                  ? 1 +
                    0.12 * Math.sin(5 * angle + spin * 4) * (0.5 - 0.5 * Math.sin(angle)) +
                    0.1 * Math.max(0, -Math.sin(angle))
                  : 1;
        const distance = radius * wobble * 1.12;
        path +=
          (i ? 'L' : 'M') +
          (centerX + Math.cos(angle) * distance).toFixed(1) +
          ' ' +
          (centerY + Math.sin(angle) * distance).toFixed(1);
      }
      path += 'Z';
    }
    this.ir.setAttribute('d', path);
  }
  update(dt, stage) {
    if (this.k !== this.kT) {
      const change = dt / (this.kT ? 0.8 : 0.55);
      this.k = this.kT ? Math.min(1, this.k + change) : Math.max(0, this.k - change);
      this.drawIris(this.k);
      if (this.k === this.kT) {
        const done = this.kr;
        this.kr = null;
        done?.();
      }
    }
    if (this.slipT > 0 && (this.slipT -= dt) <= 0) {
      byId('slip').classList.remove('on');
    }
    if (this.chapT > 0 && (this.chapT -= dt) <= 0) {
      byId('chap').classList.remove('on');
    }
    if (this.of && stage) {
      const point = stage.head(this.of);
      const box = byId('bal').getBoundingClientRect();
      if (box.width) {
        const tailX = Math.max(42, Math.min(box.width - 42, point[0] * innerWidth - box.left));
        byId('bal').style.setProperty('--tx', tailX.toFixed(0) + 'px');
      }
    }
  }
}
