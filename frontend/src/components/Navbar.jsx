import { Link, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import BrandLogo from "./BrandLogo";

const BASE_NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/register", label: "API Key" },
  { to: "/playground", label: "Playground" },
  { to: "/docs", label: "Docs" },
  { to: "/versions", label: "Versions" },
  { to: "/terms", label: "Terms" },
  { to: "/privacy", label: "Privacy" },
];

export default function Navbar({ authUser, onLogout }) {
  const navItems = BASE_NAV_ITEMS.filter(
    (item) => !(authUser && item.to === "/versions")
  ).map((item) =>
    item.to === "/register" && authUser
      ? { to: "/dashboard", label: "Dashboard" }
      : item
  );

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#0b0b0c]/85 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between px-4">
        <Link to="/" className="flex items-center">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-5 text-xs sm:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `transition-colors ${isActive ? "text-stone-100 font-medium" : "text-zinc-400 hover:text-zinc-100"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {authUser ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded border border-zinc-800 bg-[#111113] px-2.5 py-1 text-xs text-zinc-200 transition-colors hover:border-zinc-700 hover:text-stone-100"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="max-w-[110px] truncate">{authUser.firstName}</span>
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="cursor-pointer rounded border border-zinc-800 px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `rounded border px-2.5 py-1 text-xs transition-colors ${isActive
                    ? "border-zinc-600 text-zinc-100"
                    : "border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-100"
                  }`
                }
              >
                Log In
              </NavLink>
              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/signup"
                  className="inline-flex rounded bg-gradient-to-b from-stone-100 to-stone-300 px-2.5 py-1 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
                >
                  Sign Up
                </Link>
              </motion.div>
            </>
          )}
        </div>
      </div>

      <nav className="flex items-center gap-4 overflow-x-auto border-t border-zinc-800/60 px-4 py-2 text-[11px] sm:hidden">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `shrink-0 transition-colors ${isActive ? "text-stone-100 font-medium" : "text-zinc-400"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
