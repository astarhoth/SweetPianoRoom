import { useEffect, useRef } from "react";

export function useMetronome(enabled: boolean, bpm: number, playTick: () => void) {
  const tick = useRef(playTick);
  useEffect(() => { tick.current = playTick; }, [playTick]);
  useEffect(() => {
    if (!enabled) return;
    tick.current();
    const timer = window.setInterval(() => tick.current(), 60_000 / bpm);
    return () => window.clearInterval(timer);
  }, [bpm, enabled]);
}
