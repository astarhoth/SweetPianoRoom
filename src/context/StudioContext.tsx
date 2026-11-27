import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { LocalStorageMusicRepository } from "../repositories/LocalStorageMusicRepository";
import { usePiano } from "../hooks/usePiano";
import { useRecorder } from "../hooks/useRecorder";
import { defaultSettings, type Composition, type PianoSettings } from "../types/music";

const repository = new LocalStorageMusicRepository();

type StudioContextValue = {
  musics: Composition[];
  settings: PianoSettings;
  updateSettings: (settings: Partial<PianoSettings>) => void;
  saveMusic: (music: Composition) => void;
  deleteMusic: (id: string) => void;
  noteOn: (note: string, velocity?: number) => void;
  noteOff: (note: string) => void;
  playFor: (note: string, duration: number, velocity?: number) => Promise<void>;
  releaseAll: () => void;
  audioError: string;
  recorder: ReturnType<typeof useRecorder>;
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<PianoSettings>(defaultSettings);
  const [musics, setMusics] = useState<Composition[]>([]);
  const [storageError, setStorageError] = useState("");
  const audio = usePiano();
  const recorder = useRecorder();

  useEffect(() => {
    try {
      setSettings(repository.getSettings());
      setMusics(repository.list());
    } catch (reason) {
      setStorageError(reason instanceof Error ? reason.message : "Não foi possível ler os dados salvos.");
    }
  }, []);

  const updateSettings = useCallback((patch: Partial<PianoSettings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      try {
        repository.saveSettings(next);
        setStorageError("");
      } catch (reason) {
        setStorageError(reason instanceof Error ? reason.message : "Não foi possível salvar as preferências.");
      }
      return next;
    });
    if (patch.volume !== undefined) audio.setVolume(patch.volume);
    if (patch.sustain !== undefined) recorder.recordSustain(patch.sustain);
    if (patch.sustain === false) audio.releaseAll();
    if (patch.instrument !== undefined) {
      void audio.selectInstrument(patch.instrument, settings.volume).catch(() => undefined);
    }
  }, [audio.releaseAll, audio.selectInstrument, audio.setVolume, recorder.recordSustain, settings.volume]);

  const refreshMusics = useCallback(() => {
    try {
      setMusics(repository.list());
      setStorageError("");
    } catch (reason) {
      setStorageError(reason instanceof Error ? reason.message : "Não foi possível atualizar as músicas.");
    }
  }, []);

  const saveMusic = useCallback((music: Composition) => {
    try {
      repository.save(music);
      refreshMusics();
    } catch (reason) {
      setStorageError(reason instanceof Error ? reason.message : "Não foi possível salvar a composição.");
    }
  }, [refreshMusics]);

  const deleteMusic = useCallback((id: string) => {
    try {
      repository.delete(id);
      refreshMusics();
    } catch (reason) {
      setStorageError(reason instanceof Error ? reason.message : "Não foi possível excluir a composição.");
    }
  }, [refreshMusics]);

  const noteOn = useCallback((note: string, velocity = 0.8) => {
    audio.noteOn(note, settings.volume, settings.instrument, velocity);
    recorder.noteOn(note, velocity);
  }, [audio.noteOn, recorder.noteOn, settings.instrument, settings.volume]);

  const noteOff = useCallback((note: string) => {
    audio.noteOff(note, settings.sustain);
    recorder.noteOff(note);
  }, [audio.noteOff, recorder.noteOff, settings.sustain]);

  const playFor = useCallback((note: string, duration: number, velocity = 0.8) => (
    audio.playFor(note, duration, settings.volume, settings.instrument, velocity)
  ), [audio.playFor, settings.instrument, settings.volume]);

  const value = useMemo<StudioContextValue>(() => ({
    musics, settings, updateSettings, saveMusic, deleteMusic, noteOn, noteOff,
    playFor, releaseAll: audio.releaseAll, audioError: audio.error || storageError, recorder,
  }), [musics, settings, updateSettings, saveMusic, deleteMusic, noteOn, noteOff, playFor, audio.releaseAll, audio.error, storageError, recorder]);

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const value = useContext(StudioContext);
  if (!value) throw new Error("useStudio deve ser usado dentro de StudioProvider.");
  return value;
}

export function createComposition(title: string, events: Composition["events"], duration: number): Composition {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title: title.trim() || "Minha melodia",
    createdAt: now,
    updatedAt: now,
    duration,
    events,
    favorite: false,
  };
}

export function updateComposition(music: Composition, patch: Partial<Composition>): Composition {
  return { ...music, ...patch, updatedAt: new Date().toISOString() };
}
