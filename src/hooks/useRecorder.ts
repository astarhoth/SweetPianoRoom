import { useCallback, useRef, useState } from "react";
import type { MusicEvent } from "../types/music";

export type RecorderStatus = "idle" | "recording" | "paused";

export function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [events, setEvents] = useState<MusicEvent[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const eventsRef = useRef<MusicEvent[]>([]);
  const active = useRef(new Map<string, { start: number; velocity: number }>());
  const elapsedBeforePause = useRef(0);
  const segmentStartedAt = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const currentTime = useCallback(() => elapsedBeforePause.current + (status === "recording" ? performance.now() - segmentStartedAt.current : 0), [status]);
  const publish = useCallback((next: MusicEvent[]) => {
    eventsRef.current = next;
    setEvents(next);
  }, []);
  const closeActive = useCallback((at: number) => {
    const closed: MusicEvent[] = [];
    active.current.forEach((value, note) => closed.push({
      type: "note", note, start: value.start, duration: Math.max(40, at - value.start), velocity: value.velocity,
    }));
    active.current.clear();
    if (closed.length) publish([...eventsRef.current, ...closed]);
  }, [publish]);

  const start = useCallback((initialSustain = false) => {
    if (status === "recording") return;
    if (status === "idle") {
      publish(initialSustain ? [{ type: "sustain", start: 0, enabled: true }] : []);
      elapsedBeforePause.current = 0;
      active.current.clear();
    }
    segmentStartedAt.current = performance.now();
    setStatus("recording");
    timer.current = window.setInterval(() => {
      setElapsed(elapsedBeforePause.current + performance.now() - segmentStartedAt.current);
    }, 100);
  }, [publish, status]);

  const pause = useCallback(() => {
    if (status !== "recording") return;
    const now = performance.now();
    const elapsedNow = elapsedBeforePause.current + now - segmentStartedAt.current;
    closeActive(elapsedNow);
    elapsedBeforePause.current = elapsedNow;
    window.clearInterval(timer.current);
    setElapsed(elapsedNow);
    setStatus("paused");
  }, [closeActive, status]);

  const stop = useCallback(() => {
    if (status === "recording") {
      const end = elapsedBeforePause.current + performance.now() - segmentStartedAt.current;
      closeActive(end);
      elapsedBeforePause.current = end;
      setElapsed(end);
    } else {
      closeActive(elapsedBeforePause.current);
    }
    window.clearInterval(timer.current);
    setStatus("idle");
    return { events: eventsRef.current, duration: elapsedBeforePause.current };
  }, [closeActive, status]);

  const discard = useCallback(() => {
    window.clearInterval(timer.current);
    active.current.clear();
    elapsedBeforePause.current = 0;
    setElapsed(0);
    setStatus("idle");
    publish([]);
  }, [publish]);

  const noteOn = useCallback((note: string, velocity = 0.8) => {
    if (status !== "recording" || active.current.has(note)) return;
    active.current.set(note, { start: currentTime(), velocity });
  }, [currentTime, status]);

  const noteOff = useCallback((note: string) => {
    if (status !== "recording") return;
    const entry = active.current.get(note);
    if (!entry) return;
    active.current.delete(note);
    publish([...eventsRef.current, {
      type: "note", note, start: entry.start, duration: Math.max(40, currentTime() - entry.start), velocity: entry.velocity,
    }]);
  }, [currentTime, publish, status]);

  const recordSustain = useCallback((enabled: boolean) => {
    if (status === "recording") publish([...eventsRef.current, { type: "sustain", start: currentTime(), enabled }]);
  }, [currentTime, publish, status]);

  return { status, events, elapsed, start, pause, stop, discard, noteOn, noteOff, recordSustain };
}
