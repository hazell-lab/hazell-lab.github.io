// plays a card's entrance the first time it scrolls into view.
// the state lives in a data attribute so the server markup is always fully visible:
// only a card that starts below the screen is hidden, and only when motion is allowed.
import { useEffect, useRef } from 'react';

// long enough for the slowest part of the entrance, then the card is back to normal
const SETTLE_MS = 1600;

export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    // already on screen (or above it): leave it alone, so nothing blinks out
    if (element.getBoundingClientRect().top < window.innerHeight) return undefined;

    element.dataset['reveal'] = 'hidden';
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        element.dataset['reveal'] = 'in';
        timer = window.setTimeout(() => delete element.dataset['reveal'], SETTLE_MS);
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      delete element.dataset['reveal'];
    };
  }, []);

  return ref;
}
