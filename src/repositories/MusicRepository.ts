import type { Composition, PianoSettings } from "../types/music";

export interface MusicRepository {
  list(): Composition[];
  save(music: Composition): void;
  delete(id: string): void;
  getSettings(): PianoSettings;
  saveSettings(settings: PianoSettings): void;
}
