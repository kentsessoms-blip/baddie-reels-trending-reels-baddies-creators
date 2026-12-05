import { useEffect, useState } from "react";
import { Outlet, Link, useLocation, Navigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, LayoutDashboard, Users, ShieldCheck, Flag, Gift, ShoppingBag, Megaphone, Wrench } from "lucide-react";

const NAV = [
  { to: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/admin/members", label: "Members", Icon: Users },
  { to: "/admin/moderation", label: "Moderation", Icon: ShieldCheck },
  { to: "/admin/flags", label: "Flags", Icon: Flag },
  { to: "/admin/trials", label: "Trials", Icon: Gift },
  { to: "/admin/orders", label: "Store Orders", Icon: ShoppingBag },
  { to: "/admin/segments", label: "Segments", Icon: Megaphone },
  { to: "/admin/tools", label: "More Tools", Icon: Wrench },
];

export default function AdminLayout() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { pathname } = useLocation();

  useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen grid place-items-center bg-[#0c0f14]"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;
  if (!user || user.role !== "admin") return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-[#0c0f14] text-white">
      <header className="border-b border-white/5 sticky top-0 z-30 bg-[#0c0f14]/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/admin" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black text-sm">B</div>
            <span className="font-bold hidden sm:block">Admin</span>
          </Link>
          <nav className="flex items-center gap-1 overflow-x-auto whitespace-nowrap text-sm">
            {NAV.map(({ to, label, Icon }) => {
              const active = pathname === to;
              return <Link key={to} to={to} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium transition ${active ? "bg-fuchsia-500/15 text-fuchsia-300" : "text-white/55 hover:text-white hover:bg-white/5"}`}>
                <Icon className="h-4 w-4 shrink-0" /> <span className="hidden md:inline">{label}</span>
              </Link>;
            })}
          </nav>
          <Link to="/dashboard" className="text-xs text-white/50 hover:text-white shrink-0 hidden sm:block">← Dashboard</Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6"><Outlet /></main>
    </div>
  );
}