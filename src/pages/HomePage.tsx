import { Link } from 'react-router-dom';

/** 首页：只是一个入口，不碰 Todo 的业务状态。 */
function HomePage() {
  return (
    <main className="page home-page">
      <h1>Todo 列表 V4.0 RC</h1>
      <p className="page-lead">
        W12 的 React + TypeScript 版本这里原样保留，这一版只加了路由和三个页面。
      </p>
      <Link to="/todos" className="primary-link">
        进入待办列表 →
      </Link>
    </main>
  );
}

export default HomePage;
