"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  FolderOpen,
  Quote,
  BarChart3,
  Settings,
  LogOut,
  Crown,
  ChevronRight,
} from "lucide-react";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/projects", icon: FolderOpen, label: "Projects" },
  { href: "/citations", icon: Quote, label: "Citations" },
  { href: "/analysis", icon: BarChart3, label: "Data Analysis" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ email?: string; name?: string } | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser({
          email: user.email,
          name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
        });
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-surface-900 border-r border-white/5 shrink-0">
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-white/5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-white">ScholarAI</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  active
                    ? "bg-brand-600/20 text-brand-300 border border-brand-500/20"
                    : "text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
                }`}
              >
                <item.icon className={`w-4 h-4 ${active ? "text-brand-400" : "text-zinc-600 group-hover:text-zinc-400"}`} />
                {item.label}
                {active && <ChevronRight className="w-3 h-3 ml-auto text-brand-500" />}
              </Link>
            );
          })}
        </nav>

        {/* Pro badge */}
        <div className="p-3 border-t border-white/5 space-y-2">
          <div className="glass rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-semibold text-amber-300">Free Plan</span>
            </div>
            <p className="text-[11px] text-zinc-500 mb-2">1/1 projects used · 3/10 AI requests</p>
            <Link
              href="/settings"
              className="block text-center text-xs font-medium bg-brand-600 hover:bg-brand-500 text-white py-1.5 rounded-lg transition-colors"
            >
              Upgrade to Pro
            </Link>
          </div>

          {/* User */}
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-colors group">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold shrink-0 uppercase">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="flex-1 text-left min-w-0">
              <div className="text-xs font-medium text-zinc-300 truncate">{user?.name || 'Loading...'}</div>
              <div className="text-[10px] text-zinc-600 truncate">{user?.email || ''}</div>
            </div>
            <LogOut className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
