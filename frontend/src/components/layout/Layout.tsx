import React from "react";
import { motion } from "framer-motion";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import LanguageSelector from "./LanguageSelector";

type NavItem = {
  label: string;
  path: string;
  icon: (active: boolean) => React.ReactNode;
  mobile?: boolean;
};

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    path: "/dashboard",
    mobile: true,
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 12.5 12 4l9 8.5" />
        <path d="M5.5 10.5V20h13V10.5" />
      </svg>
    )
  },
  {
    label: "Vocabulary",
    path: "/vocabulary",
    mobile: true,
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v14H6.5A2.5 2.5 0 0 0 4 20.5Z" />
        <path d="M4 6.5v14" />
      </svg>
    )
  },
  {
    label: "Exercises",
    path: "/practice",
    mobile: true,
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M9 11.5 11.5 14 16 9.5" />
        <rect x="4" y="4" width="16" height="16" rx="3" />
      </svg>
    )
  },
  {
    label: "Leaderboard",
    path: "/leaderboard",
    mobile: true,
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 20v-6" />
        <path d="M12 20V9" />
        <path d="M18 20v-3" />
        <path d="M4 20h16" />
      </svg>
    )
  },
  {
    label: "Profile",
    path: "/profile",
    mobile: true,
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" />
      </svg>
    )
  },
  {
    label: "AR Mode",
    path: "/ar-mode",
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="m3 8.5 9-5 9 5-9 5Z" />
        <path d="M3 8.5v7l9 5 9-5v-7" />
      </svg>
    )
  },
  {
    label: "Pronunciation",
    path: "/pronunciation",
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 5v14" />
        <path d="M8.5 8.5a5 5 0 0 0 0 7" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      </svg>
    )
  },
  {
    label: "Chat",
    path: "/chat",
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 18.2 4 20V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6Z" />
        <path d="M8 9h8" />
        <path d="M8 13h5" />
      </svg>
    )
  },
  {
    label: "Settings",
    path: "/settings",
    icon: (active) => (
      <svg className={`h-5 w-5 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.86l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .16 1.7 1.7 0 0 0-.86 1.47V21a2 2 0 0 1-4 0v-.08a1.7 1.7 0 0 0-.86-1.47A1.7 1.7 0 0 0 7.2 19.4a1.7 1.7 0 0 0-1.86.3l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 2.8 15a1.7 1.7 0 0 0-.16-1 1.7 1.7 0 0 0-1.47-.86H1a2 2 0 0 1 0-4h.08a1.7 1.7 0 0 0 1.47-.86A1.7 1.7 0 0 0 2.8 7.2a1.7 1.7 0 0 0-.3-1.86l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 7.2 2.8a1.7 1.7 0 0 0 1-.16A1.7 1.7 0 0 0 9.06 1.2V1a2 2 0 0 1 4 0v.08a1.7 1.7 0 0 0 .86 1.47 1.7 1.7 0 0 0 1 .16 1.7 1.7 0 0 0 1.86-.3l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 7.2a1.7 1.7 0 0 0 .16 1c.31.54.89.87 1.51.86H21a2 2 0 0 1 0 4h-.08a1.7 1.7 0 0 0-1.47.86c-.18.31-.24.68-.16 1.04Z" />
      </svg>
    )
  }
];

const Layout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useApp();

  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      <div className="page-shell flex min-h-screen gap-4 px-3 py-3 sm:px-5 sm:py-5 lg:gap-6 lg:px-6 lg:py-6">
        <aside className="glass hidden w-72 shrink-0 rounded-[26px] p-4 lg:flex lg:flex-col">
          <div className="rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 p-[1px]">
            <div className="rounded-2xl bg-white/80 p-4 dark:bg-gray-950/65">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-lg font-bold text-white shadow-lg shadow-indigo-500/40">
                  S
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-gray-900 dark:text-white">SpeakAR</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Flashcard Learning Hub</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white/65 p-3 dark:bg-gray-900/55">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Your XP</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{user?.totalXP ?? 0}</p>
          </div>

          <nav className="mt-4 space-y-1.5">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`relative flex w-full items-center gap-3 overflow-hidden rounded-2xl px-3 py-3 text-left transition-all duration-300 ${
                    active
                      ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/35"
                      : "text-gray-700 hover:bg-white/80 dark:text-gray-200 dark:hover:bg-gray-800/70"
                  }`}
                >
                  <span className={`absolute inset-0 ${active ? "bg-white/10" : ""}`} />
                  <span className="relative">{item.icon(active)}</span>
                  <span className={`relative text-sm font-semibold ${active ? "text-white" : ""}`}>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-2 pt-4">
            <div className="rounded-2xl bg-white/60 p-3 dark:bg-gray-900/55">
              <LanguageSelector />
            </div>
            <button
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Sign Out
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="glass rounded-3xl p-3 sm:p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Welcome</p>
                <h1 className="font-display text-xl font-bold text-gray-900 dark:text-white">{user?.name || "Learner"}</h1>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500/15 to-cyan-500/15 px-3 py-2 dark:from-indigo-500/20 dark:to-cyan-500/20">
                  <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.95)]" />
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{user?.totalXP ?? 0} XP</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
                  title="Sign Out"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            </div>
          </header>

          <main className="relative mt-4 flex-1">
            <motion.section
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: "easeInOut" }}
              className="h-full"
            >
              <Outlet />
            </motion.section>
          </main>
        </div>
      </div>

      <nav className="fixed inset-x-2 bottom-2 z-50 lg:hidden">
        <div className="glass mx-auto flex max-w-xl items-center justify-between rounded-3xl p-2 shadow-2xl">
          {navItems.filter((item) => item.mobile).map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="relative flex min-w-[64px] flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-semibold"
              >
                {active && (
                  <motion.span
                    layoutId="mobile-active-nav"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/40"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{item.icon(active)}</span>
                <span className={`relative z-10 ${active ? "text-white" : "text-gray-600 dark:text-gray-300"}`}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Layout;
