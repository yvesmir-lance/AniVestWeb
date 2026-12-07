import { ClipboardList } from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";

export function AdminRequests() {
  const { requests } = useAniVest();

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Admin Side - Buyer Demand</p>
          <h1>Open Requests & Quotes</h1>
          <p className="page-subtitle">Monitor live buyer requests and the quotes being offered by accredited cooperatives.</p>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="card"><p className="row-meta">No open buyer requests right now.</p></div>
      ) : (
        <div className="stack-list">
          {requests.map((req) => {
            const totalKg = (req.items || []).reduce((s, i) => s + Number(i.qtyKg || 0), 0);
            return (
              <article key={req.id} className="card">
                <div className="card-head" style={{ flexWrap: "wrap" }}>
                  <div>
                    <div className="row-title" style={{ fontSize: "1.04rem" }}>{req.id} - {req.title}</div>
                    <div className="row-meta">Buyer account #{req.userId} - {req.deliveryWindow} - {req.grade} - {totalKg} kg</div>
                  </div>
                  <span className="badge badge-green"><ClipboardList size={12} /> {req.status}</span>
                </div>
                <div className="catalog-chips" style={{ marginBottom: "0.9rem" }}>
                  {(req.items || []).map((item) => (
                    <span key={item.produceId} className="catalog-chip"><strong>{item.name}</strong> - {item.qtyKg} kg</span>
                  ))}
                </div>
                <div className="stack-list">
                  {(req.quotes || []).map((q) => (
                    <div key={q.id} className="list-row">
                      <div>
                        <div className="row-title" style={{ fontSize: "0.9rem" }}>{q.coopName}</div>
                        <div className="row-meta">{q.fulfillmentPct}% match - {q.deliverySlot} - {q.accreditationNo}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <strong>?{Number(q.totalPhp).toLocaleString()}</strong>
                        <div className="row-meta">Benchmark ?{Number(q.wholesaleBenchmarkPhp || 0).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                  {(req.quotes || []).length === 0 && <p className="row-meta">No quotes generated.</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
