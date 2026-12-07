import { useState } from "react";
import { Check, Plus, ShieldCheck, X } from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";
import { visualForItem } from "../../data/produceVisuals";

export function BuyerRequests({ onOpenNewRequest, onNavigate }) {
  const { requests, confirmQuote, cancelRequest } = useAniVest();
  const [busy, setBusy] = useState("");

  const handleConfirm = async (requestId, quoteId) => {
    setBusy(quoteId);
    try {
      await confirmQuote(requestId, quoteId);
      onNavigate("orders");
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Steps 1 &amp; 2 - Request &amp; Compare</p>
          <h1>Weekly Requests &amp; Co-op Quotes</h1>
          <p className="page-subtitle">
            Post weekly produce volume, compare transparent farmgate quotes from accredited cooperatives, and confirm in one click.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={onOpenNewRequest}>
          <Plus size={16} />
          New Weekly Request
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="card">
          <div className="row-title">All weekly requests have been confirmed</div>
          <p className="row-meta" style={{ marginTop: "0.35rem", marginBottom: "0.9rem" }}>
            Check your Orders &amp; Receipts tab to follow active deliveries, or post next week&apos;s produce needs.
          </p>
          <button type="button" className="btn-primary" onClick={onOpenNewRequest}>
            <Plus size={16} />
            Create New Request
          </button>
        </div>
      ) : (
        <div className="stack-list">
          {requests.map((req) => {
            const totalKg = req.items.reduce((sum, i) => sum + Number(i.qtyKg || 0), 0);
            return (
              <article key={req.id} className="card">
                <div className="card-head" style={{ flexWrap: "wrap" }}>
                  <div>
                    <div className="row-title" style={{ fontSize: "1.08rem" }}>
                      {req.id} - {req.title}
                    </div>
                    <div className="row-meta">
                      Delivery: {req.deliveryWindow} - {req.grade} - {totalKg} kg total
                      {req.notes ? ` - "${req.notes}"` : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                    <span className="badge badge-green">{req.status}</span>
                    <button type="button" className="btn-secondary" disabled={busy === `cancel-${req.id}`} onClick={async () => { setBusy(`cancel-${req.id}`); try { await cancelRequest(req.id); } finally { setBusy(""); } }}>
                      <X size={14} /> {busy === `cancel-${req.id}` ? "Cancelling..." : "Cancel Request"}
                    </button>
                  </div>
                </div>

                <div className="catalog-chips" style={{ marginBottom: "1rem" }}>
                  {req.items.map((item) => {
                    const visual = visualForItem(item);
                    return (
                      <span key={item.produceId} className="catalog-chip">
                        <span className={`thumb tone-${visual.tone}`} aria-hidden="true">{visual.emoji}</span>
                        <strong>{item.name}</strong> - {item.qtyKg} kg
                      </span>
                    );
                  })}
                </div>

                <div className="stack-list">
                  {req.quotes.map((quote, idx) => {
                    const savings = Math.max(0, Number(quote.wholesaleBenchmarkPhp || 0) - Number(quote.totalPhp || 0));
                    return (
                      <div
                        key={quote.id}
                        className="list-row"
                        style={idx === 0 ? { borderColor: "var(--leaf-strong)", background: "#f9fcf5" } : undefined}
                      >
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                            <span className="row-title">{quote.coopName}</span>
                            {idx === 0 && <span className="badge badge-lime">Best Match</span>}
                            <span className="badge badge-green">
                              <ShieldCheck size={12} />
                              {quote.accreditationNo}
                            </span>
                          </div>
                          <div className="row-meta">
                            {quote.fulfillmentPct}% volume match - Slot: {quote.deliverySlot} - {quote.note}
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                          <div style={{ textAlign: "right" }}>
                            <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.28rem" }}>
                              ₱{Number(quote.totalPhp).toLocaleString()}
                            </strong>
                            <div className="kpi-hint">Saves ₱{savings.toLocaleString()} vs wholesale</div>
                          </div>
                          <button type="button" className="btn-primary" disabled={busy === quote.id} onClick={() => handleConfirm(req.id, quote.id)}>
                            <Check size={15} />
                            {busy === quote.id ? "Confirming..." : "Confirm Order"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
