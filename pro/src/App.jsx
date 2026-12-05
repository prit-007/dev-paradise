// App.jsx
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import About from './pages/About';
import Services from './pages/Services';
import Team from './pages/Team';
import TeamProfile from './pages/TeamProfile';
import Portfolio from './pages/Portfolio';
import ProjectDetail from './pages/ProjectDetail';
import Contact from './pages/Contact';
import Testimonials from './pages/Testimonials';
import Home from './pages/Home';
import ErrorBoundary from './components/common/ErrorBoundary';
import ScrollToTop from './components/common/ScrollToTop';

const WorldPage = lazy(() => import('@/world/WorldPage'));
const WorldCreditsPage = lazy(() => import('@/world/WorldCreditsPage'));

function WorldFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
      <p className="text-sm font-medium">Loading the world scene...</p>
    </div>
  );
}

function PathHandler({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const path = params.get('path');
    if (path) {
      const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
      const normalized = base && path.startsWith(base) ? path.slice(base.length) || '/' : path;
      const cleanPath = normalized + window.location.hash;
      navigate(cleanPath, { replace: true });
    }
  }, [navigate, location]);

  return children;
}

function App() {
  return (
    <ErrorBoundary>
      <Router basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <PathHandler>
          <Routes>
            <Route
              path="/world"
              element={
                <Suspense fallback={<WorldFallback />}>
                  <WorldPage />
                </Suspense>
              }
            />
            <Route
              path="/world/credits"
              element={
                <Suspense fallback={<WorldFallback />}>
                  <WorldCreditsPage />
                </Suspense>
              }
            />
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="services" element={<Services />} />
              <Route path="team" element={<Team />} />
              <Route path="team/:slug" element={<TeamProfile />} />
              <Route path="portfolio" element={<Portfolio />} />
              <Route path="portfolio/:id" element={<ProjectDetail />} />
              <Route path="contact" element={<Contact />} />
              <Route path="testimonials" element={<Testimonials />} />
              {/* 404 page */}
              <Route
                path="*"
                element={
                  <div className="text-center pt-32 pb-24 px-4 bg-[#FDF2F8] dark:bg-slate-950 min-h-[70vh] flex flex-col items-center justify-center">
                    <span className="neo-badge mb-4">404 · Route Not Found</span>
                    <h2 className="text-4xl sm:text-5xl font-heading font-black text-slate-900 dark:text-white mb-3">
                      Page Not Found
                    </h2>
                    <p className="font-sans text-slate-600 dark:text-slate-400 mb-8 max-w-md">
                      The requested page could not be located in our production directory.
                    </p>
                    <Link
                      to="/"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#0891B2] text-white font-heading font-semibold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer"
                    >
                      Back to Home
                    </Link>
                  </div>
                }
              />
            </Route>
          </Routes>
        </PathHandler>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
