import { Suspense, lazy, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar";
import { API_BASE_URL } from "./config/api";

const HomePage = lazy(() => import("./pages/HomePage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const PlaygroundPage = lazy(() => import("./pages/PlaygroundPage"));
const DocsPage = lazy(() => import("./pages/DocsPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const VersionsPage = lazy(() => import("./pages/VersionsPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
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
  const [authUser, setAuthUser] = useState(() => {
    try {
      const raw =
        window.localStorage.getItem("otpx_user") ||
        window.sessionStorage.getItem("otpx_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const location = useLocation();
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/signup";

  useEffect(() => {
    const token =
      window.localStorage.getItem("otpx_token") ||
      window.sessionStorage.getItem("otpx_token");
    if (!token) return;

    fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 404) {
          handleLogout();
          return;
        }
        const data = await res.json().catch(() => null);
        if (res.ok && data?.success && data.user) {
          setAuthUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  function handleLogout() {
    window.localStorage.removeItem("otpx_token");
    window.localStorage.removeItem("otpx_user");
    window.sessionStorage.removeItem("otpx_token");
    window.sessionStorage.removeItem("otpx_user");
    setAuthUser(null);
  }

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
      <Navbar authUser={authUser} onLogout={handleLogout} />

      <main
        className={`mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 ${
          isAuthPage ? "" : "pb-10"
        }`}
      >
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
                path="/dashboard"
                element={
                  authUser ? (
                    <DashboardPage
                      authUser={authUser}
                      onSelectKey={setGeneratedKey}
                      onAuthExpired={handleLogout}
                    />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
              <Route
                path="/login"
                element={<LoginPage onAuthSuccess={setAuthUser} />}
              />
              <Route
                path="/signup"
                element={<SignupPage onAuthSuccess={setAuthUser} />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>

      {!isAuthPage && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      )}
    </div>
  );
}
