import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Cairn from './Cairn';
import './NotFoundPage.css';

/* The stack is a stone short. Reaching for the way home puts it back. */
const NotFoundPage = () => {
  const [found, setFound] = useState(false);

  useEffect(() => {
    const before = document.title;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.append(robots);
    document.title = 'Page not found | Pebbl';
    return () => {
      document.title = before;
      robots.remove();
    };
  }, []);

  return (
    <main id="main" className="not-found">
      <div className="container not-found-grid">
        <div>
          <p className="not-found-code">Error 404</p>
          <h1 className="title-1">Page not found.</h1>
          <p className="lead">
            The page you are looking for doesn’t exist, has been moved, or is temporarily unavailable.
          </p>
          <div className="not-found-actions">
            <Link
              to="/"
              className="btn btn--prominent"
              onPointerEnter={() => setFound(true)}
              onPointerLeave={() => setFound(false)}
              onFocus={() => setFound(true)}
              onBlur={() => setFound(false)}
            >
              Return to Home
            </Link>
            <Link to="/products" className="btn btn--plain">See our products</Link>
          </div>
        </div>
        <Cairn placed={found ? 3 : 2} />
      </div>
    </main>
  );
};

export default NotFoundPage;
