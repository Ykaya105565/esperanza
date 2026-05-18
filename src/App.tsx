import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useSettingsStore } from './store/settingsStore';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard';
import Niveles from './pages/Niveles';
import Unidad from './pages/Unidad';
import EscuchaActiva from './pages/EscuchaActiva';
import EscuchaPasiva from './pages/EscuchaPasiva';
import LabPronunciacion from './pages/LabPronunciacion';
import Dictado from './pages/Dictado';
import Escritura from './pages/Escritura';
import Cartas from './pages/Cartas';
import Configuracion from './pages/Configuracion';

export default function App() {
  const { settings } = useSettingsStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  return (
    <BrowserRouter basename="/esperanza">
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="niveles" element={<Niveles />} />
          <Route path="unidad/:unitId" element={<Unidad />} />
          <Route path="escucha-activa/:textId" element={<EscuchaActiva />} />
          <Route path="escucha-pasiva" element={<EscuchaPasiva />} />
          <Route path="lab-pronunciacion/:textId" element={<LabPronunciacion />} />
          <Route path="dictado" element={<Dictado />} />
          <Route path="escritura" element={<Escritura />} />
          <Route path="cartas" element={<Cartas />} />
          <Route path="configuracion" element={<Configuracion />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
