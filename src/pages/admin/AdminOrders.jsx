import { useState } from "react";
import { ArrowRight, CheckCircle2, FileText, Truck } from "lucide-react";
import { ORDER_STAGES } from "../../data/seedData";
import { useAniVest } from "../../context/AniVestContext";
import { OfficialReceiptModal } from "../../components/OfficialReceiptModal";

export function AdminOrders() {
  const { orders, advanceOrderStage } = useAniVest();
  const [stageFilter, setStageFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [busy, setBusy] = useState("");

  const filtered = orders.filter((o) => (stageFilter === "All" ? true : o.stage === stageFilter));

  const advance = async (id) => {
    setBusy(id);
    try { await advanceOrderStage(id); } finally { setBusy(""); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Admin Side · Dispatch &amp; Compliance</p>
          <h1>Order &amp; Delivery Operations</h1>
          <p className="page-subtitle">
            Advance active deliveries across all institutional buyers and automatically issue audit-ready official receipts upon completion.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        {["All", ...ORDER_STAGES].map((stage) => (
          <button key={stage} type="button" className={stageFilter === stage ? "btn-primary" : "btn-secondary"} onClick={() => setStageFilter(stage)}>
            {stage}
          </button>
        ))}
      </div>

      <div className="stack-list">
        {filtered.map((order) => {
          const isFinal = order.stage === "Delivered";
          return (
            <article key={order.id} className="card">
              <div className="card-head" style={{ flexWrap: "wrap" }}>
                <div>
                  <div className="row-title" style={{ fontSize: "1.04rem" }}>
                    {order.id} · {order.buyerName}
                  </div>
                  <div className="row-meta">
                    Supplier: <strong>{order.coopName}</strong> ({order.accreditationNo}) · {order.totalKg} kg · <strong>₱{Number(order.totalPhp).toLocaleString()}</strong>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                  <span className={`badge ${isFinal ? "badge-green" : "badge-amber"}`}>
                    {isFinal ? <CheckCircle2 size={13} /> : <Truck size={13} />}
                    {order.stage}
                  </span>
                  <span className="badge badge-lime">{order.receiptNo}</span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                <span className="row-meta">
                  Window: {order.deliveryWindow} · Status: {order.deliveredAt} · Compliance: {order.receiptStatus}
                </span>

                <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                  {!isFinal && (
                    <button type="button" className="btn-primary" disabled={busy === order.id} onClick={() => advance(order.id)}>
                      {busy === order.id ? "Updating..." : `Advance to ${ORDER_STAGES[ORDER_STAGES.indexOf(order.stage) + 1]}`}
                      <ArrowRight size={14} />
                    </button>
                  )}
                  <button type="button" className="btn-secondary" onClick={() => setSelectedOrder(order)}>
                    <FileText size={14} />
                    Official Receipt
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        {filtered.length === 0 && <div className="card"><p className="row-meta">No orders in this view.</p></div>}
      </div>

      <OfficialReceiptModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
