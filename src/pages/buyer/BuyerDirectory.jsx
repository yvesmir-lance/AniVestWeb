import { useMemo, useState } from "react";
import { Plus, Search, ShieldCheck } from "lucide-react";
import { PRODUCE_CATALOG } from "../../data/seedData";
import { useAniVest } from "../../context/AniVestContext";

export function BuyerDirectory({ onOpenNewRequestWithProduce }) {
  const { cooperatives } = useAniVest();
  const [query, setQuery] = useState("");
  const [produceFilter, setProduceFilter] = useState("all");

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
          <p className="page-eyebrow">Accredited Supplier Network</p>
          <h1>Cooperative Directory</h1>
          <p className="page-subtitle">
            Verified Zamboanga City cooperatives approved by AniVest Admin for direct Sagip Saka institutional sourcing.
          </p>
        </div>
      </div>

      <div className="filter-bar">
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: "360px" }}>
          <Search size={15} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
          <input
            type="search"
            className="input"
            style={{ width: "100%", paddingLeft: "2.15rem" }}
            placeholder="Search co-op name, barangay, or produce..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select className="select" aria-label="Filter by produce" value={produceFilter} onChange={(e) => setProduceFilter(e.target.value)}>
          <option value="all">All produce items</option>
          {PRODUCE_CATALOG.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {filteredCoops.length === 0 ? (
        <div className="card">
          <div className="row-title">No matching accredited cooperatives</div>
          <p className="row-meta">Try clearing the search filter or check back once pending co-ops are verified by an admin.</p>
        </div>
      ) : (
        <div className="coop-grid">
          {filteredCoops.map((coop) => (
            <article key={coop.id} className="card">
              <div className="card-head" style={{ alignItems: "flex-start" }}>
                <div>
                  <h2 style={{ fontSize: "1.06rem" }}>{coop.name}</h2>
                  <div className="row-meta">
                    {coop.barangay} · {coop.memberCount} member farmers
                  </div>
                </div>
                <span className="badge badge-green">
                  <ShieldCheck size={13} />
                  {coop.accreditationNo}
                </span>
              </div>

              <div className="row-meta" style={{ marginBottom: "0.75rem" }}>
                Delivery schedule: <strong>{(coop.deliveryDays || []).join(", ")}</strong> ({coop.deliveryWindow}) · <strong>{coop.reliabilityScore}%</strong> on-time rate
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Produce</th>
                      <th>Stock</th>
                      <th>Co-op Rate</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(coop.catalog || []).map((entry) => {
                      const prod = PRODUCE_CATALOG.find((p) => p.id === entry.produceId);
                      return (
                        <tr key={entry.produceId}>
                          <td><strong>{prod ? prod.name : entry.produceId}</strong></td>
                          <td>{entry.availableKg} kg</td>
                          <td>₱{entry.pricePerKg}/kg</td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: "0.28rem 0.65rem", fontSize: "0.74rem" }}
                              onClick={() => onOpenNewRequestWithProduce(entry.produceId)}
                            >
                              <Plus size={12} />
                              Order
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="row-meta" style={{ marginTop: "0.75rem" }}>{coop.notes}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
