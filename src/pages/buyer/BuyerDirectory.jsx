import { useMemo, useState } from "react";
import { ArrowRight, Flag, MapPin, Plus, Search, ShieldCheck, Truck } from "lucide-react";
import { PRODUCE_CATALOG } from "../../data/seedData";
import { produceVisual } from "../../data/produceVisuals";
import { ReportModal } from "../../components/ReportModal";
import { useAniVest } from "../../context/AniVestContext";

export function BuyerDirectory({ onOpenNewRequestWithProduce }) {
  const { cooperatives } = useAniVest();
  const [query, setQuery] = useState("");
  const [produceFilter, setProduceFilter] = useState("all");
  const [reportTarget, setReportTarget] = useState(null);

  const filteredCoops = useMemo(() => {
    return cooperatives.filter((coop) => {
      const matchesQuery =
        !query.trim() ||
        coop.name.toLowerCase().includes(query.toLowerCase()) ||
        coop.barangay.toLowerCase().includes(query.toLowerCase()) ||
        (coop.specialties || []).some((s) => s.toLowerCase().includes(query.toLowerCase()));
      const matchesProduce =
        produceFilter === "all" || (coop.catalog || []).some((c) => c.produceId === produceFilter);
      return matchesQuery && matchesProduce;
    });
  }, [cooperatives, query, produceFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Accredited supplier network</p>
          <h1>Co-op storefronts</h1>
          <p className="page-subtitle">
            Verified Zamboanga City cooperatives approved by AniVest Admin for direct Sagip Saka institutional sourcing.
          </p>
        </div>
      </div>

      <div className="filter-bar shop-toolbar">
        <div className="shop-search filter-search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search co-op name, barangay, or produce"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search cooperatives"
          />
        </div>

        <div className="category-chips">
          <button
            type="button"
            className={`category-chip ${produceFilter === "all" ? "is-active" : ""}`}
            onClick={() => setProduceFilter("all")}
          >
            All produce
          </button>
          {PRODUCE_CATALOG.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`category-chip ${produceFilter === p.id ? "is-active" : ""}`}
              onClick={() => setProduceFilter(p.id)}
            >
              {produceVisual(p.id).emoji} {p.name}
            </button>
          ))}
        </div>
      </div>

      {filteredCoops.length === 0 ? (
        <div className="card empty-shop">
          <Search size={26} />
          <div className="row-title">No matching accredited cooperatives</div>
          <p className="row-meta">Try clearing the filter or check back once pending co-ops are verified by an admin.</p>
        </div>
      ) : (
        <div className="store-grid store-grid-wide">
          {filteredCoops.map((coop) => (
            <section key={coop.id} className="store-card">
              <div className="store-top">
                <span className="store-avatar">{coop.name.slice(0, 2).toUpperCase()}</span>
                <div>
                  <strong>{coop.name}</strong>
                  <span className="row-meta">
                    <MapPin size={12} /> {coop.barangay} - {coop.memberCount} member farmers
                  </span>
                </div>
              </div>

              <div className="store-meta-row">
                <span className="badge badge-green">
                  <ShieldCheck size={12} />
                  {coop.accreditationNo}
                </span>
                <span className="badge badge-amber">
                  <Truck size={12} />
                  {(coop.deliveryDays || []).join(", ")}
                </span>
                <span className="row-meta">{coop.reliabilityScore}% on-time</span>
              </div>

              <div className="store-catalog">
                {(coop.catalog || []).map((entry) => {
                  const prod = PRODUCE_CATALOG.find((p) => p.id === entry.produceId);
                  const visual = produceVisual(entry.produceId);
                  return (
                    <div key={entry.produceId} className="store-item">
                      <span className={`store-emoji tone-${visual.tone}`} aria-hidden="true">{visual.emoji}</span>
                      <div className="store-item-body">
                        <strong>{prod ? prod.name : entry.produceId}</strong>
                        <span>₱{entry.pricePerKg}/kg - {entry.availableKg} kg available</span>
                      </div>
                      <button
                        type="button"
                        className="store-add"
                        onClick={() => onOpenNewRequestWithProduce(entry.produceId)}
                        aria-label={`Order ${prod ? prod.name : entry.produceId} from ${coop.name}`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  );
                })}
                {(coop.catalog || []).length === 0 && <p className="row-meta">No products listed yet.</p>}
              </div>

              <div className="store-foot">
                <span className="row-meta">Delivery window: {coop.deliveryWindow}</span>
                <div className="store-foot-actions">
                  <button
                    type="button"
                    className="store-flag"
                    onClick={() => setReportTarget({ type: "cooperative", id: coop.id, name: coop.name })}
                  >
                    <Flag size={13} /> Report
                  </button>
                  <button
                    type="button"
                    className="store-link"
                    onClick={() => onOpenNewRequestWithProduce((coop.catalog || [])[0]?.produceId || null)}
                  >
                    Start order <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      <ReportModal target={reportTarget} onClose={() => setReportTarget(null)} />
    </div>
  );
}
