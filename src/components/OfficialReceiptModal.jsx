import { Printer, ShieldCheck, X } from "lucide-react";

export function OfficialReceiptModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="receipt-modal-title">
      <div className="modal-panel">
        <div className="modal-head">
          <div>
            <p className="page-eyebrow">Sagip Saka Direct Procurement Record</p>
            <h2 id="receipt-modal-title">Official Receipt · {order.receiptNo}</h2>
          </div>
          <button type="button" className="btn-secondary no-print" onClick={onClose} aria-label="Close receipt">
            <X size={16} />
            Close
          </button>
        </div>

        <div className="card" style={{ marginBottom: "1rem", background: "#ffffff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
            <div>
              <div className="row-title">{order.coopName}</div>
              <div className="row-meta">DA Accreditation: {order.accreditationNo}</div>
            </div>
            <span className={`badge ${order.receiptStatus === "Audit Ready" ? "badge-green" : "badge-amber"}`}>
              <ShieldCheck size={14} />
              {order.receiptStatus}
            </span>
          </div>

          <div className="form-row-2" style={{ marginBottom: "1rem", fontSize: "0.84rem" }}>
            <div>
              <span className="row-meta">Institutional Buyer</span>
              <div style={{ fontWeight: 700 }}>{order.buyerName}</div>
            </div>
            <div>
              <span className="row-meta">Order Reference &amp; Delivery</span>
              <div style={{ fontWeight: 700 }}>
                {order.id} · {order.deliveredAt}
              </div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produce Item</th>
                  <th>Volume</th>
                  <th>Rate / kg</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{item.qtyKg} kg</td>
                    <td>₱{item.unitPrice.toLocaleString()}</td>
                    <td>₱{(item.qtyKg * item.unitPrice).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "1rem",
              paddingTop: "0.85rem",
              borderTop: "1px solid var(--line)",
            }}
          >
            <div>
              <div className="row-meta">Total Weight: {order.totalKg} kg</div>
              <div className="kpi-hint">Estimated savings vs wholesale: ₱{order.savingsPhp.toLocaleString()}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="row-meta">Total Paid</div>
              <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.55rem", color: "var(--forest-950)" }}>
                ₱{order.totalPhp.toLocaleString()}
              </strong>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.65rem" }} className="no-print">
          <button type="button" className="btn-primary" onClick={() => window.print()}>
            <Printer size={15} />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
