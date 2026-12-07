import { ArrowRight, CheckCircle2, ClipboardList, Plus, Sprout, TrendingUp, Truck } from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";

export function BuyerOverview({ onNavigate, onOpenNewRequest }) {
  const { user, requests, orders, cooperatives } = useAniVest();

  const totalSavings = orders.reduce((sum, o) => sum + Number(o.savingsPhp || 0), 0);
  const inProgressOrders = orders.filter((o) => o.stage !== "Delivered");

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Buyer Workspace</p>
          <h1>{user.org_name}</h1>
          <p className="page-subtitle">
            {user.district} - Contact: {user.contact_person} -{" "}
            <span className={`badge ${user.status === "Verified" ? "badge-green" : "badge-amber"}`}>
              {user.status}
            </span>
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={onOpenNewRequest}>
          <Plus size={16} />
          New Weekly Request
        </button>
      </div>

      {user.status === "Pending Verification" && (
        <div className="alert-warn" role="status" style={{ marginBottom: "1rem" }}>
          Your account is pending admin verification. You can browse and place requests, but fulfillment may require verification.
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><ClipboardList size={17} /></span>
            <div className="kpi-label">Open Requests with Quotes</div>
          </div>
          <div className="kpi-value">{requests.length}</div>
          <div className="kpi-hint">Ready to compare &amp; confirm</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><Truck size={17} /></span>
            <div className="kpi-label">Active Deliveries</div>
          </div>
          <div className="kpi-value">{inProgressOrders.length}</div>
          <div className="kpi-hint">{orders.length} total orders tracked</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><Sprout size={17} /></span>
            <div className="kpi-label">Accredited Co-ops</div>
          </div>
          <div className="kpi-value">{cooperatives.length}</div>
          <div className="kpi-hint">DA-verified Zamboanga suppliers</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><TrendingUp size={17} /></span>
            <div className="kpi-label">Estimated Wholesale Savings</div>
          </div>
          <div className="kpi-value">₱{totalSavings.toLocaleString()}</div>
          <div className="kpi-hint">Direct farmgate bulk pricing</div>
        </div>
      </div>

      <div className="panel-grid">
        <section className="card">
          <div className="card-head">
            <h2>Pending Quotes to Confirm</h2>
            <button type="button" className="btn-secondary" onClick={() => onNavigate("requests")}>
              View all <ArrowRight size={14} />
            </button>
          </div>
          {requests.length === 0 ? (
            <p className="row-meta">No open weekly requests right now. Post a new request to compare co-op quotes.</p>
          ) : (
            <div className="stack-list">
              {requests.map((req) => (
                <div key={req.id} className="list-row">
                  <div>
                    <div className="row-title">
                      {req.id} - {req.title}
                    </div>
                    <div className="row-meta">
                      {req.items.reduce((s, i) => s + Number(i.qtyKg || 0), 0)} kg total - {req.deliveryWindow} -{" "}
                      {req.quotes.length} co-op quote{req.quotes.length === 1 ? "" : "s"}
                    </div>
                  </div>
                  <button type="button" className="btn-primary" onClick={() => onNavigate("requests")}>
                    <ClipboardList size={15} />
                    Compare Quotes
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-dark">
          <div className="card-head">
            <h2>Live Order &amp; Delivery Pulse</h2>
            <button type="button" className="btn-lime" onClick={() => onNavigate("orders")}>
              All orders
            </button>
          </div>
          <div className="stack-list">
            {orders.slice(0, 3).map((order) => (
              <div key={order.id} className="list-row-dark">
                <div>
                  <div className="row-title">
                    {order.id} - {order.coopName}
                  </div>
                  <div className="row-meta">
                    {order.totalKg} kg - ₱{Number(order.totalPhp).toLocaleString()} - {order.deliveredAt}
                  </div>
                </div>
                <span className={`badge ${order.stage === "Delivered" ? "badge-lime" : "badge-amber"}`}>
                  {order.stage === "Delivered" ? <CheckCircle2 size={13} /> : <Truck size={13} />}
                  {order.stage}
                </span>
              </div>
            ))}
            {orders.length === 0 && (
              <p className="row-meta" style={{ color: "rgba(246, 248, 239, 0.72)" }}>
                Confirm a cooperative quote to begin tracking live deliveries and official receipts.
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="card" style={{ marginTop: "1.2rem" }}>
        <div className="card-head">
          <h2>Ready Accredited Cooperatives</h2>
          <button type="button" className="btn-secondary" onClick={() => onNavigate("directory")}>
            <Sprout size={14} />
            Open directory
          </button>
        </div>
        <div className="coop-grid">
          {cooperatives.slice(0, 2).map((coop) => (
            <div key={coop.id} className="list-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div className="row-title">{coop.name}</div>
                <div className="row-meta">
                  {coop.barangay} - {coop.accreditationNo} - {(coop.deliveryDays || []).join("/")} ({coop.deliveryWindow})
                </div>
                <div className="catalog-chips">
                  {(coop.catalog || []).slice(0, 3).map((c) => (
                    <span key={c.produceId} className="catalog-chip">
                      ₱{c.pricePerKg}/kg - {c.availableKg} kg avail.
                    </span>
                  ))}
                </div>
              </div>
              <span className="badge badge-green">{coop.reliabilityScore}% on-time</span>
            </div>
          ))}
          {cooperatives.length === 0 && <p className="row-meta">No accredited cooperatives are available yet.</p>}
        </div>
      </section>
    </div>
  );
}
