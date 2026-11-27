import { defaultSettings, type Composition, type MusicEvent, type PianoSettings } from "../types/music";
import type { MusicRepository } from "./MusicRepository";

const MUSIC_KEY = "sweet-piano-room.musics";
const SETTINGS_KEY = "sweet-piano-room.settings";
const SCHEMA_VERSION = 1;

function isMusicEvent(value: unknown): value is MusicEvent {
  if (!value || typeof value !== "object") return false;
  const event = value as Record<string, unknown>;
  if (event.type === "sustain") {
    return typeof event.start === "number" && Number.isFinite(event.start) && event.start >= 0
      && typeof event.enabled === "boolean";
  }
  return event.type === "note"
    && typeof event.note === "string"
    && typeof event.start === "number" && Number.isFinite(event.start) && event.start >= 0
    && typeof event.duration === "number" && Number.isFinite(event.duration) && event.duration >= 0
    && typeof event.velocity === "number" && Number.isFinite(event.velocity) && event.velocity >= 0 && event.velocity <= 1;
}

export function isCompositionData(value: unknown): value is Composition {
  if (!value || typeof value !== "object") return false;
  const music = value as Record<string, unknown>;
  return typeof music.id === "string"
    && typeof music.title === "string"
    && typeof music.createdAt === "string"
    && typeof music.updatedAt === "string"
    && typeof music.duration === "number" && Number.isFinite(music.duration) && music.duration >= 0
    && typeof music.favorite === "boolean"
    && Array.isArray(music.events)
    && music.events.every(isMusicEvent);
}

function decodeList(raw: string | null): Composition[] {
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (Array.isArray(parsed)) {
    if (!parsed.every(isCompositionData)) throw new Error("O arquivo local de músicas contém dados inválidos.");
    return parsed;
  }
  if (!parsed || typeof parsed !== "object") throw new Error("Formato de músicas inválido.");
  const envelope = parsed as { version?: unknown; musics?: unknown };
  if (envelope.version !== SCHEMA_VERSION || !Array.isArray(envelope.musics) || !envelope.musics.every(isCompositionData)) {
    throw new Error("A versão ou os dados das músicas não são compatíveis.");
  }
  return envelope.musics;
}

function parseSettings(raw: string | null): PianoSettings {
  if (!raw) return defaultSettings;
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object") throw new Error("As configurações salvas são inválidas.");
  const settings = { ...defaultSettings, ...(parsed as Partial<PianoSettings>) };
  if (typeof settings.volume !== "number" || settings.volume < 0 || settings.volume > 100
    || typeof settings.octave !== "number" || settings.octave < 1 || settings.octave > 7
    || typeof settings.bpm !== "number" || settings.bpm < 30 || settings.bpm > 240) {
    throw new Error("As configurações salvas estão fora dos limites permitidos.");
  }
  if (typeof settings.sustain !== "boolean" || typeof settings.metronome !== "boolean"
    || typeof settings.showNotes !== "boolean" || typeof settings.showShortcuts !== "boolean"
    || typeof settings.visualEffects !== "boolean"
    || !["piano", "soft", "music-box", "electric"].includes(settings.instrument)) {
    throw new Error("As preferências do piano não são válidas.");
  }
  return settings;
}

export class LocalStorageMusicRepository implements MusicRepository {
  list(): Composition[] {
    return decodeList(localStorage.getItem(MUSIC_KEY));
  }

  save(music: Composition): void {
    if (!isCompositionData(music)) throw new Error("A composição não está em um formato válido.");
    const musics = this.list();
    const index = musics.findIndex((entry) => entry.id === music.id);
    if (index < 0) musics.unshift(music);
    else musics[index] = music;
    localStorage.setItem(MUSIC_KEY, JSON.stringify({ version: SCHEMA_VERSION, musics }));
  }

  delete(id: string): void {
    const musics = this.list().filter((music) => music.id !== id);
    localStorage.setItem(MUSIC_KEY, JSON.stringify({ version: SCHEMA_VERSION, musics }));
  }

  getSettings(): PianoSettings {
    return parseSettings(localStorage.getItem(SETTINGS_KEY));
  }

  saveSettings(settings: PianoSettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
}
