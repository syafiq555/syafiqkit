import { sleep } from '../../app-kit/scripts/lib/cdp.mjs';

export const KEYS = { Escape: 27, Enter: 13, Tab: 9, Backspace: 8, ArrowDown: 40, ArrowUp: 38 };

export const FIND = ({ css, label, within, withinText }) => {
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    // A screen-reader-only label is 1px wide: clicking it lands nowhere, so only targets a finger could hit count.
    return r.width >= 8 && r.height >= 8 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  const textOf = (el) => (el.getAttribute('aria-label') || (el.id && document.querySelector(`label[for="${el.id}"]`)?.textContent) || el.textContent || '').trim().replace(/\s+/g, ' ');
  // A label (often screen-reader only) names a control that may itself be a hidden input beside a
  // styled box, so follow the label to the visible control next to what it points at.
  const controlOf = (el) => {
    if (el.tagName !== 'LABEL') return el;
    const target = el.control || (el.htmlFor && document.getElementById(el.htmlFor));
    if (!target) return el;
    if (visible(target)) return target;
    return target.parentElement?.querySelector('[role=checkbox], [role=switch], [role=radio], button') || el;
  };
  // An open drawer or modal leaves the page's own controls in the DOM under its overlay, so a label
  // search starts inside the open dialog: a tap on a same-named control behind it hits the overlay
  // and closes the dialog.
  const dialogs = [...document.querySelectorAll('[role=dialog], [role=alertdialog], dialog[open], [aria-modal=true]')].filter(visible);
  // `within` narrows the search to one repeated container (a card, a row) picked by its text, since
  // CSS cannot select by text and the first matching control on the page is usually another card's.
  const container = within
    ? [...document.querySelectorAll(within)].find((el) => !withinText || (el.textContent || '').includes(withinText))
    : null;
  if (within && !container) return null;
  const scope = container || (!css && dialogs.length ? dialogs[dialogs.length - 1] : document);
  const pool = css
    ? [...(container || document).querySelectorAll(css)]
    : [...scope.querySelectorAll('button, a[href], [role=button], [role=checkbox], [role=switch], [role=tab], input, label, summary')]
        .filter((el) => textOf(el).startsWith(label))
        .map(controlOf);
  // A control can be visible yet covered by an overlay; only one the tap would actually reach counts.
  const reachable = (el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const wrapper = hit?.closest('label');
    return hit && (el === hit || el.contains(hit) || hit.contains(el) || wrapper?.contains(el)) ? r : null;
  };
  const shown = pool.filter(visible);
  for (const el of shown) {
    const r = reachable(el);
    if (r) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  if (!shown.length) return null;
  shown[0].scrollIntoView({ block: 'center', behavior: 'instant' });
  const r = shown[0].getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

// Runs one step against a cdp page. Returns null on success, or an error string.
export async function runStep(page, step, { width, pauseMs }) {
  if (step.wait) { await sleep(step.wait); return null; }
  if (typeof step.waitFor === 'string') {
    const deadline = Date.now() + (step.timeout || 20000);
    while (Date.now() < deadline) {
      const shown = await page.eval(`(() => { const el = document.querySelector(${JSON.stringify(step.waitFor)}); if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })()`).catch(() => false);
      if (shown) { await sleep(300); return null; }
      await sleep(250);
    }
    return 'not shown within ' + Math.round((step.timeout || 20000) / 1000) + 's';
  }
  if (step.scroll) { await page.wheel(step.scroll); return null; }
  if (typeof step.type === 'string') {
    for (const char of step.type) {
      await page.send('Input.dispatchKeyEvent', { type: 'char', text: char });
      await sleep(60);
    }
    await sleep(pauseMs);
    return null;
  }
  if (step.press) {
    const code = KEYS[step.press];
    if (!code) return 'unknown key';
    const key = { key: step.press, code: step.press, windowsVirtualKeyCode: code };
    await page.send('Input.dispatchKeyEvent', step.press === 'Enter' ? { type: 'keyDown', text: '\r', ...key } : { type: 'rawKeyDown', ...key });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
    await sleep(pauseMs);
    return null;
  }
  if (!step.click && !step.clickLabel) return 'unknown step';
  const point = await page.eval(FIND, {
    css: step.click || '',
    label: step.clickLabel || '',
    within: step.within || '',
    withinText: step.withinText || '',
  });
  if (!point) return 'not found';
  await sleep(150);
  if (width < 768) {
    // Phone widths emulate touch, where synthetic mouse events are dropped: tap instead.
    await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y }] });
    await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    for (const type of ['mousePressed', 'mouseReleased']) {
      await page.send('Input.dispatchMouseEvent', { type, x: point.x, y: point.y, button: 'left', clickCount: 1 });
    }
  }
  await sleep(pauseMs);
  return null;
}
