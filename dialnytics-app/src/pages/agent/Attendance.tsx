import { useEffect, useState } from "react";
import { PageHead, Stat, Table, useToast } from "../../components/ui";
import { supabase, isConfigured } from "../../lib/supabase";
import { useAuth } from "../../lib/auth";

export default function Attendance() {
  const { profile } = useAuth();
  const { toast, node } = useToast();
  const [open, setOpen] = useState<any | null>(null);
  const [rows, setRows] = useState<any[]>([]);

  async function load() {
    if (!isConfigured || !profile) return;
    const { data } = await supabase.from("attendance").select("*").eq("profile_id", profile.id).order("clock_in", { ascending: false }).limit(20);
    setRows(data || []);
    setOpen((data || []).find((r: any) => !r.clock_out) || null);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [profile]);

  async function clockIn() {
    const { error } = await supabase.from("attendance").insert({ profile_id: profile!.id, clock_in: new Date().toISOString(), status: "clocked_in" });
    if (error) toast(error.message, false); else { toast("Clocked in"); load(); }
  }
  async function clockOut() {
    if (!open) return;
    const { error } = await supabase.from("attendance").update({ clock_out: new Date().toISOString(), status: "clocked_out" }).eq("id", open.id);
    if (error) toast(error.message, false); else { toast("Clocked out"); load(); }
  }

  return (
    <>
      <PageHead title="Time Clock" sub="Clock in / out" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <Stat label="Status" value={<span className={open ? "text-good" : "text-muted"}>{open ? "● Clocked in" : "Clocked out"}</span>} />
        <Stat label="Sessions" value={rows.length} />
      </div>
      <div className="mt-4">
        {open
          ? <button className="btn btn-danger" onClick={clockOut}>Clock out</button>
          : <button className="btn btn-primary" onClick={clockIn}>Clock in</button>}
      </div>
      <div className="card p-4 mt-4">
        <Table head={["In", "Out", "Status"]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="td text-muted">{r.clock_in ? new Date(r.clock_in).toLocaleString() : "—"}</td>
              <td className="td text-muted">{r.clock_out ? new Date(r.clock_out).toLocaleString() : "—"}</td>
              <td className="td">{r.status}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={3}>No sessions yet.</td></tr>}
        </Table>
      </div>
      {node}
    </>
  );
}
