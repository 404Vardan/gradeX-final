import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "@/lib/translations";
import { useAuthStore } from "@/stores/authStore";
import { useGlobalStore } from "@/stores/globalStore";
import {
  Home, TrendingUp, BarChart3, Brain, Users, BookOpen,
  Trophy, User, Bell, Menu, X, Zap
} from "lucide-react";
import { useState } from "react";
import { AskGradex } from "@/components/AskGradex";
import { getLevelName } from "@/stores/authStore";

const NAV_ITEMS = [
  { path: "/", icon: Home, labelKey: "home" as const },
  { path: "/predict", icon: TrendingUp, labelKey: "predict" as const },
  { path: "/progress", icon: BarChart3, labelKey: "progress" as const },
  { path: "/quiz", icon: Brain, labelKey: "quiz" as const },
  { path: "/community", icon: Users, labelKey: "community" as const },
  { path: "/resources", icon: BookOpen, labelKey: "resources" as const },
  { path: "/leaderboard", icon: Trophy, labelKey: "leaderboard" as const },
  { path: "/profile", icon: User, labelKey: "profile" as const },
];

export function AppLayout() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const notifications = useGlobalStore((s) => s.notifications);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex relative">
      {/* CSS animated starfield background — never loses context */}
      <div className="fixed inset-0 -z-10 app-starfield" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 border-r border-border/60 bg-background/95 backdrop-blur-md fixed h-full z-30">
        <div className="px-5 py-6 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
              <span className="text-white font-extrabold text-sm">Gx</span>
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-foreground tracking-tight">
                Grade<span className="gradient-text">X</span>
              </h1>
              <p className="text-[10px] text-muted-foreground -mt-0.5">
                {profile?.student_type === "school" ? "Board Prep" : "Semester Mode"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-hide">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group ${
                  isActive
                    ? "gradient-primary text-white shadow-md glow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`
              }
            >
              <item.icon className="w-[18px] h-[18px] shrink-0" />
              <span>{t(item.labelKey)}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Card */}
        <div className="px-3 py-4 border-t border-border/60">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-xs font-bold text-white">
              {profile?.avatar_initials || "ST"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{profile?.name}</p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Zap className="w-3 h-3 text-yellow-400" />
                {profile?.xp} XP · <span className="capitalize">{getLevelName(profile?.level || 1)}</span>
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-background border-r border-border animate-slideUp">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/60">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                  <span className="text-white font-extrabold text-xs">Gx</span>
                </div>
                <span className="font-extrabold text-foreground">GradeX</span>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            <nav className="px-3 py-4 space-y-0.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? "gradient-primary text-white shadow-md"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    }`
                  }
                >
                  <item.icon className="w-[18px] h-[18px]" />
                  <span>{t(item.labelKey)}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:ml-60 min-h-screen pb-20 lg:pb-6 relative z-10">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-20 bg-background/90 backdrop-blur-md border-b border-border/60 px-4 py-3 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <Menu className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
              <span className="text-white font-extrabold text-[10px]">Gx</span>
            </div>
            <span className="font-extrabold text-foreground text-sm">GradeX</span>
          </div>
          <button className="p-2 rounded-lg hover:bg-secondary transition-colors relative">
            <Bell className="w-5 h-5 text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-red-500 rounded-full text-[8px] flex items-center justify-center text-white font-bold">
                {unreadCount}
              </span>
            )}
          </button>
        </header>

        <div className="p-4 lg:p-8 page-enter">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-background/95 backdrop-blur-md border-t border-border/60">
        <div className="flex items-center justify-around py-1.5">
          {NAV_ITEMS.slice(0, 5).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[9px] font-medium">{t(item.labelKey)}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Floating AI Chat */}
      <AskGradex />
    </div>
  );
}
