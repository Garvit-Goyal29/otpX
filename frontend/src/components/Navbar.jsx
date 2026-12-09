import { Link, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import BrandLogo from "./BrandLogo";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/register", label: "API Key" },
  { to: "/playground", label: "Playground" },
  { to: "/docs", label: "Docs" },
  { to: "/versions", label: "Versions" },
  { to: "/terms", label: "Terms" },
  { to: "/privacy", label: "Privacy" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#0b0b0c]/85 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between px-4">
        <Link to="/" className="flex items-center">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-5 text-xs sm:flex">
          {NAV_ITEMS.map((item) => (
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
        </div>
      </div>

      <nav className="flex items-center gap-4 overflow-x-auto border-t border-zinc-800/60 px-4 py-2 text-[11px] sm:hidden">
        {NAV_ITEMS.map((item) => (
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
