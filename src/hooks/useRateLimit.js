import { useState, useRef, useCallback } from 'react';

/**
 * Returns cooldown state for rate-limited actions (HTTP 429).
 * After startCooldown(), the button should be disabled for `seconds` seconds.
 */
export function useRateLimit(seconds = 15) {
  const [cooldown, setCooldown] = useState(0);
  const timerRef = useRef(null);

  const startCooldown = useCallback(() => {
    clearInterval(timerRef.current);
    setCooldown(seconds);
    timerRef.current = setInterval(() => {
      setCooldown(c => {
        if (c <= 1) { clearInterval(timerRef.current); return 0; }
        return c - 1;
      });
    }, 1000);
  }, [seconds]);

  return { cooldown, startCooldown, isLimited: cooldown > 0 };
}
