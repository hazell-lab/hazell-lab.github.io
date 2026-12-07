// counts the big numbers in the stats band up from zero, once, when they scroll into view.
// the final value is already in the html (and in a hidden copy for screen readers), so with
// no javascript, no IntersectionObserver or reduced motion the numbers just stay as they are.
import { prefersReducedMotion } from './env';

const duration = 1400;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function format(value: number, decimals: number): string {
  return value.toFixed(decimals);
}

function run(element: HTMLElement, target: number, decimals: number): void {
  const start = performance.now();
  const step = (now: number) => {
    const progress = Math.min((now - start) / duration, 1);
    element.textContent = format(target * easeOut(progress), decimals);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initCounters(): void {
  const counters = document.querySelectorAll<HTMLElement>('.count[data-count]');
  if (!counters.length || !('IntersectionObserver' in window) || prefersReducedMotion()) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        const raw = element.dataset['count'] ?? '';
        run(element, Number(raw), raw.split('.')[1]?.length ?? 0);
        observer.unobserve(element);
      }
    },
    { threshold: 0.4 },
  );

  for (const element of counters) {
    const raw = element.dataset['count'] ?? '';
    const target = Number(raw);
    if (!Number.isFinite(target)) continue;
    // a number already on screen when the page opens is left alone, so nothing flickers
    if (element.getBoundingClientRect().top < window.innerHeight) continue;
    element.textContent = format(0, raw.split('.')[1]?.length ?? 0);
    observer.observe(element);
  }
}
