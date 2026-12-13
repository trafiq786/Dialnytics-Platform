import { useEffect, useState } from "react";
import { PageHead, Stat, Table, Pill } from "../../components/ui";
import { supabase, isConfigured } from "../../lib/supabase";

export default function AdminDashboard() {
  const [kpi, setKpi] = useState({ customers: 0, agents: 0, callsToday: 0, revenue: 0 });
  const [calls, setCalls] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      if (!isConfigured) return;
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const [c, a, ct, pay, recent] = await Promise.all([
        supabase.from("customers").select("id", { count: "exact", head: true }),
        supabase.from("agents").select("id", { count: "exact", head: true }),
        supabase.from("calls").select("id", { count: "exact", head: true }).gte("started_at", today.toISOString()),
        supabase.from("payments").select("amount"),
        supabase.from("calls").select("*").order("started_at", { ascending: false }).limit(8),
      ]);
      setKpi({
        customers: c.count || 0,
        agents: a.count || 0,
        callsToday: ct.count || 0,
        revenue: (pay.data || []).reduce((s: number, p: any) => s + (Number(p.amount) || 0), 0),
      });
      setCalls(recent.data || []);
    })();
  }, []);

  return (
    <>
      <PageHead title="Dashboard" sub="Platform overview" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Stat label="Customers" value={kpi.customers} />
        <Stat label="Agents" value={kpi.agents} />
        <Stat label="Calls today" value={kpi.callsToday} />
        <Stat label="Revenue" value={`$${kpi.revenue.toFixed(2)}`} />
      </div>
      <div className="card p-4 mt-4">
        <div className="font-semibold text-sm mb-3">Recent calls</div>
        <Table head={["To", "Agent", "Direction", "Duration", "Status"]}>
          {calls.map((c) => (
            <tr key={c.id}>
              <td className="td">{c.to_e164 || "—"}</td>
              <td className="td text-muted">{c.agent_id?.slice(0, 8) || "—"}</td>
              <td className="td text-muted">{c.direction}</td>
              <td className="td">{c.duration_sec ? `${c.duration_sec}s` : "—"}</td>
              <td className="td"><Pill tone={c.status === "completed" ? "g" : "y"}>{c.status}</Pill></td>
            </tr>
          ))}
          {calls.length === 0 && <tr><td className="td text-muted2" colSpan={5}>No calls yet.</td></tr>}
        </Table>
      </div>
    </>
  );
}
