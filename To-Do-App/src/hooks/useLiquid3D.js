import { useCallback, useRef } from 'react';

/**
 * Zero-rerender 60fps 3D liquid-glass pointer tracker.
 * Updates CSS variables (--mx, --my, --rx, --ry) directly on the card element.
 */
export function useLiquid3D(maxTiltDeg = 4.5) {
  const ref = useRef(null);

  const onMouseMove = useCallback(
    (e) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;

      const rotateY = (px - 0.5) * (maxTiltDeg * 2);
      const rotateX = (0.5 - py) * (maxTiltDeg * 2);

      el.style.setProperty('--mx', `${x.toFixed(1)}px`);
      el.style.setProperty('--my', `${y.toFixed(1)}px`);
      el.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
      el.style.setProperty('--glare-opacity', '1');
    },
    [maxTiltDeg]
  );

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glare-opacity', '0');
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}
