import { useCallback, useEffect, useRef, useState } from "react";

/** Auto-hide reader chrome after idle; wake on pointer, touch, or keyboard. */
export function useImmersiveChrome(idleMs = 2800) {
  const [chromeVisible, setChromeVisible] = useState(true);
  const timerRef = useRef(null);

  const wakeChrome = useCallback(() => {
    setChromeVisible(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setChromeVisible(false), idleMs);
  }, [idleMs]);

  useEffect(() => {
    wakeChrome();
    const events = ["mousemove", "mousedown", "touchstart", "keydown", "wheel"];
    events.forEach((ev) => window.addEventListener(ev, wakeChrome, { passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, wakeChrome));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [wakeChrome]);

  return { chromeVisible, wakeChrome };
}
