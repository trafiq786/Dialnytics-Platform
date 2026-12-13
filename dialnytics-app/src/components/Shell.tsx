import { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import DialerDock from "./DialerDock";
import AIAssist from "./AIAssist";
import IncomingCall from "./IncomingCall";
import { useAuth } from "../lib/auth";
import type { Role } from "../lib/types";

type Item = { to: string; label: string };

const NAV: Record<string, Item[]> = {
  admin: [
    { to: "/admin", label: "Dashboard" },
    { to: "/admin/customers", label: "Customers" },
    { to: "/admin/signups", label: "New Signups" },
    { to: "/admin/resellers", label: "Resellers" },
    { to: "/admin/carriers", label: "Carriers" },
    { to: "/admin/numbers", label: "Numbers" },
    { to: "/admin/calls", label: "Calls" },
    { to: "/admin/billing", label: "Billing" },
  ],
  reseller: [
    { to: "/reseller", label: "Overview" },
    { to: "/reseller/customers", label: "Customers" },
  ],
  customer: [
    { to: "/customer", label: "Overview" },
    { to: "/customer/agents", label: "Agents" },
    { to: "/customer/numbers", label: "Numbers" },
    { to: "/customer/recordings", label: "Recordings" },
    { to: "/customer/billing", label: "Billing" },
  ],
  agent: [
    { to: "/agent", label: "Dashboard" },
    { to: "/agent/calls", label: "My Calls" },
    { to: "/agent/messages", label: "Messages" },
    { to: "/agent/attendance", label: "Attendance" },
  ],
};

export function navGroup(role: Role | null): keyof typeof NAV {
  if (role === "super_admin" || role === "sub_admin") return "admin";
  if (role === "reseller") return "reseller";
  if (role === "agent") return "agent";
  return "customer";
}

export default function Shell({ children }: { children: ReactNode }) {
  const { profile, role, signOut } = useAuth();
  const nav = useNavigate();
  const group = navGroup(role);
  const items = NAV[group];
  const initials = (profile?.full_name || profile?.email || "U").slice(0, 2).toUpperCase();
  const showDialer = role === "agent"; // only agents place calls

  return (
    <div className={`grid grid-cols-1 min-h-screen ${showDialer ? "lg:grid-cols-[230px_1fr_340px]" : "lg:grid-cols-[230px_1fr]"}`}>
      {/* sidebar */}
      <aside className="bg-gradient-to-b from-panel2/50 to-bg border-r border-line p-4 lg:h-screen lg:sticky top-0 flex lg:flex-col gap-1 overflow-x-auto">
        <div className="px-2 pb-3.5"><Logo /></div>
        <div className="text-[10.5px] tracking-widest uppercase text-muted2 px-2.5 pt-2 pb-1.5 hidden lg:block">Workspace</div>
        <nav className="flex lg:flex-col gap-1.5">
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.to.split("/").length <= 2}
              className={({ isActive }) =>
                `whitespace-nowrap px-3 py-2 rounded-lg text-[13.5px] ${isActive ? "bg-panel text-ink shadow-[0_8px_26px_-14px_rgba(0,0,0,.55)]" : "text-muted hover:bg-panel hover:text-ink"}`}>
              {it.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto hidden lg:flex items-center gap-2.5 pt-3 border-t border-line text-muted">
          <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#1a2740] to-[#141e33] border border-line2 grid place-items-center text-xs font-bold text-ink">{initials}</div>
          <div className="min-w-0">
            <div className="text-ink text-[12.5px] truncate">{profile?.full_name || profile?.email}</div>
            <button className="text-[11px] text-muted hover:text-accent" onClick={() => { signOut(); nav("/login"); }}>Sign out</button>
          </div>
        </div>
      </aside>

      {/* main */}
      <main className="p-6 min-w-0">
        {children}
        {showDialer && <AIAssist />}
      </main>

      {/* dialer dock — agents only */}
      {showDialer && <DialerDock />}
      {showDialer && <IncomingCall />}
    </div>
  );
}
