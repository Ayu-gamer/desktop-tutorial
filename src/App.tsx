import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import ArchivePage from './pages/ArchivePage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import TodoPage from './pages/TodoPage';

/** GitHub Pages 部署在 /desktop-tutorial/ 子路径下，BrowserRouter 要带同一个 basename。 */
const routerBase = import.meta.env.BASE_URL.replace(/\/$/, '');

/** 应用外壳：路由 + 全站导航。页面各自独立，Todo 业务仍留在 TodoApp 里。 */
function App() {
  return (
    <BrowserRouter basename={routerBase || undefined}>
      <nav className="app-nav">
        <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} end>
          首页
        </NavLink>
        <NavLink to="/todos" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          待办
        </NavLink>
        <NavLink to="/archive" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          归档
        </NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/todos" element={<TodoPage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
