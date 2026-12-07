import { ArrowRight, ClipboardList, Sprout, TrendingUp } from "lucide-react";
import { PRODUCE_CATALOG } from "../../data/seedData";
import { produceVisual } from "../../data/produceVisuals";
import { useAniVest } from "../../context/AniVestContext";

export function SellerDemand({ onNavigate }) {
  const { requests, cooperatives } = useAniVest();
  const coop = cooperatives[0];
  const catalog = coop?.catalog || [];
  const priceFor = (id) => catalog.find((c) => c.produceId === id)?.pricePerKg;
  const nameFor = (id) => PRODUCE_CATALOG.find((p) => p.id === id)?.name || id;

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Seller - Market Signals</p>
          <h1>Buyer Demand Board</h1>
          <p className="page-subtitle">
            Institutional requests that include produce you supply. Your farmgate quote is generated automatically from your live catalog.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onNavigate("catalog")}>
          <Sprout size={15} /> Update stock
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="card">
          <div className="row-title">No matching buyer demand right now</div>
          <p className="row-meta" style={{ marginTop: "0.35rem" }}>
            Keep your catalog current so new institutional requests with your produce lines appear here instantly.
          </p>
        </div>
      ) : (
        <div className="stack-list">
          {requests.map((req) => {
            const ownQuote = (req.quotes || [])[0];
            const matched = (req.items || []).filter((i) => priceFor(i.produceId) !== undefined);
            const estimated = matched.reduce(
              (sum, i) => sum + (priceFor(i.produceId) || 0) * Number(i.qtyKg || 0),
              0
            );
            const totalKg = (req.items || []).reduce((s, i) => s + Number(i.qtyKg || 0), 0);

            return (
              <article key={req.id} className="card">
                <div className="card-head" style={{ flexWrap: "wrap" }}>
                  <div>
                    <div className="row-title" style={{ fontSize: "1.06rem" }}>{req.id} - {req.title}</div>
                    <div className="row-meta">
                      {req.deliveryWindow} - {req.grade} - {totalKg} kg total basket
                    </div>
                  </div>
                  <span className={`badge ${ownQuote ? "badge-green" : "badge-amber"}`}>
                    <ClipboardList size={12} />
                    {ownQuote ? "Your quote is live" : "Not in this basket"}
                  </span>
                </div>

                <div className="catalog-chips" style={{ marginBottom: "0.9rem" }}>
                  {(req.items || []).map((item) => {
                    const mine = priceFor(item.produceId) !== undefined;
                    const visual = produceVisual(item.produceId);
                    return (
                      <span key={item.produceId} className={`catalog-chip ${mine ? "catalog-chip-seller" : ""}`}>
                        <span className={`thumb tone-${visual.tone}`} aria-hidden="true">{visual.emoji}</span>
                        <strong>{item.name || nameFor(item.produceId)}</strong> - {item.qtyKg} kg
                        {mine ? ` - your rate ${"\u20B1"}${priceFor(item.produceId)}/kg` : ""}
                      </span>
                    );
                  })}
                </div>

                <div className="list-row" style={{ background: "var(--sage)", borderColor: "var(--line-strong)" }}>
                  <div>
                    <div className="row-title">
                      {ownQuote
                        ? `Your generated quote: ${"\u20B1"}${Number(ownQuote.totalPhp).toLocaleString()}`
                        : `Potential share: ${"\u20B1"}${estimated.toLocaleString()}`}
                    </div>
                    <div className="row-meta">
                      {ownQuote
                        ? `${ownQuote.fulfillmentPct}% volume match - Delivery slot ${ownQuote.deliverySlot}`
                        : `${matched.length} matching line${matched.length === 1 ? "" : "s"} at your current farmgate rates`}
                    </div>
                  </div>
                  {!ownQuote && (
                    <button type="button" className="btn-primary" onClick={() => onNavigate("catalog")}>
                      <TrendingUp size={15} /> List matching produce
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
