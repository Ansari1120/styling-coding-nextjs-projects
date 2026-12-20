import React, { useEffect, useState } from "react";
import { useClient } from "sanity";

const CUR = (n: number) => `$${(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const COUNTED = `status in ["paid","processing","shipped","delivered"]`;

const card: React.CSSProperties = { border: "1px solid #ddd", borderRadius: 8, padding: 16, background: "#fff" };
const h: React.CSSProperties = { margin: "0 0 10px", fontSize: 14, fontWeight: 600 };

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div style={card}>
      <div style={{ fontSize: 12, color: "#666" }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function Bars({ data, fmt }: { data: { label: string; value: number }[]; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      {data.length === 0 && <div style={{ color: "#888" }}>No data yet</div>}
      {data.map((d) => (
        <div key={d.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, fontSize: 13 }}>
          <div style={{ width: 130, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.label}</div>
          <div style={{ flex: 1, background: "#eee", height: 10, borderRadius: 5 }}>
            <div style={{ width: `${(d.value / max) * 100}%`, background: "#2276fc", height: 10, borderRadius: 5 }} />
          </div>
          <div style={{ width: 80, textAlign: "right" }}>{fmt ? fmt(d.value) : d.value}</div>
        </div>
      ))}
    </div>
  );
}

export default function SalesDashboard() {
  const client = useClient({ apiVersion: "2023-07-01" });
  const [state, setState] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    client
      .fetch(
        `{
        "agg": *[_type=="order" && ${COUNTED}]{total, createdAt, items[]{name, quantity, lineTotal, "cat": productRef->category->name}},
        "statuses": *[_type=="order"].status,
        "low": *[_type=="product" && defined(stock) && stock <= coalesce(lowStockThreshold,5)] | order(stock asc)[0...20]{name, stock},
        "recent": *[_type=="order"] | order(coalesce(createdAt,_createdAt) desc)[0...10]{_id, orderNumber, "name": customer.name, total, status, createdAt}
      }`,
        { since }
      )
      .then(setState)
      .catch((e: any) => setErr(e.message));
  }, [client]);

  if (err) return <div style={{ padding: 24 }}>Failed to load: {err}</div>;
  if (!state) return <div style={{ padding: 24 }}>Loading sales…</div>;

  const orders: any[] = state.agg || [];
  const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const aov = orders.length ? revenue / orders.length : 0;

  const days: { label: string; value: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    days.push({ label: d, value: 0 });
  }
  orders.forEach((o) => {
    const d = (o.createdAt || "").slice(0, 10);
    const slot = days.find((x) => x.label === d);
    if (slot) slot.value += o.total || 0;
  });
  const maxDay = Math.max(1, ...days.map((d) => d.value));

  const statusCount: Record<string, number> = {};
  (state.statuses || []).forEach((s: string) => (statusCount[s || "unknown"] = (statusCount[s || "unknown"] || 0) + 1));

  const prod: Record<string, number> = {};
  const cat: Record<string, number> = {};
  orders.forEach((o) =>
    (o.items || []).forEach((it: any) => {
      prod[it.name] = (prod[it.name] || 0) + (it.quantity || 0);
      const c = it.cat || "Uncategorised";
      cat[c] = (cat[c] || 0) + (it.lineTotal || 0);
    })
  );
  const toArr = (m: Record<string, number>) => Object.entries(m).map(([label, value]) => ({ label, value }));

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: "0 auto", display: "grid", gap: 16 }}>
      <h2 style={{ margin: 0 }}>Sales overview</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
        <Kpi label="Total revenue" value={CUR(revenue)} />
        <Kpi label="Orders" value={String(orders.length)} />
        <Kpi label="Average order value" value={CUR(aov)} />
      </div>

      <div style={card}>
        <h3 style={h}>Revenue — last 30 days</h3>
        <svg viewBox="0 0 300 80" width="100%" height="140" role="img" aria-label="Revenue per day, last 30 days">
          {days.map((d, i) => {
            const bh = (d.value / maxDay) * 70;
            return (
              <rect key={d.label} x={i * 10 + 1} y={75 - bh} width={8} height={Math.max(bh, 0.5)} fill="#2276fc">
                <title>{`${d.label}: ${CUR(d.value)}`}</title>
              </rect>
            );
          })}
        </svg>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 16 }}>
        <div style={card}>
          <h3 style={h}>Orders by status</h3>
          <Bars data={toArr(statusCount)} />
        </div>
        <div style={card}>
          <h3 style={h}>Top 5 products (units)</h3>
          <Bars data={toArr(prod).sort((a, b) => b.value - a.value).slice(0, 5)} />
        </div>
        <div style={card}>
          <h3 style={h}>Revenue by category</h3>
          <Bars data={toArr(cat).sort((a, b) => b.value - a.value)} fmt={CUR} />
        </div>
        <div style={card}>
          <h3 style={h}>Low stock</h3>
          {(state.low || []).length === 0 && <div style={{ color: "#888" }}>Nothing low 🎉</div>}
          {(state.low || []).map((p: any) => (
            <div key={p.name} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
              <span>{p.name}</span>
              <strong style={{ color: p.stock <= 0 ? "#c00" : "#b60" }}>{p.stock}</strong>
            </div>
          ))}
        </div>
      </div>

      <div style={card}>
        <h3 style={h}>Newest orders</h3>
        {(state.recent || []).length === 0 && <div style={{ color: "#888" }}>No orders yet</div>}
        {(state.recent || []).map((o: any) => (
          <div key={o._id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0", borderBottom: "1px solid #eee" }}>
            <span>{o.orderNumber} — {o.name || "Guest"}</span>
            <span>{o.status} · {CUR(o.total)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
