const TOUR_STOPS = [
  { at: '', say: 'Hi! I’m Migo. Let me show you around. It’s quick, I promise!' },
  { at: '.tabs', say: 'Each circle is a different story. Tap one, or swipe the picture, to change stories.' },
  { at: '.ends', say: 'Every story has four endings. The ones you find light up here.' },
  { at: '#bPlay', say: 'Tap Play to start. If you stop halfway, tap Go on next time to keep playing.' },
  {
    at: '',
    say: 'In a story, watch what my family does. Then pick what you would do, or type your own idea.',
    show: 'choices',
  },
  {
    at: '',
    say: 'Your notebook keeps track of what you do. You can redo a scene or watch a chapter again.',
    show: 'tools',
  },
  {
    at: '.card nav',
    say: 'Settings can read the lines aloud and make the words bigger. Grown-ups can read About. Have fun!',
  },
];
const boundsWithChildren = (element) => {
  let { left: left, top: top, right: right, bottom: bottom } = element.getBoundingClientRect();
  for (const child of element.children) {
    const box = child.getBoundingClientRect();
    if (box.width) {
      left = Math.min(left, box.left);
      top = Math.min(top, box.top);
      right = Math.max(right, box.right);
      bottom = Math.max(bottom, box.bottom);
    }
  }
  return { left: left, top: top, right: right, bottom: bottom, width: right - left, height: bottom - top };
};
export class Tour {
  constructor(options) {
    this.o = options;
    this.i = -1;
    this.el = null;
    this.onKey = (event) => this.key(event);
    this.onSize = () => this.place();
  }
  get on() {
    return !!this.el;
  }
  start() {
    if (this.el) {
      return;
    }
    const root = (this.el = document.createElement('div'));
    root.className = 'tour';
    root.id = 'tour';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'App tour with Migo');
    root.innerHTML =
      '<div class="spot" aria-hidden="true"></div><div class="tcard"><i class="ttail" aria-hidden="true"></i><div class="thd"><span class="pf"></span><b>Migo</b><span class="tno"></span></div><p class="ttx" aria-live="polite"></p><div class="tpic"></div><div class="tbt"><button type="button" class="lk" data-t="skip">Skip the tour</button><button type="button" class="btn y" data-t="next">Next</button></div></div>';
    root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-t]');
      if (button) {
        if (button.dataset.t === 'skip') {
          this.end();
        } else {
          this.go(this.i + 1);
        }
      }
    });
    document.body.append(root);
    addEventListener('keydown', this.onKey, true);
    addEventListener('resize', this.onSize);
    this.go(0);
  }
  go(index) {
    if (index >= TOUR_STOPS.length) {
      this.end();
      return;
    }
    this.i = index;
    const stop = TOUR_STOPS[index];
    const root = this.el;
    const isLast = index === TOUR_STOPS.length - 1;
    root.querySelector('.pf').innerHTML = this.o.face(
      index === TOUR_STOPS.length - 1 || index === 0 ? 'happy' : 'calm',
    );
    root.querySelector('.tno').textContent = `${index + 1} of ${TOUR_STOPS.length}`;
    root.querySelector('.ttx').textContent = stop.say;
    const picture = root.querySelector('.tpic');
    picture.innerHTML = stop.show ? this.o.pic(stop.show) : '';
    picture.hidden = !stop.show;
    const next = root.querySelector('[data-t=next]');
    next.textContent = isLast ? 'Let’s play!' : 'Next';
    root.querySelector('[data-t=skip]').hidden = isLast;
    this.place();
    next.focus({ preventScroll: true });
    this.o.say?.(stop.say);
  }
  place() {
    if (!this.el) {
      return;
    }
    const stop = TOUR_STOPS[this.i];
    const target = stop.at ? document.querySelector(stop.at) : null;
    const spot = this.el.querySelector('.spot');
    const card = this.el.querySelector('.tcard');
    const tail = this.el.querySelector('.ttail');
    const width = innerWidth;
    const height = innerHeight;
    const sideways = width > height && height <= 560;
    const box = target && target.offsetParent !== null ? boundsWithChildren(target) : null;
    const margin = 7;
    if (box) {
      Object.assign(spot.style, {
        left: box.left - margin + 'px',
        top: box.top - margin + 'px',
        width: box.width + margin * 2 + 'px',
        height: box.height + margin * 2 + 'px',
        borderRadius: '18px',
      });
    } else {
      Object.assign(spot.style, {
        left: width / 2 + 'px',
        top: height * 0.42 + 'px',
        width: '0px',
        height: '0px',
        borderRadius: '0',
      });
    }
    spot.classList.toggle('lit', !!box);
    card.style.left = card.style.top = card.style.right = card.style.bottom = '';
    tail.className = 'ttail';
    const wide = sideways && !box && !!stop.show;
    card.classList.toggle('wide', wide);
    const cardWidth = wide ? Math.min(660, width - 40) : Math.min(380, sideways ? width * 0.5 - 28 : width - 28);
    card.style.width = cardWidth + 'px';
    const cardHeight = card.offsetHeight;
    if (wide) {
      card.style.left = (width - cardWidth) / 2 + 'px';
      card.style.top = Math.max(8, (height - cardHeight) / 2) + 'px';
      return;
    }
    if (sideways) {
      card.style.left = Math.max(14, (width * 0.5 - cardWidth) / 2) + 'px';
      card.style.top = Math.max(10, (height - cardHeight) / 2) + 'px';
      if (box) {
        tail.classList.add('r');
        tail.style.top =
          Math.min(
            cardHeight - 30,
            Math.max(14, box.top + box.height / 2 - Math.max(10, (height - cardHeight) / 2) - 9),
          ) + 'px';
        tail.style.left = '';
      }
      return;
    }
    card.style.left = (width - cardWidth) / 2 + 'px';
    if (!box) {
      card.style.top = Math.max(12, (height - cardHeight) / 2 - height * 0.04) + 'px';
      return;
    }
    const roomBelow = height - (box.bottom + margin) - 14;
    const roomAbove = box.top - margin - 14;
    const top =
      roomAbove >= cardHeight + 6 || roomAbove > roomBelow
        ? Math.max(10, box.top - margin - 14 - cardHeight)
        : box.bottom + margin + 14;
    card.style.top = top + 'px';
    tail.classList.add(top < box.top ? 'dn' : 'up');
    tail.style.left =
      Math.min(cardWidth - 34, Math.max(16, box.left + box.width / 2 - (width - cardWidth) / 2 - 9)) + 'px';
    tail.style.top = '';
  }
  key(event) {
    if (this.el) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        this.end();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();
        this.go(this.i + 1);
      } else if (event.key === 'ArrowLeft' && this.i > 0) {
        event.preventDefault();
        event.stopPropagation();
        this.go(this.i - 1);
      } else if (event.key === 'Tab') {
        const buttons = [...this.el.querySelectorAll('button:not([hidden])')];
        const focused = buttons.indexOf(document.activeElement);
        event.preventDefault();
        buttons[(focused + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
      }
    }
  }
  end() {
    if (this.el) {
      this.el.remove();
      this.el = null;
      this.i = -1;
      removeEventListener('keydown', this.onKey, true);
      removeEventListener('resize', this.onSize);
      this.o.done?.();
    }
  }
}
