/*!
 * noeul.js | MIT License
 * Draws <nav class="toc"> as a rail in the left margin on wide screens and marks the link of the
 * section being read with aria-current, and adds a copy button to every <pre> (opt out with
 * data-no-copy on it or an ancestor).
 * Usage: load it with a script tag (src="noeul.js", defer) or inline it anywhere.
 * Call noeul.init() again after a table of contents or code blocks are added later.
 */
const NOEUL_WIDE = matchMedia('screen and (min-width: 82rem)');

// Label tops as near their wanted tops as they can be without overlapping (each `gap` apart) or
// leaving 0..limit. When they cannot all fit, they are stacked from the top and the list scrolls.
const noeulSpread = (wanted, heights, gap, limit) => {
  if (heights.reduce((sum, h) => sum + h + gap, -gap) > limit) {
    let y = 0;
    return heights.map((h) => { const top = y; y += h + gap; return top; });
  }
  const tops = [];
  let floor = 0;
  wanted.forEach((w, i) => { tops[i] = Math.max(w, floor); floor = tops[i] + heights[i] + gap; });
  let ceil = limit;
  for (let i = tops.length - 1; i >= 0; i--) {
    tops[i] = Math.max(0, Math.min(tops[i], ceil - heights[i]));
    ceil = tops[i] - gap;
  }
  return tops;
};

const noeulEl = (tag, className) => Object.assign(document.createElement(tag), { className });

// One <nav class="toc">. Returns a function that undoes everything it set up.
const noeulToc = (nav) => {
  const list = nav.querySelector(':scope > :is(ol, ul)');
  if (!list) { console.error('noeul: nav.toc has no list', nav); return () => {}; }
  // href="#" is the top of the page; any other target must exist
  const targets = new Map();
  for (const a of list.querySelectorAll('a[href^="#"]')) {
    const target = a.hash ? document.getElementById(decodeURIComponent(a.hash.slice(1))) : document.documentElement;
    if (target) targets.set(a, target);
    else console.error(`noeul: no target for ${a.getAttribute('href')}`, a);
  }
  const links = [...targets.keys()];
  if (links.length === 0) return () => {};

  const stop = new AbortController();
  const on = (target, type, fn) => target.addEventListener(type, fn, { passive: true, signal: stop.signal });
  const shown = (a) => a.getClientRects().length > 0;  // hidden entries are neither ticked nor marked
  const top = (a) => (targets.get(a) === document.documentElement ? -scrollY : targets.get(a).getBoundingClientRect().top);

  // The part being read: the last whose start has passed 96px from the top (the first until then).
  // At the bottom of the page a short last part can never get there, so the last one whose start
  // is on screen wins. The top of the page is not a part.
  let current = null;
  const spy = () => {
    const parts = links.filter((a) => a.hash && shown(a));
    if (parts.length === 0) return;
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const next = parts.findLast((a) => top(a) <= 96 || (bottom && top(a) < innerHeight)) ?? parts[0];
    if (next === current) return;
    current?.removeAttribute('aria-current');
    next.setAttribute('aria-current', 'location');
    current = next;
    // on the rail, keep it in sight when the names do not all fit, in the middle so its neighbors show
    const from = next.offsetTop, to = from + next.offsetHeight;
    if (nav.classList.contains('noeul-toc') && (from < list.scrollTop || to > list.scrollTop + list.clientHeight))
      list.scrollTop = from - (list.clientHeight - next.offsetHeight) / 2;
  };

  // The rail: a tick per entry where its target falls in the page, and the part on screen.
  const view = noeulEl('span', 'noeul-view');
  const ticks = links.map((a) => noeulEl('i', a.closest('li')?.parentElement.closest('li') ? 'noeul-tick sub' : 'noeul-tick'));
  const rail = noeulEl('div', 'noeul-rail');
  rail.append(view, ...ticks);
  const scale = () => rail.clientHeight / document.documentElement.scrollHeight;
  const showView = () => {
    view.style.top = `${scrollY * scale()}px`;
    view.style.height = `${Math.max(4, innerHeight * scale())}px`;
  };
  const place = () => {
    if (!NOEUL_WIDE.matches) return;
    const at = links.map((a) => (top(a) + scrollY) * scale());
    links.forEach((a, i) => { ticks[i].hidden = !shown(a); ticks[i].style.top = `${at[i]}px`; });
    const vis = links.flatMap((a, i) => (shown(a) ? [i] : []));
    if (vis.length) {
      const heights = vis.map((i) => links[i].offsetHeight);
      const half = parseFloat(getComputedStyle(links[vis[0]]).lineHeight) / 2;
      const tops = noeulSpread(vis.map((i) => at[i] - half), heights, 4, rail.clientHeight);
      vis.forEach((i, k) => { links[i].style.top = `${tops[k]}px`; });
    }
    showView();
    spy();
  };

  // The names come in with the scrolling, measured in scroll and not time (a wait while the page
  // moves feels slow): hidden, they wait out 120px and fade in over the next 240px. They stay 1.5s
  // after the scrolling stops, then fade out over the 1s the stylesheet sets.
  const DEAD_PX = 120, FADE_PX = 240, HOLD_MS = 1500;
  let travel = 0, lastY = scrollY, quiet, fading = false;
  const names = (opacity, transition) => Object.assign(list.style, { opacity, transition });
  const onScroll = () => {
    spy();
    if (!NOEUL_WIDE.matches) return;
    showView();
    if (fading) {  // scrolling again mid-fade: carry on from where the fade got to
      const o = +getComputedStyle(list).opacity;
      travel = o > 0 ? DEAD_PX + o * FADE_PX : 0;
      fading = false;
    }
    travel += Math.abs(scrollY - lastY);
    lastY = scrollY;
    names(Math.min(1, Math.max(0, (travel - DEAD_PX) / FADE_PX)), 'none');
    clearTimeout(quiet);
    quiet = setTimeout(() => { fading = true; travel = 0; names(0, ''); }, HOLD_MS);
  };

  // Wide screens get the rail; narrower ones keep the plain list.
  const mode = () => {
    const wide = NOEUL_WIDE.matches;
    nav.classList.toggle('noeul-toc', wide);
    if (wide) { nav.prepend(rail); names(0, 'none'); place(); return; }
    rail.remove();
    names('', '');
    for (const a of links) a.style.removeProperty('top');
    spy();
  };

  on(window, 'scroll', onScroll);
  // a resize either crosses the breakpoint or changes the rail's length
  on(window, 'resize', () => (NOEUL_WIDE.matches === nav.classList.contains('noeul-toc') ? place() : mode()));
  const resized = new ResizeObserver(place);  // images and diagrams change the page's length
  resized.observe(document.body);
  mode();

  return () => {
    stop.abort();
    resized.disconnect();
    clearTimeout(quiet);
    rail.remove();
    nav.classList.remove('noeul-toc');
    names('', '');
    for (const a of links) { a.style.removeProperty('top'); a.removeAttribute('aria-current'); }
  };
};

