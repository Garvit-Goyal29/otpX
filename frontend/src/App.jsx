import { Suspense, lazy, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar";

const HomePage = lazy(() => import("./pages/HomePage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const PlaygroundPage = lazy(() => import("./pages/PlaygroundPage"));
const DocsPage = lazy(() => import("./pages/DocsPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const VersionsPage = lazy(() => import("./pages/VersionsPage"));
const AuthComingSoonPage = lazy(() => import("./pages/AuthComingSoonPage"));
const Footer = lazy(() => import("./components/Footer"));

function PageLoader() {
  return (
    <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center">
      <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-stone-200" />
        <span>Loading...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [generatedKey, setGeneratedKey] = useState("");
  const location = useLocation();

  function handleRouteScroll() {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  useEffect(() => {
    handleRouteScroll();
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col px-4 pb-10">
        <Suspense fallback={<PageLoader />}>
          <AnimatePresence mode="wait" onExitComplete={handleRouteScroll}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/register"
                element={<RegisterPage onRegistered={setGeneratedKey} />}
              />
              <Route
                path="/playground"
                element={<PlaygroundPage apiKey={generatedKey} />}
              />
              <Route
                path="/docs"
                element={<DocsPage apiKey={generatedKey} />}
              />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/versions" element={<VersionsPage />} />
              <Route
                path="/login"
                element={<AuthComingSoonPage mode="login" />}
              />
              <Route
                path="/signup"
                element={<AuthComingSoonPage mode="signup" />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
