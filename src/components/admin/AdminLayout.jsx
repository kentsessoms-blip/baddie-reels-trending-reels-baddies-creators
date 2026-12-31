import { useEffect, useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  Loader2, LayoutDashboard, Users, ShieldCheck, Flag, Gift, ShoppingBag, Megaphone, Wrench,
  UserCheck, BadgeCheck, Compass, LifeBuoy, AlertTriangle, Nfc, Printer, PackageCheck,
  Smartphone, Crown, IdCard, Link2, Wallet, BarChart3, ScrollText, CreditCard, Mail, Activity, QrCode,
} from "lucide-react";

// One admin console. Every route below is wrapped by this layout, and the
// layout itself asks the server (adminConsoleStats) whether the caller is an
// admin — a 403 sends them away, so hiding a button is never the protection.
const GROUPS = [
  {
    label: "Overview",
    items: [{ to: "/admin", label: "Dashboard", Icon: LayoutDashboard }],
  },
  {
    label: "People",
    items: [
      { to: "/admin/users", label: "Users", Icon: Users },
      { to: "/admin/members", label: "Members", Icon: UserCheck },
      { to: "/admin/profiles", label: "Profiles", Icon: IdCard },
      { to: "/admin/verification", label: "Verification", Icon: ShieldCheck },
      { to: "/admin/badges", label: "Verification Badges", Icon: BadgeCheck },
    ],
  },
  {
    label: "Commerce",
    items: [
      { to: "/admin/orders", label: "All Orders", Icon: ShoppingBag },
      { to: "/admin/fulfillment", label: "Fulfillment Queue", Icon: PackageCheck },
      { to: "/admin/print-card", label: "Print Card", Icon: Printer },
      { to: "/admin/qr-sheet", label: "QR Sheet", Icon: QrCode },
      { to: "/admin/cards", label: "Cards", Icon: CreditCard },
      { to: "/admin/nfc", label: "NFC Registry", Icon: Nfc },
      { to: "/admin/digital-tap", label: "Digital Tap", Icon: Smartphone },
      { to: "/admin/memberships", label: "Memberships", Icon: Crown },
      { to: "/admin/wallet", label: "Wallet", Icon: Wallet },
      { to: "/admin/card-links", label: "Card Links", Icon: Link2 },
    ],
  },
  {
    label: "Growth",
    items: [
      { to: "/admin/discovery", label: "Discovery", Icon: Compass },
      { to: "/admin/card-activity", label: "Card Activity", Icon: Activity },
      { to: "/admin/leads", label: "Leads", Icon: Mail },
      { to: "/admin/analytics", label: "Analytics", Icon: BarChart3 },
      { to: "/admin/segments", label: "Segments", Icon: Megaphone },
    ],
  },
  {
    label: "Trust & safety",
    items: [
      { to: "/admin/moderation", label: "Moderation", Icon: AlertTriangle },
      { to: "/admin/support", label: "Support", Icon: LifeBuoy },
      { to: "/admin/flags", label: "Flags", Icon: Flag },
      { to: "/admin/audit", label: "Audit Log", Icon: ScrollText },
      { to: "/admin/consent-records", label: "Consent Records", Icon: ShieldCheck },
    ],
  },
  {
    label: "More",
    items: [
      { to: "/admin/trials", label: "Trials", Icon: Gift },
      { to: "/admin/tools", label: "More Tools", Icon: Wrench },
    ],
  },
];

const ALL_ITEMS = GROUPS.flatMap((g) => g.items);

export default function AdminLayout() {
  const [state, setState] = useState("checking");
  const { pathname } = useLocation();

  useEffect(() => {
    let active = true;
    base44.functions.invoke("adminConsoleStats", { action: "gate" })
      .then(() => { if (active) setState("admin"); })
      .catch((error) => { if (active) setState([401, 403].includes(error?.response?.status ?? error?.status) ? "denied" : "error"); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (state !== 'denied') return;
    const status = document.createElement('meta');
    status.name = 'prerender-status-code';
    status.content = '403';
    document.head.appendChild(status);
    return () => status.remove();
  }, [state]);

  if (state === "checking") return <div className="min-h-screen grid place-items-center bg-[#0c0f14]"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;
  if (state === "denied") return <main className="min-h-screen grid place-items-center p-6 text-center"><div role="alert"><h1 className="text-2xl font-bold">403 · Access forbidden</h1><p>Only authorized administrators can open this page.</p><Link to="/" className="underline">Back to Home</Link></div></main>;
  if (state === "error") return <main className="p-6" role="alert">We couldn't verify admin access. Reload to try again.</main>;

  return (
    <div className="min-h-screen bg-[#0c0f14] text-white">
      <header className="border-b border-white/5 sticky top-0 z-30 bg-[#0c0f14]/90 backdrop-blur lg:hidden">
        <div className="px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/admin" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black text-sm">B</div>
            <span className="font-bold">Admin</span>
          </Link>
          <Link to="/dashboard" className="text-xs text-white/50 hover:text-white">← Dashboard</Link>
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto whitespace-nowrap px-3 pb-2 text-sm">
          {ALL_ITEMS.map(({ to, label, Icon }) => {
            const active = pathname === to;
            return (
              <Link key={to} to={to} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium transition ${active ? "bg-fuchsia-500/15 text-fuchsia-300" : "text-white/55 hover:text-white hover:bg-white/5"}`}>
                <Icon className="h-4 w-4 shrink-0" /> <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="lg:flex">
        <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 border-r border-white/5 min-h-screen sticky top-0 max-h-screen overflow-y-auto">
          <div className="px-4 py-4 flex items-center gap-2 border-b border-white/5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black text-sm">B</div>
            <span className="font-bold">Admin</span>
          </div>
          <nav className="p-3 space-y-4 flex-1">
            {GROUPS.map((group) => (
              <div key={group.label}>
                <p className="px-2 mb-1 text-[10px] uppercase tracking-wider text-white/30">{group.label}</p>
                <div className="space-y-0.5">
                  {group.items.map(({ to, label, Icon }) => {
                    const active = pathname === to;
                    return (
                      <Link key={to} to={to} className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm font-medium transition ${active ? "bg-fuchsia-500/15 text-fuchsia-300" : "text-white/55 hover:text-white hover:bg-white/5"}`}>
                        <Icon className="h-4 w-4 shrink-0" /> {label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
          <Link to="/dashboard" className="px-4 py-3 text-xs text-white/40 hover:text-white border-t border-white/5">← Back to app</Link>
        </aside>

        <main className="flex-1 min-w-0 max-w-7xl mx-auto px-4 py-6"><Outlet /></main>
      </div>
    </div>
  );
}