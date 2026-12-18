// Rivelazione progressiva di un testo che cresce in streaming: mostra una parola alla volta.

import { useEffect, useRef, useState } from "react";

const REVEAL_INTERVAL_MS = 20;

export function useWordReveal(target: string, enabled: boolean): string {
  const [revealed, setRevealed] = useState(enabled ? "" : target);
  const pendingRef = useRef("");
  const timerRef = useRef<number | null>(null);
  const targetRef = useRef(enabled ? "" : target);

  useEffect(() => {
    if (!enabled) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      pendingRef.current = "";
      targetRef.current = target;
      setRevealed(target);
      return;
    }

    const previous = targetRef.current;
    targetRef.current = target;
    if (target.startsWith(previous)) {
      pendingRef.current += target.slice(previous.length);
    } else {
      pendingRef.current = target;
      setRevealed("");
    }

    if (timerRef.current === null) {
      const tick = () => {
        const pending = pendingRef.current;
        if (!pending) {
          timerRef.current = null;
          return;
        }
        const match = pending.match(/^\s*\S+\s*/);
        const word = match ? match[0] : pending;
        pendingRef.current = pending.slice(word.length);
        setRevealed((prev) => prev + word);
        timerRef.current = window.setTimeout(tick, REVEAL_INTERVAL_MS);
      };
      timerRef.current = window.setTimeout(tick, REVEAL_INTERVAL_MS);
    }
  }, [target, enabled]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  return enabled ? revealed : target;
}
