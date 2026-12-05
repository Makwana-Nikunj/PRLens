import { useRef, useLayoutEffect, useCallback } from 'react';

/**
 * Animates list item position changes using the FLIP technique
 * (First, Last, Invert, Play) with the Web Animations API.
 */
export function useFlipReorder(dependencyKey) {
  const nodeMapRef = useRef(new Map());
  const prevRectsRef = useRef(new Map());

  const setItemRef = useCallback((id) => (el) => {
    if (el) {
      nodeMapRef.current.set(id, el);
    } else {
      nodeMapRef.current.delete(id);
    }
  }, []);

  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const nextRects = new Map();

    nodeMapRef.current.forEach((el, id) => {
      const nextRect = el.getBoundingClientRect();
      nextRects.set(id, nextRect);

      const prevRect = prevRectsRef.current.get(id);
      if (!prevRect || prefersReduced || typeof el.animate !== 'function') return;

      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        el.animate(
          [
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.985)` },
            { transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          {
            duration: 540,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'both',
          }
        );
      }
    });

    prevRectsRef.current = nextRects;
  }, [dependencyKey]);

  return setItemRef;
}

