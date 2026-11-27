import { useEffect, useRef, useState } from "react";
import { Check, Music2, Volume2 } from "lucide-react";
import { useStudio } from "../../context/StudioContext";
import { useMetronome } from "../../hooks/useMetronome";
import type { Instrument } from "../../types/music";

const instruments: { value: Instrument; title: string; note: string }[] = [
  { value: "piano", title: "Piano clássico", note: "redondo e acolhedor" },
  { value: "soft", title: "Piano suave", note: "macio como algodão" },
  { value: "music-box", title: "Caixinha de música", note: "pequena e cintilante" },
  { value: "electric", title: "Piano elétrico", note: "um toque aveludado" },
];

export function SettingsPage() {
  const { settings, updateSettings, playFor } = useStudio();
  const [saved, setSaved] = useState(false);
  const savedTimer = useRef<number | undefined>(undefined);
  useMetronome(settings.metronome, settings.bpm, () => {
    void playFor("C6", 90, 0.45).catch(() => undefined);
  });

  const update = (patch: Partial<typeof settings>) => {
    updateSettings(patch);
    setSaved(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 1800);
  };

  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  return (
    <div className="settings-page">
      <div className="page-intro">
        <div><div className="eyebrow">AJUSTE O SEU CANTINHO</div><h1>Configurações <em>musicais</em></h1><p>Pequenos detalhes para a música soar do seu jeitinho.</p></div>
        <div className="intro-stamp settings-stamp" aria-hidden="true"><Music2 size={26} /><small>seu som,<br />suas regras</small></div>
      </div>
      {saved && <div className="settings-saved" role="status"><Check size={14} /> preferências salvas neste navegador</div>}
      <div className="settings-paper">
        <section className="setting-section">
          <div className="setting-icon"><Volume2 size={19} /></div>
          <div className="setting-body">
            <h2>Som do piano</h2><p>Deixe o volume confortável para você.</p>
            <div className="volume-row"><label htmlFor="volume">Volume</label><input id="volume" type="range" min="0" max="100" value={settings.volume} onChange={(event) => update({ volume: Number(event.target.value) })} /><output htmlFor="volume">{settings.volume}%</output></div>
            <label className="setting-toggle"><span><b>Sustain</b><small>Prolonga o som das notas enquanto estiver ligado.</small></span><input type="checkbox" checked={settings.sustain} onChange={(event) => update({ sustain: event.target.checked })} /><i /></label>
            <label className="setting-toggle"><span><b>Mostrar nomes das notas</b><small>Exibe o nome musical nas teclas do piano.</small></span><input type="checkbox" checked={settings.showNotes} onChange={(event) => update({ showNotes: event.target.checked })} /><i /></label>
            <label className="setting-toggle"><span><b>Mostrar atalhos do teclado</b><small>Exibe os atalhos nas teclas brancas.</small></span><input type="checkbox" checked={settings.showShortcuts} onChange={(event) => update({ showShortcuts: event.target.checked })} /><i /></label>
            <label className="setting-toggle"><span><b>Efeitos delicados</b><small>Pequenas estrelinhas ao tocar as teclas.</small></span><input type="checkbox" checked={settings.visualEffects} onChange={(event) => update({ visualEffects: event.target.checked })} /><i /></label>
          </div>
        </section>
        <section className="setting-section">
          <div className="setting-icon">♫</div>
          <div className="setting-body">
            <h2>Seu instrumento</h2><p>Clique em um timbre para selecionar e ouvir uma prévia.</p>
            <div className="instrument-options">
              {instruments.map((instrument) => <button key={instrument.value} className={`instrument-option${settings.instrument === instrument.value ? " selected" : ""}`} onClick={() => update({ instrument: instrument.value })} aria-pressed={settings.instrument === instrument.value}>
                <span className="instrument-option-mark">{settings.instrument === instrument.value ? <Check size={14} /> : "♫"}</span><b>{instrument.title}</b><small>{instrument.note}</small>
              </button>)}
            </div>
          </div>
        </section>
        <section className="setting-section last-section">
          <div className="setting-icon">♩</div>
          <div className="setting-body">
            <h2>Metrônomo</h2><p>Um pulso gentil para ajudar a encontrar o ritmo.</p>
            <label className="setting-toggle"><span><b>Ativar metrônomo</b><small>O pulso toca enquanto você estiver nesta página.</small></span><input type="checkbox" checked={settings.metronome} onChange={(event) => update({ metronome: event.target.checked })} /><i /></label>
            <div className="volume-row bpm-row"><label htmlFor="bpm">Andamento</label><input id="bpm" type="range" min="40" max="200" value={settings.bpm} onChange={(event) => update({ bpm: Number(event.target.value) })} disabled={!settings.metronome} /><output htmlFor="bpm">{settings.bpm} BPM</output></div>
          </div>
        </section>
      </div>
      <p className="storage-note">Suas preferências são guardadas localmente neste navegador. ♡</p>
    </div>
  );
}
