// small pointer effects for people with a mouse or pen. touch screens and people who
// asked for less motion get none of them, and the page works the same without them.
//  - [data-pointer-area]: sets --px and --py (-1 to 1) while the pointer is inside, for the hero photo
//  - [data-tilt]: a plate that leans toward the pointer and catches a little light
//  - [data-cursor]: a small label that follows the pointer, like "View case study"
// the listeners sit on the document, so cards that react draws later are covered too.
import { prefersReducedMotion } from './env';

const MAX_TILT = 4; // degrees

export function initPointer(): void {
  if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const tag = document.createElement('div');
  tag.className = 'cursor-tag';
  tag.setAttribute('aria-hidden', 'true');
  document.body.append(tag);

  let frame = 0;
  let event: PointerEvent | null = null;
  let tilted: HTMLElement | null = null;
  let area: HTMLElement | null = null;

  const reset = (element: HTMLElement | null, names: string[]) =>
    element && names.forEach((name) => element.style.removeProperty(name));

  const update = () => {
    frame = 0;
    if (!event) return;
    const { clientX: x, clientY: y, target } = event;
    const from = target instanceof Element ? target : null;

    // the hero photo parallax
    const nextArea = from?.closest<HTMLElement>('[data-pointer-area]') ?? null;
    if (area && area !== nextArea) reset(area, ['--px', '--py']);
    area = nextArea;
    if (area) {
      const box = area.getBoundingClientRect();
      area.style.setProperty('--px', (((x - box.left) / box.width) * 2 - 1).toFixed(3));
      area.style.setProperty('--py', (((y - box.top) / box.height) * 2 - 1).toFixed(3));
    }

    // the plate that leans
    const nextTilt = from?.closest<HTMLElement>('[data-tilt]') ?? null;
    if (tilted && tilted !== nextTilt) reset(tilted, ['--rx', '--ry', '--mx', '--my']);
    tilted = nextTilt;
    if (tilted) {
      const box = tilted.getBoundingClientRect();
      const u = (x - box.left) / box.width;
      const v = (y - box.top) / box.height;
      tilted.style.setProperty('--ry', `${((u - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
      tilted.style.setProperty('--rx', `${((0.5 - v) * 2 * MAX_TILT).toFixed(2)}deg`);
      tilted.style.setProperty('--mx', `${(u * 100).toFixed(1)}%`);
      tilted.style.setProperty('--my', `${(v * 100).toFixed(1)}%`);
    }

    // the label that follows the pointer
    const label = from?.closest<HTMLElement>('[data-cursor]')?.dataset['cursor'];
    if (label) {
      tag.textContent = label;
      tag.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    tag.classList.toggle('on', Boolean(label));
  };

  document.addEventListener(
    'pointermove',
    (next) => {
      if (next.pointerType === 'touch') return;
      event = next;
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true },
  );

  // leaving the window should not leave a plate tilted or a label stuck
  document.documentElement.addEventListener('pointerleave', () => {
    event = null;
    reset(tilted, ['--rx', '--ry', '--mx', '--my']);
    reset(area, ['--px', '--py']);
    tilted = area = null;
    tag.classList.remove('on');
  });
}
