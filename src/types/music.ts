export type NoteEvent = {
  type: "note";
  note: string;
  start: number;
  duration: number;
  velocity: number;
};

export type SustainEvent = {
  type: "sustain";
  start: number;
  enabled: boolean;
};

export type MusicEvent = NoteEvent | SustainEvent;

export type Composition = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  duration: number;
  events: MusicEvent[];
  favorite: boolean;
};

export type Instrument = "piano" | "soft" | "music-box" | "electric";

export type PianoSettings = {
  volume: number;
  octave: number;
  sustain: boolean;
  metronome: boolean;
  bpm: number;
  showNotes: boolean;
  showShortcuts: boolean;
  visualEffects: boolean;
  instrument: Instrument;
};

export const defaultSettings: PianoSettings = {
  volume: 72,
  octave: 4,
  sustain: false,
  metronome: false,
  bpm: 90,
  showNotes: true,
  showShortcuts: true,
  visualEffects: true,
  instrument: "piano",
};
