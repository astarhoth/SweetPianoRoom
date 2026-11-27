import { Music2, Heart, Settings2, Info, Piano } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useStudio } from "../../context/StudioContext";
import type { ReactNode } from "react";

const links = [
  { to: "/", label: "Meu piano", icon: Piano, end: true },
  { to: "/musicas", label: "Minhas músicas", icon: Music2 },
  { to: "/configuracoes", label: "Configurações", icon: Settings2 },
  { to: "/sobre", label: "Sobre", icon: Info },
];

export function StudioLayout({ children }: { children: ReactNode }) {
  const { audioError } = useStudio();
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand" aria-label="Sweet Piano Room, página inicial">
          <span className="brand-mark"><Music2 size={20} /></span>
          <span className="brand-name">Sweet Piano <i>Room</i><small>seu cantinho de melodias</small></span>
        </NavLink>
        <nav className="main-nav" aria-label="Navegação principal">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              <Icon size={15} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="top-note"><Heart size={14} fill="currentColor" /> feito com carinho</div>
      </header>
      {audioError && <div className="global-error" role="status">{audioError}</div>}
      <div className="page-wrap">{children}</div>
      <footer className="site-footer">
        <span>um quarto musical para suas pequenas grandes ideias</span>
        <span>Fan project não oficial · dados salvos neste navegador</span>
      </footer>
    </div>
  );
}
