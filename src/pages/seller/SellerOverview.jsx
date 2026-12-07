import { ArrowRight, CheckCircle2, Pencil, Sprout, TrendingUp, Truck, Wheat } from "lucide-react";
import { ORDER_STAGES, PRODUCE_CATALOG } from "../../data/seedData";
import { produceVisual } from "../../data/produceVisuals";
import { useAniVest } from "../../context/AniVestContext";

export function SellerOverview({ onNavigate }) {
  const { user, cooperatives, requests, orders, advanceOrderStage } = useAniVest();
  const coop = cooperatives[0];
  const catalog = coop?.catalog || [];
  const activeOrders = orders.filter((o) => o.stage !== "Delivered");
  const revenue = orders.reduce((sum, o) => sum + Number(o.totalPhp || 0), 0);
  const committedKg = activeOrders.reduce((sum, o) => sum + Number(o.totalKg || 0), 0);
  const demandCount = requests.length;

  const nextStage = (order) => ORDER_STAGES[ORDER_STAGES.indexOf(order.stage) + 1];
  const nameFor = (id) => PRODUCE_CATALOG.find((p) => p.id === id)?.name || id;

  return (
    <div>
      <section className="seller-hero">
        <div className="seller-hero-body">
          <p className="page-eyebrow">Cooperative Seller Workspace</p>
          <h1>{coop?.name || user.org_name}</h1>
          <p className="seller-hero-copy">
            {coop?.barangay || user.district} - {coop?.memberCount || 0} member farmers - Delivery{" "}
            {(coop?.deliveryDays || []).join("/") || "TBD"} ({coop?.deliveryWindow || "TBD"})
          </p>
          <div className="seller-hero-badges">
            <span className={`badge ${coop?.status === "Accredited" ? "badge-green" : "badge-amber"}`}>
              {coop?.status || "Pending Review"}
            </span>
            <span className="badge badge-lime">{coop?.accreditationNo || "Awaiting accreditation"}</span>
            <span className="badge badge-green">{coop?.reliabilityScore ?? 0}% on-time</span>
          </div>
        </div>
        <button type="button" className="btn-orange" onClick={() => onNavigate("catalog")}>
          <Wheat size={16} />
          Manage catalog
        </button>
      </section>

      {coop && coop.status !== "Accredited" && (
        <div className="alert-warn" role="status" style={{ marginBottom: "1rem" }}>
          Your cooperative is currently <strong>{coop.status}</strong>. An AniVest admin must accredit it before buyers can order.
        </div>
      )}

      <div className="kpi-grid shop-kpi">
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><Truck size={17} /></span>
            <div className="kpi-label">Active Dispatch</div>
          </div>
          <div className="kpi-value">{activeOrders.length}</div>
          <div className="kpi-hint">{committedKg.toLocaleString()} kg committed for delivery</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><TrendingUp size={17} /></span>
            <div className="kpi-label">Revenue Booked</div>
          </div>
          <div className="kpi-value">{"\u20B1"}{revenue.toLocaleString()}</div>
          <div className="kpi-hint">Across {orders.length} confirmed orders</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><Wheat size={17} /></span>
            <div className="kpi-label">Produce Lines</div>
          </div>
          <div className="kpi-value">{catalog.length}</div>
          <div className="kpi-hint">Listed in your live farmgate catalog</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><Sprout size={17} /></span>
            <div className="kpi-label">Buyer Demand Signals</div>
          </div>
          <div className="kpi-value">{demandCount}</div>
          <div className="kpi-hint">Requests matching your produce</div>
        </div>
      </div>

      <div className="panel-grid">
        <section className="card">
          <div className="card-head">
            <h2>Dispatch Queue</h2>
            <button type="button" className="btn-secondary" onClick={() => onNavigate("orders")}>
              All orders <ArrowRight size={14} />
            </button>
          </div>
          {activeOrders.length === 0 ? (
            <p className="row-meta">No active dispatches. Confirmed buyer orders will appear here for harvest and delivery.</p>
          ) : (
            <div className="stack-list">
              {activeOrders.slice(0, 4).map((order) => {
                const upcoming = nextStage(order);
                return (
                  <div key={order.id} className="list-row">
                    <div>
                      <div className="row-title">{order.id} - {order.buyerName}</div>
                      <div className="row-meta">
                        {order.totalKg} kg - {"\u20B1"}{Number(order.totalPhp).toLocaleString()} - {order.deliveryWindow}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span className={`badge ${order.stage === "In Transit" ? "badge-lime" : "badge-amber"}`}>
                        <Truck size={13} /> {order.stage}
                      </span>
                      {upcoming && upcoming !== "Delivered" && (
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => advanceOrderStage(order.id)}
                        >
                          {upcoming}
                          <ArrowRight size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Buyer Demand</h2>
            <button type="button" className="btn-secondary" onClick={() => onNavigate("demand")}>
              <TrendingUp size={14} /> Open board
            </button>
          </div>
          {requests.length === 0 ? (
            <p className="row-meta">No buyer requests currently include your produce lines.</p>
          ) : (
            <div className="stack-list">
              {requests.slice(0, 4).map((req) => {
                const totalKg = (req.items || []).reduce((s, i) => s + Number(i.qtyKg || 0), 0);
                const quoted = (req.quotes || []).length > 0;
                return (
                  <div key={req.id} className="list-row">
                    <div>
                      <div className="row-title">{req.title}</div>
                      <div className="row-meta">{totalKg} kg - {req.deliveryWindow} - {req.grade}</div>
                    </div>
                    <span className={`badge ${quoted ? "badge-green" : "badge-amber"}`}>
                      {quoted ? <CheckCircle2 size={13} /> : <Sprout size={13} />}
                      {quoted ? "Quote live" : "Review"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="card" style={{ marginTop: "1.2rem" }}>
        <div className="section-head">
          <div>
            <p className="page-eyebrow">Your storefront</p>
            <h2>Live product listing</h2>
          </div>
          <button type="button" className="btn-secondary" onClick={() => onNavigate("catalog")}>
            <Wheat size={14} /> Edit prices &amp; stock
          </button>
        </div>
        <div className="product-grid seller-preview-grid">
          {catalog.map((entry) => {
            const product = PRODUCE_CATALOG.find((p) => p.id === entry.produceId);
            const visual = produceVisual(entry.produceId);
            return (
              <article key={entry.produceId} className="product-card">
                <div className={`product-media tone-${visual.tone}`}>
                  <span className="product-emoji" aria-hidden="true">{visual.emoji}</span>
                  <span className="product-badge">{entry.grade}</span>
                </div>
                <div className="product-body">
                  <span className="product-cat">{product?.category}</span>
                  <h3 className="product-name">{nameFor(entry.produceId)}</h3>
                  <div className="product-meta">
                    <div className="product-price">
                      <strong>{"\u20B1"}{entry.pricePerKg}</strong>
                      <span>/kg</span>
                    </div>
                    <span className="product-stock">{entry.availableKg} kg</span>
                  </div>
                  <button type="button" className="btn-secondary product-add" onClick={() => onNavigate("catalog")}>
                    <Pencil size={14} /> Edit listing
                  </button>
                </div>
              </article>
            );
          })}
          {catalog.length === 0 && (
            <p className="row-meta">No produce listed yet. Add your first harvest line in Products.</p>
          )}
        </div>
      </section>
    </div>
  );
}
