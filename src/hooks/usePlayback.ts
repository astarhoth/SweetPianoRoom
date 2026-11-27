import { useCallback, useEffect, useRef, useState } from "react";
import type { MusicEvent } from "../types/music";

export function usePlayback(
  playFor: (note: string, duration: number, velocity?: number) => Promise<void>,
  releaseAll: () => void,
) {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const timers = useRef<number[]>([]);
  const startedAt = useRef(0);
  const offset = useRef(0);
  const durationRef = useRef(0);

  const clearTimers = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }, []);

  const stop = useCallback(() => {
    clearTimers();
    releaseAll();
    setPlaying(false);
    setPosition(0);
    offset.current = 0;
  }, [clearTimers, releaseAll]);

  const pause = useCallback(() => {
    if (!playing) return;
    offset.current = Math.min(durationRef.current, offset.current + performance.now() - startedAt.current);
    clearTimers();
    releaseAll();
    setPosition(offset.current);
    setPlaying(false);
  }, [clearTimers, playing, releaseAll]);

  const start = useCallback((events: MusicEvent[], duration: number, fromBeginning = false) => {
    clearTimers();
    releaseAll();
    if (fromBeginning) offset.current = 0;
    const startOffset = offset.current;
    durationRef.current = duration;
    startedAt.current = performance.now();
    setPosition(startOffset);
    setPlaying(true);

    const sustainEvents = events.filter((event) => event.type === "sustain").sort((a, b) => a.start - b.start);
    events.filter((event) => event.type === "note" && event.start < duration && event.start + event.duration > startOffset)
      .sort((a, b) => a.start - b.start)
      .forEach((event) => {
        if (event.type !== "note") return;
        const delay = Math.max(0, event.start - startOffset);
        const noteOffAt = event.start + event.duration;
        const pedalChangesBeforeRelease = sustainEvents.filter((sustain) => sustain.start <= noteOffAt);
        const pedalAtRelease = pedalChangesBeforeRelease[pedalChangesBeforeRelease.length - 1]?.enabled ?? false;
        const pedalRelease = pedalAtRelease
          ? sustainEvents.find((sustain) => sustain.start > noteOffAt && !sustain.enabled)?.start ?? duration
          : noteOffAt;
        const effectiveEnd = Math.min(pedalRelease, duration);
        const remaining = effectiveEnd - Math.max(event.start, startOffset);
        if (remaining <= 0) return;
        const timer = window.setTimeout(() => {
          void playFor(event.note, remaining, event.velocity).catch(() => undefined);
        }, delay);
        timers.current.push(timer);
      });

    const progressTimer = window.setInterval(() => {
      const current = startOffset + performance.now() - startedAt.current;
      setPosition(Math.min(duration, current));
      if (current >= duration) {
        clearTimers();
        setPlaying(false);
        setPosition(0);
        offset.current = 0;
        releaseAll();
      }
    }, 100);
    timers.current.push(progressTimer);
  }, [clearTimers, playFor, releaseAll]);

  useEffect(() => () => {
    clearTimers();
    releaseAll();
  }, [clearTimers, releaseAll]);

  return { playing, position, start, pause, stop };
}
