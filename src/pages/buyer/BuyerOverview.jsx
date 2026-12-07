import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  Search,
  ShoppingBasket,
  Sprout,
  Store,
  TrendingUp,
  Truck,
} from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";
import { PRODUCE_CATALOG } from "../../data/seedData";
import { produceVisual } from "../../data/produceVisuals";

const CATEGORIES = ["All", "Leafy Greens", "Fruiting", "Gourds & Roots"];

export function BuyerOverview({ onNavigate, onOpenNewRequest, cart = {}, onAddToCart, onSetCartQty }) {
  const { user, requests, orders, cooperatives } = useAniVest();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const totalSavings = orders.reduce((sum, o) => sum + Number(o.savingsPhp || 0), 0);
  const inProgressOrders = orders.filter((o) => o.stage !== "Delivered");

  const offers = useMemo(() => {
    return PRODUCE_CATALOG.map((product) => {
      const candidates = cooperatives
        .flatMap((coop) =>
          (coop.catalog || [])
            .filter((entry) => entry.produceId === product.id && Number(entry.availableKg) > 0)
            .map((entry) => ({ coop, entry }))
        )
        .sort((a, b) => Number(a.entry.pricePerKg) - Number(b.entry.pricePerKg));
      const best = candidates[0] || null;
      return {
        product,
        coop: best?.coop || null,
        entry: best?.entry || null,
        savings: best ? Math.max(0, Number(product.benchmarkWholesale) - Number(best.entry.pricePerKg)) : 0,
      };
    }).filter((offer) => offer.entry);
  }, [cooperatives]);

  const visible = offers.filter((offer) => {
    const matchCat = category === "All" || offer.product.category === category;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      offer.product.name.toLowerCase().includes(q) ||
      offer.product.category.toLowerCase().includes(q) ||
      (offer.coop?.name || "").toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const stores = cooperatives.slice(0, 3);

  return (
    <div>
      <section className="shop-hero">
        <div className="shop-hero-inner">
          <p className="page-eyebrow">Direct farm sourcing</p>
          <h1>Farm-fresh produce for {user.org_name}</h1>
          <p className="shop-hero-sub">
            Shop straight from DA-accredited Zamboanga cooperatives. Compare live farmgate prices, build a basket, and
            lock in a weekly delivery.
          </p>
          <div className="shop-search">
            <Search size={18} />
            <input
              type="search"
              value={query}
              placeholder="Search produce, category, or cooperative"
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search produce"
            />
          </div>
          <div className="category-chips" role="tablist" aria-label="Produce categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`category-chip ${category === cat ? "is-active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {user.status === "Pending Verification" && (
        <div className="alert-warn" role="status" style={{ marginBottom: "1rem" }}>
          Your account is pending admin verification. You can browse and build a basket, but fulfillment may require
          verification.
        </div>
      )}

      <div className="kpi-grid shop-kpi">
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><ShoppingBasket size={17} /></span>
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

      <div className="section-head">
        <div>
          <p className="page-eyebrow">Today&rsquo;s market</p>
          <h2>Fresh from the co-ops</h2>
        </div>
        <span className="section-count">
          {visible.length} of {offers.length} products
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="card empty-shop">
          <ShoppingBasket size={26} />
          <strong>No produce matches your search</strong>
          <p className="row-meta">Try a different keyword or category, or browse every cooperative in the directory.</p>
          <button type="button" className="btn-secondary" onClick={() => onNavigate("directory")}>
            <Sprout size={14} />
            Browse co-ops
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {visible.map(({ product, coop, entry, savings }) => {
            const visual = produceVisual(product.id);
            const qty = Number(cart[product.id] || 0);
            return (
              <article key={product.id} className="product-card">
                <div className={`product-media tone-${visual.tone}`}>
                  <span className="product-emoji" aria-hidden="true">{visual.emoji}</span>
                  {savings > 0 ? (
                    <span className="product-badge">Save ₱{savings}/kg</span>
                  ) : (
                    <span className="product-badge">Farmgate</span>
                  )}
                </div>
                <div className="product-body">
                  <span className="product-cat">{product.category}</span>
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-coop">
                    <Store size={13} />
                    {coop?.name}
                  </p>
                  <div className="product-meta">
                    <div className="product-price">
                      <strong>₱{entry.pricePerKg}</strong>
                      <span>/kg</span>
                      <s>₱{product.benchmarkWholesale}</s>
                    </div>
                    <span className="product-stock">{entry.availableKg} kg avail.</span>
                  </div>
                  {qty > 0 ? (
                    <div className="product-actions">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => onSetCartQty(product.id, qty - 10)}
                          aria-label={`Remove 10 kg of ${product.name}`}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{qty} kg</span>
                        <button
                          type="button"
                          onClick={() => onSetCartQty(product.id, qty + 10)}
                          aria-label={`Add 10 kg of ${product.name}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn-primary product-add"
                      onClick={() => onAddToCart(product.id, 50)}
                    >
                      <Plus size={15} />
                      Add 50 kg
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="section-head">
        <div>
          <p className="page-eyebrow">Storefronts</p>
          <h2>Shop by cooperative</h2>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onNavigate("directory")}>
          All co-ops <ArrowRight size={14} />
        </button>
      </div>

      <div className="store-grid">
        {stores.map((coop) => (
          <section key={coop.id} className="store-card">
            <div className="store-top">
              <span className="store-avatar">{coop.name.slice(0, 2).toUpperCase()}</span>
              <div>
                <strong>{coop.name}</strong>
                <span className="row-meta">
                  {coop.barangay} - {coop.reliabilityScore}% on-time
                </span>
              </div>
            </div>
            <div className="store-catalog">
              {(coop.catalog || []).slice(0, 3).map((c) => {
                const p = PRODUCE_CATALOG.find((item) => item.id === c.produceId);
                const visual = produceVisual(c.produceId);
                return (
                  <div key={c.produceId} className="store-item">
                    <span className={`store-emoji tone-${visual.tone}`} aria-hidden="true">{visual.emoji}</span>
                    <div className="store-item-body">
                      <strong>{p?.name || c.produceId}</strong>
                      <span>₱{c.pricePerKg}/kg - {c.availableKg} kg</span>
                    </div>
                    <button
                      type="button"
                      className="store-add"
                      onClick={() => onAddToCart(c.produceId, 50)}
                      aria-label={`Add ${p?.name || c.produceId} to basket`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
            <button type="button" className="store-link" onClick={() => onNavigate("directory")}>
              Visit storefront <ArrowRight size={14} />
            </button>
          </section>
        ))}
        {stores.length === 0 && <p className="row-meta">No accredited cooperatives are available yet.</p>}
      </div>

      <div className="panel-grid" style={{ marginTop: "1.2rem" }}>
        <section className="card">
          <div className="card-head">
            <h2>Quotes waiting for you</h2>
            <button type="button" className="btn-secondary" onClick={() => onNavigate("requests")}>
              View all <ArrowRight size={14} />
            </button>
          </div>
          {requests.length === 0 ? (
            <p className="row-meta">No open weekly requests right now. Build a basket to compare co-op quotes.</p>
          ) : (
            <div className="stack-list">
              {requests.map((req) => (
                <div key={req.id} className="list-row">
                  <div>
                    <div className="row-title">{req.id} - {req.title}</div>
                    <div className="row-meta">
                      {req.items.reduce((s, i) => s + Number(i.qtyKg || 0), 0)} kg - {req.deliveryWindow} -{" "}
                      {req.quotes.length} co-op quote{req.quotes.length === 1 ? "" : "s"}
                    </div>
                  </div>
                  <button type="button" className="btn-primary" onClick={() => onNavigate("requests")}>
                    <ClipboardIcon />
                    Compare
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-dark">
          <div className="card-head">
            <h2>Order &amp; delivery pulse</h2>
            <button type="button" className="btn-lime" onClick={() => onNavigate("orders")}>
              All orders
            </button>
          </div>
          <div className="stack-list">
            {orders.slice(0, 3).map((order) => (
              <div key={order.id} className="list-row-dark">
                <div>
                  <div className="row-title">{order.id} - {order.coopName}</div>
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
          <h2>Ready to order?</h2>
        </div>
        <p className="row-meta" style={{ marginBottom: "0.9rem" }}>
          Add produce to your basket, then review to turn it into a weekly request. Cooperatives respond with quotes you
          can compare side by side.
        </p>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <button type="button" className="btn-primary" onClick={onOpenNewRequest}>
            <Plus size={16} />
            Start a weekly order
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigate("requests")}>
            <ShoppingBasket size={15} />
            Go to basket &amp; quotes
          </button>
        </div>
      </section>
    </div>
  );
}

function ClipboardIcon() {
  return <ShoppingBasket size={15} />;
}
