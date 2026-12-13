import { useCallback, useEffect, useState } from "react";
import { supabase, isConfigured } from "./supabase";

/** Fetch rows from a table with optional ordering; returns rows + reload + loading. */
export function useRows<T = any>(
  table: string,
  opts: { order?: string; ascending?: boolean; limit?: number; filter?: (q: any) => any } = {}
) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!isConfigured) { setRows([]); setLoading(false); return; }
    setLoading(true);
    let q: any = supabase.from(table).select("*");
    if (opts.filter) q = opts.filter(q);
    if (opts.order) q = q.order(opts.order, { ascending: opts.ascending ?? false });
    if (opts.limit) q = q.limit(opts.limit);
    const { data } = await q;
    setRows((data as T[]) || []);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table]);

  useEffect(() => { reload(); }, [reload]);
  return { rows, loading, reload, setRows };
}
