import { useCallback, useEffect, useRef, useState } from "react";
import * as Tone from "tone";
import type { Instrument } from "../types/music";

type OscillatorShape = "triangle" | "sine" | "sine8" | "square";

const instrumentOptions: Record<Instrument, {
  oscillator: OscillatorShape;
  gain: number;
  envelope: { attack: number; decay: number; sustain: number; release: number };
}> = {
  piano: { oscillator: "triangle", gain: 0.22, envelope: { attack: 0.008, decay: 0.45, sustain: 0.14, release: 1.1 } },
  soft: { oscillator: "sine", gain: 0.24, envelope: { attack: 0.12, decay: 0.7, sustain: 0.12, release: 1.5 } },
  "music-box": { oscillator: "sine8", gain: 0.16, envelope: { attack: 0.002, decay: 1.1, sustain: 0, release: 0.7 } },
  electric: { oscillator: "square", gain: 0.12, envelope: { attack: 0.005, decay: 0.35, sustain: 0.24, release: 0.9 } },
};

export function usePiano() {
  const synth = useRef<Tone.PolySynth | null>(null);
  const held = useRef(new Set<string>());
  const activeInstrument = useRef<Instrument | null>(null);
  const [error, setError] = useState("");

  const initialize = useCallback(async (volume: number, instrument: Instrument) => {
    await Tone.start();
    if (!synth.current || activeInstrument.current !== instrument) {
      synth.current?.dispose();
      const { oscillator, envelope } = instrumentOptions[instrument];
      synth.current = new Tone.PolySynth(Tone.Synth, { oscillator: { type: oscillator }, envelope });
      synth.current.toDestination();
      activeInstrument.current = instrument;
    }
    synth.current.volume.value = Tone.gainToDb(Math.max(0.001, volume / 100) * instrumentOptions[instrument].gain);
    setError("");
  }, []);

  const noteOn = useCallback((note: string, volume: number, instrument: Instrument, velocity = 0.8) => {
    held.current.add(note);
    void initialize(volume, instrument).then(() => {
      if (held.current.has(note)) synth.current?.triggerAttack(note, Tone.now(), velocity);
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Não foi possível iniciar o áudio."));
  }, [initialize]);

  const noteOff = useCallback((note: string, sustain: boolean) => {
    held.current.delete(note);
    if (!sustain) synth.current?.triggerRelease(note);
  }, []);

  const releaseAll = useCallback(() => {
    held.current.clear();
    synth.current?.releaseAll();
  }, []);

  const setVolume = useCallback((volume: number) => {
    if (synth.current && activeInstrument.current) {
      synth.current.volume.value = Tone.gainToDb(Math.max(0.001, volume / 100) * instrumentOptions[activeInstrument.current].gain);
    }
  }, []);

  const selectInstrument = useCallback(async (instrument: Instrument, volume: number) => {
    try {
      await initialize(volume, instrument);
      synth.current?.triggerAttackRelease("C5", 0.4, Tone.now(), 0.65);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível trocar o instrumento.");
      throw reason;
    }
  }, [initialize]);

  const playFor = useCallback(async (note: string, duration: number, volume: number, instrument: Instrument, velocity = 0.8) => {
    try {
      await initialize(volume, instrument);
      synth.current?.triggerAttackRelease(note, Math.max(0.04, duration / 1000), Tone.now(), velocity);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível reproduzir o áudio.");
      throw reason;
    }
  }, [initialize]);

  useEffect(() => () => {
    held.current.clear();
    synth.current?.dispose();
    synth.current = null;
  }, []);

  return { noteOn, noteOff, releaseAll, setVolume, selectInstrument, playFor, error };
}
