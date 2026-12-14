import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/Theme.Context.js";
import { useUser } from "../context/User.Context.js";

const NAV_LINKS = [
  { to: "/", label: "Main" },
  { to: "/profile", label: "My page" },
  { to: "/settings", label: "Settings page" },
  { to: "/about", label: "About this project" },
  { to: "/weather", label: "Weather" },
  { to: "/currency", label: "Currency" },
] as const;

export default function Header(): React.JSX.Element {
  const { theme, toggleTheme } = useTheme();
  const { userName, avatar } = useUser();
  const { pathname } = useLocation();

  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const updateIndicator = useCallback(() => {
    const activeIndex = NAV_LINKS.findIndex((item) =>
      item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)
    );
    const activeEl = linkRefs.current[activeIndex];
    const navEl = navRef.current;

    if (activeEl && navEl) {
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      });
    }
  }, [pathname]);

  useEffect(() => {
    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-300/70 bg-white/75 shadow-[0_8px_32px_rgba(15,23,42,0.07),inset_0_1px_0_0_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-150 transition-colors dark:border-white/15 dark:bg-slate-900/75 dark:shadow-[0_10px_34px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.16)]">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              SOCIAL NETWORK
            </h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              for communicate
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-slate-300/75 bg-white/75 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9)] backdrop-blur-xl dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)] sm:flex">
              {avatar ? (
                <img src={avatar} alt={userName} className="h-5 w-5 rounded-full object-cover" />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-sm">
                  {userName.charAt(0).toUpperCase() || "?"}
                </span>
              )}
              <span>{userName}</span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Включить дневную тему" : "Включить ночную тему"}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300/75 bg-white/75 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-200 hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)] dark:hover:bg-white/15"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400 transition-transform duration-300" />
                  <span>День</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-slate-700 transition-transform duration-300" />
                  <span>Ночь</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Центрированная стеклянная капсула меню со скользящей пилюлей */}
        <div className="flex justify-center">
          <nav
            ref={navRef}
            aria-label="Навигация"
            className="relative inline-flex max-w-full items-center justify-center gap-1 overflow-x-auto rounded-2xl border border-slate-300/75 bg-slate-200/60 p-1.5 shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/15 dark:bg-slate-950/70 dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]"
          >
            {/* Плавно скользящий активный фон */}
            {indicator.ready && (
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${indicator.left}px)`,
                  width: `${indicator.width}px`,
                }}
                className="pointer-events-none absolute inset-y-1.5 left-0 rounded-xl bg-blue-600 shadow-[0_4px_14px_rgba(37,99,235,0.45),inset_0_1px_0_0_rgba(255,255,255,0.4)] transition-[transform,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
              />
            )}

            {NAV_LINKS.map(({ to, label }, idx) => (
              <NavLink
                key={to}
                to={to}
                ref={(el) => {
                  linkRefs.current[idx] = el;
                }}
                className={({ isActive }) =>
                  `relative z-10 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-200 ${isActive
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
