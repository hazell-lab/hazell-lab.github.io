// sections below the first screen skip their layout at first (content-visibility in section-heads.css).
// once the page has loaded they are drawn one at a time while the browser is idle,
// so the scroll bar, find in page and jumps to a section all work with real heights.

const waiting = () => document.querySelectorAll<HTMLElement>('.section:not(.drawn)');

/** draw everything at once, for when a real position is needed right now */
export function drawAllSections(): void {
  waiting().forEach((section) => section.classList.add('drawn'));
}

const whenIdle = (run: () => void) => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 1500 });
  else setTimeout(run, 60);
};

function drawNext(): void {
  const section = waiting()[0];
  if (!section) return;
  section.classList.add('drawn');
  whenIdle(drawNext);
}

export function initSections(): void {
  // a link to a section, a reload or the back button needs the right position straight away
  const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (window.location.hash || (visit && visit.type !== 'navigate')) {
    drawAllSections();
    return;
  }

  if (document.readyState === 'complete') whenIdle(drawNext);
  else window.addEventListener('load', () => whenIdle(drawNext), { once: true });
}
