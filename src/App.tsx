import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import ArchivePage from './pages/ArchivePage';
import NotFoundPage from './pages/NotFoundPage';
import TodoPage from './pages/TodoPage';

/** GitHub Pages 部署在 /desktop-tutorial/ 子路径下，BrowserRouter 要带同一个 basename。 */
const routerBase = import.meta.env.BASE_URL.replace(/\/$/, '');

/** 应用外壳：根路径直接进待办功能页，只有功能页与归档演示页，不再单独做首页。 */
function App() {
  return (
    <BrowserRouter basename={routerBase || undefined}>
      <nav className="app-nav">
        <NavLink to="/todos" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          待办
        </NavLink>
        <NavLink to="/archive" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          归档
        </NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/todos" replace />} />
        <Route path="/todos" element={<TodoPage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
