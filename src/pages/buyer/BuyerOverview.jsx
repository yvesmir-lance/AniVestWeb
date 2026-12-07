import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Heart,
  Leaf,
  Minus,
  Plus,
  Search,
  ShoppingBasket,
  Sprout,
  Star,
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
  const [liked, setLiked] = useState({});

  const totalSavings = orders.reduce((sum, o) => sum + Number(o.savingsPhp || 0), 0);
  const inProgressOrders = orders.filter((o) => o.stage !== "Delivered");
  const totalKg = orders.reduce((sum, o) => sum + Number(o.totalKg || 0), 0);
  const avgReliability = cooperatives.length
    ? cooperatives.reduce((sum, c) => sum + Number(c.reliabilityScore || 95), 0) / cooperatives.length
    : 96;
  const rating = Math.min(5, Math.max(4.2, avgReliability / 20)).toFixed(1);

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
  const deal = offers[0] || null;
  const spotlight = offers.slice(0, 3);

  const toggleLike = (id) => setLiked((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div>
      <section className="fresh-hero">
        <div className="fresh-hero-copy">
          <span className="fresh-pill">
            <Leaf size={13} />
            100% DA-accredited Zamboanga farms
          </span>
          <h1 className="fresh-title">
            Fresh harvest,
            <br />
            delivered <em>direct</em> to your kitchen
          </h1>
          <p className="fresh-copy">
            Shop the week&rsquo;s best farmgate prices from verified cooperatives. Build a basket, compare quotes, and
            lock in delivery in minutes.
          </p>
          <div className="fresh-cta-row">
            <button type="button" className="btn-orange" onClick={() => onNavigate("directory")}>
              <ShoppingBasket size={16} />
              Shop co-ops
            </button>
            <button type="button" className="btn-ghost-green" onClick={onOpenNewRequest}>
              <Plus size={15} />
              Weekly order
            </button>
          </div>
          <div className="fresh-trust">
            <div className="fresh-avatars" aria-hidden="true">
              <span>ZU</span>
              <span>EC</span>
              <span>WC</span>
              <span>+{Math.max(1, cooperatives.length)}</span>
            </div>
            <div>
              <div className="fresh-stars">
                <Star size={12} fill="currentColor" /> {rating}
                <span>institutional rating</span>
              </div>
              <span className="fresh-trust-meta">{totalKg.toLocaleString()} kg sourced for {user.org_name}</span>
            </div>
          </div>
        </div>

        <div className="fresh-hero-visual">
          <div className="fresh-visual-img" aria-hidden="true" />
          {spotlight.map(({ product, entry }, idx) => {
            const visual = produceVisual(product.id);
            return (
              <span key={product.id} className={`fresh-float fresh-float-${idx + 1} tone-${visual.tone}`}>
                {visual.emoji}
              </span>
            );
          })}
          {deal && (
            <div className="fresh-price-card">
              <span className="fresh-price-kicker">Today&rsquo;s best price</span>
              <strong>
                ₱{deal.entry.pricePerKg}
                <span>/kg</span>
              </strong>
              <span className="fresh-price-item">
                {deal.product.name} &middot; {deal.coop.name.split(" ")[0]}
              </span>
            </div>
          )}
          <div className="fresh-badge">
            <span className="fresh-badge-dot" />
            Fresh this week
            <strong>{offers.length} products</strong>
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

      <div className="promo-grid">
        <section className="promo-card promo-green">
          <div className="promo-copy">
            <span className="promo-kicker">Sourced in Zamboanga</span>
            <h3>Discover our co-ops</h3>
            <p>Meet the farmer groups behind every kilo, their harvest calendars, and their delivery routes.</p>
            <button type="button" className="btn-orange" onClick={() => onNavigate("directory")}>
              Explore co-ops <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="promo-pins" aria-hidden="true">
            {stores.map((coop) => (
              <span key={coop.id} className="promo-pin">
                <span className="promo-pin-dot" />
                {coop.barangay}
              </span>
            ))}
          </div>
        </section>

        {deal && (
          <section className="promo-card promo-deal">
            <div className="promo-copy">
              <span className="promo-kicker">Weekly harvest pick</span>
              <h3>{deal.product.name}</h3>
              <p>
                {deal.product.category} &middot; Grade A &middot; {deal.entry.availableKg} kg available
              </p>
              <div className="promo-price">
                <strong>₱{deal.entry.pricePerKg}</strong>
                <span>/kg</span>
                <s>₱{deal.product.benchmarkWholesale}</s>
              </div>
              <button type="button" className="btn-orange" onClick={() => onAddToCart(deal.product.id, 50)}>
                <Plus size={15} /> Add to basket
              </button>
            </div>
            <div className={`promo-art tone-${produceVisual(deal.product.id).tone}`} aria-hidden="true">
              <span className="promo-emoji">{produceVisual(deal.product.id).emoji}</span>
              <span className="promo-rating">
                <Star size={12} fill="currentColor" /> {rating}
              </span>
            </div>
          </section>
        )}
      </div>

      <div className="section-head fresh-section-head">
        <div>
          <p className="page-eyebrow">Today&rsquo;s market</p>
          <h2>Best-selling produce</h2>
          <span className="fresh-section-sub">Handpicked harvests, priced at the farmgate.</span>
        </div>
        <span className="section-count">{visible.length} of {offers.length} products</span>
      </div>

      <div className="shop-toolbar fresh-toolbar">
        <div className="shop-search filter-search">
          <Search size={16} />
          <input
            type="search"
            value={query}
            placeholder="Search produce, category, or cooperative"
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search produce"
          />
        </div>
        <div className="category-chips fresh-chips">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-chip ${category === cat ? "is-active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="card empty-shop">
          <ShoppingBasket size={26} />
          <strong>No produce matches your search</strong>
          <p className="row-meta">Try a different keyword or category, or browse every cooperative in the directory.</p>
          <button type="button" className="btn-orange" onClick={() => onNavigate("directory")}>
            <Sprout size={14} />
            Browse co-ops
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {visible.map(({ product, coop, entry, savings }) => {
            const visual = produceVisual(product.id);
            const qty = Number(cart[product.id] || 0);
            const itemRating = Math.min(5, Math.max(4.3, Number(coop?.reliabilityScore || 95) / 20)).toFixed(1);
            return (
              <article key={product.id} className="product-card">
                <div className={`product-media tone-${visual.tone}`}>
                  <span className="product-emoji" aria-hidden="true">{visual.emoji}</span>
                  <span className="product-badge">{savings > 0 ? `Save ₱${savings}/kg` : "Farmgate"}</span>
                  <button
                    type="button"
                    className={`product-like ${liked[product.id] ? "is-liked" : ""}`}
                    onClick={() => toggleLike(product.id)}
                    aria-label={`${liked[product.id] ? "Remove" : "Save"} ${product.name}`}
                    aria-pressed={Boolean(liked[product.id])}
                  >
                    <Heart size={14} fill={liked[product.id] ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="product-body">
                  <span className="product-cat">{product.category}</span>
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-coop">
                    <Store size={12} />
                    {coop?.name}
                  </p>
                  <div className="product-rating">
                    <Star size={12} fill="currentColor" />
                    {itemRating}
                    <span>({entry.availableKg} kg available)</span>
                  </div>
                  <div className="product-meta">
                    <div className="product-price">
                      <strong>₱{entry.pricePerKg}</strong>
                      <span>/kg</span>
                      <s>₱{product.benchmarkWholesale}</s>
                    </div>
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
                      className="product-add"
                      onClick={() => onAddToCart(product.id, 50)}
                    >
                      <Plus size={15} />
                      Add to basket
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="trust-strip">
        <div className="trust-copy">
          <h3>Trusted by <em>institutional</em> kitchens</h3>
          <p>Real cooperatives, verified volumes, and receipts inside AniVest.</p>
        </div>
        <div className="trust-stats">
          <div className="trust-stat">
            <span className="trust-icon"><Truck size={16} /></span>
            <strong>{orders.length}<sup>+</sup></strong>
            <span>Orders fulfilled</span>
          </div>
          <div className="trust-stat">
            <span className="trust-icon"><Sprout size={16} /></span>
            <strong>{cooperatives.length}<sup>+</sup></strong>
            <span>Accredited co-ops</span>
          </div>
          <div className="trust-stat">
            <span className="trust-icon"><ShoppingBasket size={16} /></span>
            <strong>{totalKg.toLocaleString()}<sup>kg</sup></strong>
            <span>Produce sourced</span>
          </div>
          <div className="trust-stat">
            <span className="trust-icon"><Star size={16} /></span>
            <strong>{rating}<sup>★</sup></strong>
            <span>Buyer rating</span>
          </div>
        </div>
      </div>

      <div className="section-head" style={{ marginTop: "1.2rem" }}>
        <div>
          <p className="page-eyebrow">Storefronts</p>
          <h2>Shop by cooperative</h2>
        </div>
        <button type="button" className="btn-ghost-green" onClick={() => onNavigate("directory")}>
          View all <ArrowRight size={14} />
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
            <button type="button" className="btn-ghost-green" onClick={() => onNavigate("requests")}>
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
                  <button type="button" className="btn-orange" onClick={() => onNavigate("requests")}>
                    <ShoppingBasket size={15} />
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
    </div>
  );
}
