import { useState } from "react";
import { ArrowRight, CheckCircle2, FileText, Flag, Truck } from "lucide-react";
import { ORDER_STAGES } from "../../data/seedData";
import { visualForItem } from "../../data/produceVisuals";
import { useAniVest } from "../../context/AniVestContext";
import { OfficialReceiptModal } from "../../components/OfficialReceiptModal";
import { ReportModal } from "../../components/ReportModal";

export function SellerOrders() {
  const { orders, advanceOrderStage } = useAniVest();
  const [stageFilter, setStageFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [busy, setBusy] = useState("");
  const [reportTarget, setReportTarget] = useState(null);

  const filtered = orders.filter((o) => (stageFilter === "All" ? true : o.stage === stageFilter));

  const advance = async (id) => {
    setBusy(id);
    try {
      await advanceOrderStage(id);
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Seller - Harvest &amp; Dispatch</p>
          <h1>Dispatch &amp; Orders</h1>
          <p className="page-subtitle">
            Move your confirmed orders from harvest to transit. The buyer confirms final delivery receipt, then the audit-ready OR is issued.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        {["All", ...ORDER_STAGES].map((stage) => (
          <button
            key={stage}
            type="button"
            className={stageFilter === stage ? "btn-primary" : "btn-secondary"}
            onClick={() => setStageFilter(stage)}
          >
            {stage}
          </button>
        ))}
      </div>

      <div className="stack-list">
        {filtered.map((order) => {
          const currentIdx = ORDER_STAGES.indexOf(order.stage);
          const upcoming = ORDER_STAGES[currentIdx + 1];
          const canAdvance = upcoming && upcoming !== "Delivered";
          const isFinal = order.stage === "Delivered";

          return (
            <article key={order.id} className="card">
              <div className="card-head" style={{ flexWrap: "wrap" }}>
                <div className="order-buyer">
                  <span className="order-avatar" aria-hidden="true">
                    {(order.buyerName || "?").slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <div className="row-title" style={{ fontSize: "1.04rem" }}>
                      {order.id} - {order.buyerName}
                    </div>
                    <div className="row-meta">
                      {order.totalKg} kg - {"\u20B1"}{Number(order.totalPhp).toLocaleString()} - Window: {order.deliveryWindow}
                    </div>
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

              <div className="catalog-chips">
                {(order.items || []).map((item) => {
                  const visual = visualForItem(item);
                  return (
                    <span key={item.name} className="catalog-chip catalog-chip-seller">
                      <span className={`thumb tone-${visual.tone}`} aria-hidden="true">{visual.emoji}</span>
                      {item.name} - {item.qtyKg} kg @ {"\u20B1"}{item.unitPrice}/kg
                    </span>
                  );
                })}
              </div>

              <div className="stage-track" aria-label="Delivery progress">
                {ORDER_STAGES.map((stage, idx) => {
                  const stateClass = idx < currentIdx ? "is-done" : idx === currentIdx ? "is-current" : "";
                  return (
                    <div key={stage} className={`stage-step ${stateClass}`}>
                      {stage}
                    </div>
                  );
                })}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginTop: "1rem", paddingTop: "0.85rem", borderTop: "1px solid var(--line)" }}>
                <span className="row-meta">
                  {order.stage === "In Transit"
                    ? "Awaiting buyer confirmation of delivery receipt."
                    : `Status: ${order.deliveredAt} - Receipt: ${order.receiptStatus}`}
                </span>
                <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                  {canAdvance && (
                    <button type="button" className="btn-primary" disabled={busy === order.id} onClick={() => advance(order.id)}>
                      {busy === order.id ? "Updating..." : `Mark ${upcoming}`}
                      <ArrowRight size={14} />
                    </button>
                  )}
                  <button type="button" className="btn-secondary" onClick={() => setSelectedOrder(order)}>
                    <FileText size={15} /> View Official Receipt
                  </button>
                  <button
                    type="button"
                    className="btn-report"
                    onClick={() => setReportTarget({ type: "order", id: order.id, name: `${order.id} - ${order.buyerName}` })}
                  >
                    <Flag size={14} /> Report buyer
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        {filtered.length === 0 && (
          <div className="card"><p className="row-meta">No orders in this view yet.</p></div>
        )}
      </div>

      <OfficialReceiptModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      <ReportModal target={reportTarget} onClose={() => setReportTarget(null)} />
    </div>
  );
}
