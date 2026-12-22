// big statements that fill in word by word as you scroll past them.
// the words start dim and light up in order. with reduced motion, no scripting or no
// IntersectionObserver-free scroll support the text just stays fully visible.
import { prefersReducedMotion } from './env';

/** wrap every word of an element in a span, keeping inner tags like <em> where they are */
function splitWords(element: HTMLElement): HTMLElement[] {
  const words: HTMLElement[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  for (const node of nodes) {
    const parts = (node.textContent ?? '').split(/(\s+)/);
    const fragment = document.createDocumentFragment();
    for (const part of parts) {
      if (part === '' || /^\s+$/.test(part)) {
        fragment.append(part);
        continue;
      }
      const span = document.createElement('span');
      span.className = 'fill-word';
      span.textContent = part;
      words.push(span);
      fragment.append(span);
    }
    node.replaceWith(fragment);
  }
  return words;
}

export function initTextFill(): void {
  const elements = [...document.querySelectorAll<HTMLElement>('[data-fill]')];
  if (elements.length === 0 || prefersReducedMotion()) return;

  const items = elements.map((element) => ({ element, words: splitWords(element) }));
  document.documentElement.classList.add('fill-ready');

  let frame = 0;
  const update = () => {
    frame = 0;
    const height = window.innerHeight;
    for (const { element, words } of items) {
      const box = element.getBoundingClientRect();
      // 0 when the top of the text reaches 85% of the screen, 1 when its bottom passes 45%
      const start = height * 0.85;
      const end = height * 0.45;
      const progress = Math.min(1, Math.max(0, (start - box.top) / (start - end + box.height)));
      const lit = Math.round(progress * words.length);
      words.forEach((word, i) => word.classList.toggle('lit', i < lit));
    }
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  update();
}
