/*!
 * noeul.js | MIT License
 * Marks the table-of-contents link of the section being read with aria-current,
 * and adds a copy button to every <pre> (opt out with data-no-copy on it or an ancestor).
 * Usage: load it with a script tag (src="noeul.js", defer) or inline it anywhere.
 */
const noeulToc = () => {
  const links = new Map();
  for (const a of document.querySelectorAll('nav a[href^="#"]')) {
    const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (target) links.set(target, a);
  }
  if (links.size === 0) return;

  const headings = [...links.keys()];
  let current = null;
  const update = () => {
    let next = headings[0];
    for (const h of headings) if (h.getBoundingClientRect().top <= 96) next = h;
    if (next === current) return;
    links.get(current)?.removeAttribute('aria-current');
    links.get(next).setAttribute('aria-current', 'location');
    current = next;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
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

const noeulInit = () => { noeulToc(); noeulCopy(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', noeulInit);
else noeulInit();