const NOEUL_ICONS =
  '<svg class="idle" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>' +
  '<svg class="ok" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';

const noeulCopy = () => {
  const blocks = [...document.querySelectorAll('pre')].filter(
    (pre) => !pre.closest('[data-no-copy]') && !pre.parentElement.classList.contains('noeul-code'),
  );
  if (blocks.length === 0) return;

  const live = document.querySelector('.noeul-live') ?? document.body.appendChild(
    Object.assign(document.createElement('div'), { className: 'noeul-live', role: 'status' }),
  );
  for (const pre of blocks) {
    const wrap = Object.assign(document.createElement('div'), { className: 'noeul-code' });
    const btn = Object.assign(document.createElement('button'), {
      className: 'noeul-copy', type: 'button', title: 'Copy', innerHTML: NOEUL_ICONS,
    });
    btn.setAttribute('aria-label', 'Copy code to clipboard');
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, ''));
        btn.dataset.state = 'done';
        live.textContent = 'Copied';
      } catch (err) {
        console.error('noeul: copy failed', err);
        btn.dataset.state = 'fail';
        btn.title = live.textContent = 'Copy failed';
      }
      clearTimeout(btn.timer);
      btn.timer = setTimeout(() => {
        delete btn.dataset.state;
        btn.title = 'Copy';
        live.textContent = '';
      }, 1500);
    });
    pre.replaceWith(wrap);
    wrap.append(pre, btn);
  }
};

// Safe to call again: the tables of contents are set up afresh, and wrapped code blocks are skipped.
let noeulStops = [];
const noeulInit = () => {
  for (const stop of noeulStops) stop();
  noeulStops = [...document.querySelectorAll('nav.toc')].map(noeulToc);
  noeulCopy();
};
window.noeul = { init: noeulInit };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', noeulInit);
else noeulInit();
