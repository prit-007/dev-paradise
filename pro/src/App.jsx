// App.jsx
import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import ErrorBoundary from './components/common/ErrorBoundary';
import ScrollToTop from './components/common/ScrollToTop';

const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Team = lazy(() => import('./pages/Team'));
const TeamProfile = lazy(() => import('./pages/TeamProfile'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Contact = lazy(() => import('./pages/Contact'));
const Testimonials = lazy(() => import('./pages/Testimonials'));

const PageLoader = () => (
  <div className="min-h-[70vh] w-full flex items-center justify-center bg-[#FDF2F8] dark:bg-slate-950 transition-colors">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#EC4899] to-[#0891B2] animate-pulse shadow-md" />
      <span className="text-xs font-mono tracking-widest uppercase text-slate-500 dark:text-slate-400">
        Loading studio view…
      </span>
    </div>
  </div>
);

function PathHandler({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const path = params.get('path');
    if (path) {
      const cleanPath = path + window.location.hash;
      navigate(cleanPath, { replace: true });
      window.history.replaceState({}, '', cleanPath);
    }
  }, [navigate, location]);

  return children;
}

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <ScrollToTop />
        <PathHandler>
          <Suspense fallback={<PageLoader />}>
            <Routes>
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
          </Suspense>
        </PathHandler>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
