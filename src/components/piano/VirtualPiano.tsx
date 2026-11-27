import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Sparkles } from "lucide-react";
import { useStudio } from "../../context/StudioContext";
import sweetPianoImage from "../../assets/characters/my-sweet-piano.jpg";

const chromatic = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const keyMap = ["a", "w", "s", "e", "d", "f", "t", "g", "y", "h", "u", "j", "k", "o", "l", "p", ";"];
const shortcuts = new Map(keyMap.map((key, index) => [key, index]));

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement
    && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}

export function VirtualPiano() {
  const { settings, updateSettings, noteOn, noteOff, releaseAll } = useStudio();
  const [pressed, setPressed] = useState<Set<string>>(new Set());
  const [spark, setSpark] = useState<{ id: number; left: number; symbol: string }[]>([]);
  const id = useRef(0);
  const heldKeys = useRef(new Set<string>());
  const sparkTimers = useRef(new Set<number>());
  const octaveNotes = useMemo(() => Array.from({ length: 24 }, (_, index) => {
    const octave = settings.octave + Math.floor(index / 12);
    return `${chromatic[index % 12]}${octave}`;
  }), [settings.octave]);

  const down = useCallback((note: string) => {
    setPressed((current) => new Set(current).add(note));
    noteOn(note);
    if (settings.visualEffects) {
      const effectId = ++id.current;
      setSpark((current) => [...current, { id: effectId, left: 10 + Math.random() * 80, symbol: ["✦", "♡", "♫"][effectId % 3] }]);
      const timer = window.setTimeout(() => {
        sparkTimers.current.delete(timer);
        setSpark((current) => current.filter((item) => item.id !== effectId));
      }, 900);
      sparkTimers.current.add(timer);
    }
  }, [noteOn, settings.visualEffects]);

  const up = useCallback((note: string) => {
    setPressed((current) => {
      const next = new Set(current);
      next.delete(note);
      return next;
    });
    noteOff(note);
  }, [noteOff]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.repeat) return;
      const index = shortcuts.get(event.key.toLowerCase());
      if (index === undefined) return;
      const note = octaveNotes[index];
      if (note) {
        event.preventDefault();
        heldKeys.current.add(note);
        down(note);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const index = shortcuts.get(event.key.toLowerCase());
      if (index === undefined) return;
      const note = octaveNotes[index];
      if (note && heldKeys.current.delete(note)) up(note);
    };
    const onBlur = () => {
      heldKeys.current.forEach(up);
      heldKeys.current.clear();
      releaseAll();
      setPressed(new Set());
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      sparkTimers.current.forEach(window.clearTimeout);
      sparkTimers.current.clear();
      onBlur();
    };
  }, [down, octaveNotes, releaseAll, up]);

  const whites = octaveNotes.filter((note) => !note.includes("#"));
  const blackKeys = octaveNotes.filter((note) => note.includes("#"));
  const whiteIndex = (note: string) => {
    const index = octaveNotes.indexOf(note);
    return octaveNotes.slice(0, index).filter((entry) => !entry.includes("#")).length;
  };
  const shortcutFor = (note: string) => {
    const index = octaveNotes.indexOf(note);
    return keyMap[index] ?? "";
  };

  return (
    <section className="instrument-stage" aria-label="Piano virtual">
      <div className="stage-garland" aria-hidden="true">❀　♡　✿　♫　✿　♡　❀</div>
      <div className="piano-top-label"><span>✿</span> piano de cauda das melodias <span>✿</span></div>
      <div className="mascot-perch">
        <img className="character-photo" src={sweetPianoImage} alt="Ilustração de My Sweet Piano" />
      </div>
      <div className="keyboard-frame">
        <div className="keyboard">
          <div className="white-keys">
            {whites.map((note) => (
              <button key={note} className={`piano-key white-key${pressed.has(note) ? " pressed" : ""}`} aria-label={`Tocar ${note}`} onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); down(note); }} onPointerUp={() => up(note)} onPointerCancel={() => up(note)} onLostPointerCapture={() => up(note)}>
                {settings.showNotes && <span className="key-note">{note}</span>}
                {settings.showShortcuts && shortcutFor(note) && <span className="key-shortcut">{shortcutFor(note).toUpperCase()}</span>}
              </button>
            ))}
          </div>
          <div className="black-keys">
            {blackKeys.map((note) => {
              const position = whiteIndex(note);
              return (
                <button key={note} className={`piano-key black-key${pressed.has(note) ? " pressed" : ""}`} style={{ left: `calc(${position} * (100% / 14) - 1.7%)` }} aria-label={`Tocar ${note}`} onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); down(note); }} onPointerUp={() => up(note)} onPointerCancel={() => up(note)} onLostPointerCapture={() => up(note)}>
                  {settings.showNotes && <span className="key-note">{note}</span>}
                  {settings.showShortcuts && shortcutFor(note) && <span className="key-shortcut">{shortcutFor(note).toUpperCase()}</span>}
                </button>
              );
            })}
          </div>
          {spark.map((item) => <span className="floating-spark" key={item.id} style={{ left: `${item.left}%` }} aria-hidden="true">{item.symbol}</span>)}
        </div>
        <div className="piano-wood"><span>♡</span><b>Sweet Piano Room</b><span>♡</span></div>
      </div>
      <div className="piano-tools">
        <div className="octave-control" aria-label="Alterar oitava">
          <button className="icon-button" aria-label="Diminuir oitava" onClick={() => updateSettings({ octave: Math.max(1, settings.octave - 1) })} disabled={settings.octave <= 1}><ChevronLeft size={17} /></button>
          <span>oitava <b>{settings.octave}</b></span>
          <button className="icon-button" aria-label="Aumentar oitava" onClick={() => updateSettings({ octave: Math.min(7, settings.octave + 1) })} disabled={settings.octave >= 7}><ChevronRight size={17} /></button>
        </div>
        <button className={`tiny-toggle${settings.showNotes ? " checked" : ""}`} aria-pressed={settings.showNotes} onClick={() => updateSettings({ showNotes: !settings.showNotes })}><Eye size={14} /> notas</button>
        <span className="keyboard-hint"><Sparkles size={13} /> use A–; para tocar</span>
      </div>
    </section>
  );
}
