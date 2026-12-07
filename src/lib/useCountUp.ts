import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';

/** Counts a number up from 0 (or its last value) in under 400 ms. */
export function useCountUp(value: number, duration = 0.38) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    const c = animate(shown, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setShown(v) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);
  return Number.isInteger(value) ? Math.round(shown) : Math.round(shown * 10) / 10;
}
