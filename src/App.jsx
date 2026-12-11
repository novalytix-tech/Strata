import { HashRouter, Route, Routes } from 'react-router-dom';
import { DeskProvider, useDesk } from './context/DeskContext';
import Portal from './pages/Portal';
import Admin from './pages/Admin';
import { Toast } from './components/ui';

// HashRouter works on any static host with no server rewrites.
// Switch to BrowserRouter once Express serves the build with a catch-all route.
function Shell() {
  const { db } = useDesk();
  if (!db) return <div className="loading"><div className="spinner" />Loading the service desk…</div>;
  return (
    <>
      <Routes>
        <Route path="/" element={<Portal />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Portal />} />
      </Routes>
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <DeskProvider>
      <HashRouter><Shell /></HashRouter>
    </DeskProvider>
  );
}
