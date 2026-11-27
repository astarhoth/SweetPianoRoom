import { useMemo, useRef, useState } from "react";
import { ArrowDownUp, Copy, Download, Heart, Music2, Play, Plus, Search, Trash2, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { updateComposition, useStudio } from "../../context/StudioContext";
import { usePlayback } from "../../hooks/usePlayback";
import { isCompositionData } from "../../repositories/LocalStorageMusicRepository";
import type { Composition } from "../../types/music";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function formatDuration(ms: number) {
  const total = Math.floor(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function MyMusicPage() {
  const { musics, saveMusic, deleteMusic, playFor, releaseAll } = useStudio();
  const playback = usePlayback(playFor, releaseAll);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sort, setSort] = useState<"updated" | "title" | "created">("updated");
  const [message, setMessage] = useState("");

  const visible = useMemo(() => musics.filter((music) => music.title.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR")) && (!favoritesOnly || music.favorite))
    .sort((a, b) => sort === "title" ? a.title.localeCompare(b.title, "pt-BR") : sort === "created" ? b.createdAt.localeCompare(a.createdAt) : b.updatedAt.localeCompare(a.updatedAt)), [favoritesOnly, musics, query, sort]);

  const toggleFavorite = (music: Composition) => saveMusic(updateComposition(music, { favorite: !music.favorite }));
  const rename = (music: Composition) => {
    const title = window.prompt("Qual será o novo nome da melodia?", music.title);
    if (title?.trim()) saveMusic(updateComposition(music, { title: title.trim() }));
  };
  const duplicate = (music: Composition) => saveMusic({
    ...music,
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title: `${music.title} — cópia`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    favorite: false,
  });
  const remove = (music: Composition) => {
    if (window.confirm(`Excluir “${music.title}”? Esta ação não pode ser desfeita.`)) deleteMusic(music.id);
  };
  const exportMusic = (music?: Composition) => {
    const data = music ? [music] : musics;
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, musics: data }, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = music ? `${music.title.replace(/[^\p{L}\p{N}-]+/gu, "-")}.json` : "minhas-musicas-sweet-piano.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importMusic = async (file?: File) => {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const items = Array.isArray(parsed) ? parsed : (parsed as { musics?: unknown }).musics;
      if (!Array.isArray(items) || items.some((item) => !isCompositionData(item))) {
        throw new Error("O arquivo não contém uma coleção de músicas válida.");
      }
      items.forEach((item) => {
        const now = new Date().toISOString();
        const valid = item as Composition;
        saveMusic({ ...valid, id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`, createdAt: now, updatedAt: now, favorite: false });
      });
      setMessage(`${items.length} ${items.length === 1 ? "melodia importada" : "melodias importadas"} com sucesso.`);
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Não foi possível importar esse arquivo.");
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="library-page">
      <div className="page-intro library-intro">
        <div><div className="eyebrow">SEU CADERNINHO MUSICAL</div><h1>Minhas <em>músicas</em></h1><p>Cada melodinha é uma lembrança feita por você.</p></div>
        <div className="library-count"><span>{String(musics.length).padStart(2, "0")}</span><small>partituras<br />guardadas</small></div>
      </div>
      <div className="library-toolbar">
        <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Procurar uma melodia…" aria-label="Pesquisar por nome" /></label>
        <button className={`filter-button${favoritesOnly ? " selected" : ""}`} onClick={() => setFavoritesOnly(!favoritesOnly)} aria-pressed={favoritesOnly}><Heart size={15} fill={favoritesOnly ? "currentColor" : "none"} /> favoritas</button>
        <label className="sort-field"><ArrowDownUp size={14} /><select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} aria-label="Ordenar músicas"><option value="updated">Recentes</option><option value="created">Mais antigas</option><option value="title">Nome</option></select></label>
        <button className="button button-outline" onClick={() => exportMusic()} disabled={!musics.length}><Download size={15} /> Exportar tudo</button>
        <button className="button button-soft" onClick={() => inputRef.current?.click()}><Upload size={15} /> Importar</button>
        <input ref={inputRef} className="sr-only" type="file" accept=".json,application/json" onChange={(event) => void importMusic(event.target.files?.[0])} />
      </div>
      {message && <div className="inline-message" role="status">{message}<button onClick={() => setMessage("")} aria-label="Fechar mensagem">×</button></div>}

      {visible.length ? <div className="music-grid">
        {visible.map((music, index) => {
          const noteCount = music.events.filter((event) => event.type === "note").length;
          const playing = playback.playing && playback.position > 0;
          return <article className={`music-sheet sheet-${index % 4}`} key={music.id}>
            <div className="sheet-top"><span className="sheet-staff">♫　♪　♫</span><button className={`favorite-button${music.favorite ? " favorite" : ""}`} onClick={() => toggleFavorite(music)} aria-label={music.favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}><Heart size={17} fill={music.favorite ? "currentColor" : "none"} /></button></div>
            <div className="sheet-title"><span className="sheet-flower">✿</span><h2>{music.title}</h2></div>
            <p className="sheet-date">guardada em {formatDate(music.createdAt)}</p>
            <div className="sheet-stats"><span><Music2 size={13} /> {noteCount} {noteCount === 1 ? "nota" : "notas"}</span><span>{formatDuration(music.duration)}</span></div>
            <div className="sheet-updated">última edição {formatDate(music.updatedAt)}</div>
            <div className="sheet-actions">
              <button className="button button-primary play-button" onClick={() => playback.start(music.events, music.duration, true)}><Play size={14} fill="currentColor" /> {playing ? "Tocar outra" : "Reproduzir"}</button>
              <button className="icon-button" onClick={() => rename(music)} aria-label="Renomear"><span className="pencil-icon">✎</span></button>
              <button className="icon-button" onClick={() => duplicate(music)} aria-label="Duplicar"><Copy size={15} /></button>
              <button className="icon-button danger-icon" onClick={() => remove(music)} aria-label="Excluir"><Trash2 size={15} /></button>
              <button className="icon-button" onClick={() => exportMusic(music)} aria-label="Exportar composição"><Download size={15} /></button>
            </div>
          </article>;
        })}
      </div> : <div className="empty-library">
        <div className="empty-illustration"><span>♫</span><span>✿</span><span>♪</span></div>
        <p className="eyebrow">{query || favoritesOnly ? "NENHUMA PARTITURA ENCONTRADA" : "SEU CADERNO ESTÁ EM BRANCO"}</p>
        <h2>{query || favoritesOnly ? "Tente outra busca" : "Toda grande canção começa com uma nota"}</h2>
        <p>{query || favoritesOnly ? "Experimente mudar os filtros ou procurar outro nome." : "Visite o piano e grave sua primeira melodia para guardá-la aqui."}</p>
        {!query && !favoritesOnly && <button className="button button-primary" onClick={() => navigate("/")}><Plus size={16} /> criar minha primeira música</button>}
      </div>}
      <p className="storage-note">As partituras são guardadas somente neste navegador. Exporte um arquivo JSON para manter uma cópia segura. ♡</p>
    </div>
  );
}
