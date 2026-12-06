import { useState } from "react";
import { CheckCircle2, FileText, Truck } from "lucide-react";
import { ORDER_STAGES } from "../../data/seedData";
import { useAniVest } from "../../context/AniVestContext";
import { OfficialReceiptModal } from "../../components/OfficialReceiptModal";

export function BuyerOrders() {
  const { orders, advanceOrderStage } = useAniVest();
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState(null);
  const [busy, setBusy] = useState("");

  const confirmDelivery = async (id) => {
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
          <p className="page-eyebrow">Step 3 · Fulfillment &amp; Audit Records</p>
          <h1>Orders &amp; Official Receipts</h1>
          <p className="page-subtitle">
            Follow each bulk delivery from harvest packing to your receiving bay and download Sagip Saka official receipts.
          </p>
        </div>
      </div>

      <div className="stack-list">
        {orders.map((order) => {
          const currentIdx = ORDER_STAGES.indexOf(order.stage);
          return (
            <article key={order.id} className="card">
              <div className="card-head" style={{ flexWrap: "wrap" }}>
                <div>
                  <div className="row-title" style={{ fontSize: "1.06rem" }}>
                    {order.id} · {order.coopName}
                  </div>
                  <div className="row-meta">
                    Ordered {order.orderedDate} · {order.totalKg} kg ·{" "}
                    <strong style={{ color: "var(--forest-950)" }}>₱{Number(order.totalPhp).toLocaleString()}</strong> (saved ₱
                    {Number(order.savingsPhp).toLocaleString()} vs wholesale)
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <span className={`badge ${order.stage === "Delivered" ? "badge-green" : "badge-amber"}`}>
                    {order.stage === "Delivered" ? <CheckCircle2 size={13} /> : <Truck size={13} />}
                    {order.stage}
                  </span>
                  <span className="badge badge-lime">{order.receiptNo}</span>
                </div>
              </div>

              <div className="catalog-chips">
                {(order.items || []).map((item) => (
                  <span key={item.name} className="catalog-chip">
                    {item.name} · {item.qtyKg} kg @ ₱{item.unitPrice}/kg
                  </span>
                ))}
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
                  Status: {order.deliveredAt} · Receipt: {order.receiptStatus}
                </span>
                <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                  {order.stage === "In Transit" && (
                    <button type="button" className="btn-primary" disabled={busy === order.id} onClick={() => confirmDelivery(order.id)}>
                      <CheckCircle2 size={15} />
                      {busy === order.id ? "Confirming..." : "Confirm Delivery Received"}
                    </button>
                  )}
                  <button type="button" className="btn-secondary" onClick={() => setSelectedReceiptOrder(order)}>
                    <FileText size={15} />
                    View Official Receipt
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        {orders.length === 0 && (
          <div className="card"><p className="row-meta">No orders yet. Confirm a cooperative quote to create your first tracked order.</p></div>
        )}
      </div>

      <OfficialReceiptModal order={selectedReceiptOrder} onClose={() => setSelectedReceiptOrder(null)} />
    </div>
  );
}
