import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { StudioLayout } from "./components/layout/StudioLayout";
import { PianoPage } from "./pages/Piano/PianoPage";
import { MyMusicPage } from "./pages/MyMusic/MyMusicPage";
import { SettingsPage } from "./pages/Settings/SettingsPage";
import { AboutPage } from "./pages/About/AboutPage";

export default function App() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  return (
    <StudioLayout>
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={reduceMotion ? false : { opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
        >
          <Routes location={location}>
            <Route path="/" element={<PianoPage />} />
            <Route path="/musicas" element={<MyMusicPage />} />
            <Route path="/configuracoes" element={<SettingsPage />} />
            <Route path="/sobre" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
    </StudioLayout>
  );
}
