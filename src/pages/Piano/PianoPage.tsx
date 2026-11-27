import { useEffect, useState } from "react";
import { CircleStop, Disc3, Headphones, Pause, Play, Save, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { VirtualPiano } from "../../components/piano/VirtualPiano";
import { createComposition, useStudio } from "../../context/StudioContext";
import { usePlayback } from "../../hooks/usePlayback";

function formatTime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function PianoPage() {
  const { recorder, musics, settings, saveMusic, playFor, releaseAll } = useStudio();
  const playback = usePlayback(playFor, releaseAll);
  const [recordingReady, setRecordingReady] = useState(false);
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (recorder.status !== "idle") {
      playback.stop();
      setRecordingReady(false);
    }
  }, [recorder.status]);

  const finishRecording = () => {
    recorder.stop();
    setRecordingReady(true);
  };

  const saveRecording = () => {
    if (!recorder.events.some((event) => event.type === "note")) return;
    saveMusic(createComposition(title || `Melodia ${musics.length + 1}`, recorder.events, recorder.elapsed));
    recorder.discard();
    setRecordingReady(false);
    setTitle("");
  };

  const notes = recorder.events.filter((event) => event.type === "note").length;
  return (
    <div className="studio-page">
      <div className="page-intro">
        <div>
          <div className="eyebrow">BEM-VINDA AO SEU CANTINHO</div>
          <h1>Deixe a música <em>florescer</em></h1>
          <p>Um lugarzinho só seu para brincar com melodias e guardar o que o coração inventar.</p>
        </div>
        <div className="intro-stamp" aria-hidden="true"><span>♫</span><small>toque<br />com amor</small></div>
      </div>
      <VirtualPiano />
      <section className="music-console" aria-label="Controles de gravação e reprodução">
        <div className="console-record">
          <div className="console-heading"><span className="record-indicator" /> <b>Um pedacinho de música</b><span className="console-time">{formatTime(recorder.elapsed)}</span></div>
          <p>{recorder.status === "recording" ? "Gravando sua melodia…" : recorder.status === "paused" ? "Gravação pausada — pode respirar." : recordingReady ? `${notes} ${notes === 1 ? "nota guardada" : "notas guardadas"} na gravação.` : "Aperte gravar e deixe os dedos passearem."}</p>
          <div className="console-actions">
            {recorder.status === "idle" && !recordingReady && <button className="button button-primary" onClick={() => recorder.start(settings.sustain)}><Disc3 size={16} /> Gravar</button>}
            {recorder.status === "recording" && <button className="button button-soft" onClick={recorder.pause}><Pause size={15} /> Pausar</button>}
            {recorder.status === "paused" && <button className="button button-primary" onClick={() => recorder.start(settings.sustain)}><Play size={15} /> Continuar</button>}
            {(recorder.status === "recording" || recorder.status === "paused") && <button className="button button-outline" onClick={finishRecording}><CircleStop size={15} /> Finalizar</button>}
            {recordingReady && <>
              <button className="button button-primary" onClick={() => playback.playing ? playback.pause() : playback.start(recorder.events, recorder.elapsed, playback.position === 0)}>{playback.playing ? <Pause size={15} /> : <Play size={15} />}{playback.playing ? "Pausar" : "Ouvir"}</button>
              <button className="button button-outline" onClick={() => { recorder.discard(); playback.stop(); setRecordingReady(false); }}><Trash2 size={15} /> Descartar</button>
            </>}
          </div>
          {recordingReady && <div className="save-row">
            <label className="sr-only" htmlFor="recording-title">Nome da composição</label>
            <input id="recording-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Dê um nome para sua melodia…" maxLength={70} />
            <button className="button button-primary" onClick={saveRecording} disabled={notes === 0}><Save size={15} /> Salvar</button>
          </div>}
        </div>
        <div className="console-divider" />
        <div className="console-play">
          <div className="headphone-badge"><Headphones size={20} /></div>
          <div><b>Seu caderninho</b><p>{musics.length ? `${musics.length} ${musics.length === 1 ? "melodia guardada" : "melodias guardadas"} com carinho` : "Suas músicas salvas aparecem aqui."}</p></div>
          <Link className="text-link" to="/musicas">ver músicas <span>→</span></Link>
        </div>
      </section>
      <p className="storage-note">♡ Suas composições ficam armazenadas neste navegador e podem ser perdidas se os dados forem apagados.</p>
    </div>
  );
}
