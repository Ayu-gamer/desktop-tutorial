import { Link, useLocation } from 'react-router-dom';

/** 兜底页：任何没匹配到的路径都落到这里，不至于白屏。 */
function NotFoundPage() {
  const location = useLocation();

  return (
    <main className="page not-found-page">
      <h1>404</h1>
      <p>
        没有找到 <code>{location.pathname}</code> 这个页面。
      </p>
      <Link to="/" className="primary-link">
        回到首页
      </Link>
    </main>
  );
}

export default NotFoundPage;
