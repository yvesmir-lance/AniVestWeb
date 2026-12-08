import { useEffect, useRef, useState } from "react";
import {
  Building2,
  ClipboardList,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Store,
  TrendingUp,
  Truck,
  UserCircle2,
  Wheat,
} from "lucide-react";
import { AniVestProvider, useAniVest } from "./context/AniVestContext";
import { AuthScreen } from "./pages/AuthScreen";
import { NewRequestModal } from "./components/NewRequestModal";
import { BasketBar } from "./components/BasketBar";
import { BuyerOverview } from "./pages/buyer/BuyerOverview";
import { BuyerRequests } from "./pages/buyer/BuyerRequests";
import { BuyerDirectory } from "./pages/buyer/BuyerDirectory";
import { BuyerOrders } from "./pages/buyer/BuyerOrders";
import { AdminOverview } from "./pages/admin/AdminOverview";
import { AdminCooperatives } from "./pages/admin/AdminCooperatives";
import { AdminOrders } from "./pages/admin/AdminOrders";
import { AdminBuyers } from "./pages/admin/AdminBuyers";
import { AdminRequests } from "./pages/admin/AdminRequests";
import { AdminReports } from "./pages/admin/AdminReports";
import { BuyerProfile } from "./pages/buyer/BuyerProfile";
import { SellerOverview } from "./pages/seller/SellerOverview";
import { SellerCatalog } from "./pages/seller/SellerCatalog";
import { SellerDemand } from "./pages/seller/SellerDemand";
import { SellerOrders } from "./pages/seller/SellerOrders";

function LoadingScreen() {
  return (
    <div className="loading-shell">
      <div className="loading-card">
        <div className="brand-lockup" style={{ color: "var(--forest-950)" }}>
          <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#d8f5b0" />
            <path d="M18 44c0-14 11-25 27-25 0 16-11 27-27 27Z" fill="#123823" />
            <path d="M22 43c5-8 11-14 20-19" stroke="#d8f5b0" strokeWidth="3" strokeLinecap="round" />
            <circle cx="45" cy="19" r="3" fill="#123823" />
          </svg>
          <span>AniVest</span>
        </div>
        <p className="row-meta" style={{ marginTop: "0.75rem" }}>Loading your workspace...</p>
      </div>
    </div>
  );
}

function AniVestWorkspace() {
  const { user, booting, logout, refreshAll, loadingData, error, clearError, requests, orders, cooperatives, adminUsers, reports } = useAniVest();
  const [buyerTab, setBuyerTab] = useState("overview");
  const [adminTab, setAdminTab] = useState("overview");
  const [sellerTab, setSellerTab] = useState("overview");
  const [requestModal, setRequestModal] = useState({ open: false, produceId: null, quantities: null });
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cart, setCart] = useState({});
  const profileRef = useRef(null);
  const hasCart = Object.values(cart).some((qty) => Number(qty) > 0);

  useEffect(() => {
    document.body.classList.toggle("has-basket", hasCart);
    return () => document.body.classList.remove("has-basket");
  }, [hasCart]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 901px)");
    const onChange = (event) => {
      if (event.matches) setSidebarOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [sidebarOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    const onDocClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileMenuOpen]);

  if (booting) return <LoadingScreen />;
  if (!user) return <AuthScreen />;

  const isAdmin = user.role === "admin";
  const isSeller = user.role === "seller";
  const roleClass = isAdmin ? "role-admin" : isSeller ? "role-seller" : "role-buyer";
  const activeTab = isAdmin ? adminTab : isSeller ? sellerTab : buyerTab;
  const setActiveTab = isAdmin ? setAdminTab : isSeller ? setSellerTab : setBuyerTab;
  const initials = (user.org_name || user.email || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const buyerNav = [
    { id: "overview", label: "Shop", icon: Store },
    { id: "requests", label: "Basket & Quotes", icon: ShoppingBasket, count: requests.length },
    { id: "directory", label: "Co-ops", icon: Sprout, count: cooperatives.length },
    { id: "orders", label: "My Orders", icon: PackageCheck, count: orders.length },
  ];

  const addToCart = (produceId, qty = 50) =>
    setCart((prev) => ({
      ...prev,
      [produceId]: Math.min(2000, Number(prev[produceId] || 0) + qty),
    }));

  const setCartQty = (produceId, qty) =>
    setCart((prev) => {
      const next = { ...prev };
      const value = Math.max(0, Math.min(2000, Number(qty) || 0));
      if (value <= 0) delete next[produceId];
      else next[produceId] = value;
      return next;
    });

  const clearCart = () => setCart({});

  const adminPendingQueue =
    cooperatives.filter((c) => c.status === "Pending Review").length +
    adminUsers.filter((u) => u.status === "Pending Verification").length;

  const openReports = reports.filter((r) => r.status === "Open").length;

  const adminNav = [
    { id: "overview", label: "Command Overview", icon: LayoutDashboard, count: adminPendingQueue || null },
    { id: "coops", label: "Cooperatives", icon: ShieldCheck, count: cooperatives.length },
    { id: "requests", label: "Requests & Quotes", icon: ClipboardList, count: requests.length },
    { id: "orders", label: "Orders & Delivery", icon: Truck, count: orders.length },
    { id: "buyers", label: "Accounts & Audit", icon: Building2, count: adminUsers.length },
    { id: "reports", label: "Reports & Flags", icon: Flag, count: openReports || null },
  ];

  const sellerNav = [
    { id: "overview", label: "Storefront", icon: Store },
    { id: "catalog", label: "Products", icon: Wheat, count: (cooperatives[0]?.catalog || []).length || null },
    { id: "demand", label: "Buyer Demand", icon: TrendingUp, count: requests.length || null },
    { id: "orders", label: "Orders", icon: Truck, count: orders.length || null },
  ];

  const navItems = isAdmin ? adminNav : isSeller ? sellerNav : buyerNav;

  return (
    <div className={`app-shell ${roleClass}`}>
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
          >
            <Menu size={18} />
          </button>
          <div className="brand-lockup topbar-brand">
            <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect width="64" height="64" rx="16" fill="#d8f5b0" />
              <path d="M18 44c0-14 11-25 27-25 0 16-11 27-27 27Z" fill="#123823" />
              <path d="M22 43c5-8 11-14 20-19" stroke="#d8f5b0" strokeWidth="3" strokeLinecap="round" />
              <circle cx="45" cy="19" r="3" fill="#123823" />
            </svg>
            <span>AniVest</span>
            <span className="brand-badge">{isAdmin ? "Admin" : isSeller ? "Co-op Seller" : "Buyer"}</span>
          </div>
          <span className="topbar-context">
            <span className="topbar-context-label">{isAdmin ? "Admin Operations" : isSeller ? "Cooperative Seller" : "Buyer Workspace"}</span>
            <span className="topbar-context-sub">AniVest sourcing platform</span>
          </span>
        </div>

        <div className="topbar-right">
          <button type="button" className="btn-ghost-sm" onClick={() => refreshAll()} title="Refresh data">
            <RefreshCw size={14} className={loadingData ? "spin" : ""} />
            <span className="btn-label">Refresh</span>
          </button>
          <div className="profile-wrap" ref={profileRef}>
            <button
              type="button"
              className={`avatar-button ${user.avatar_url ? "has-img" : ""}`}
              onClick={() => setProfileMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              title={`${user.org_name} (${user.email})`}
            >
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="" />
              ) : (
                initials
              )}
            </button>
            {profileMenuOpen && (
              <div className="profile-menu" role="menu">
                <div className="profile-menu-head">
                  <span className="profile-menu-name">{user.org_name}</span>
                  <span className="profile-menu-meta">{user.email}</span>
                  <span className="profile-menu-role">
                    {isAdmin ? "Administrator" : isSeller ? `Cooperative Seller - ${user.status}` : `Buyer - ${user.status}`}
                  </span>
                </div>
                <button
                  type="button"
                  className="profile-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setSidebarOpen(false);
                    setActiveTab("profile");
                  }}
                >
                  <UserCircle2 size={16} />
                  My Profile
                </button>
                <button
                  type="button"
                  className="profile-menu-item is-danger"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    logout();
                  }}
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className={`sidebar-backdrop ${sidebarOpen ? "is-open" : ""}`} onClick={() => setSidebarOpen(false)} aria-hidden="true" />

      <div className="workspace-body">
        <aside className={`sidebar ${sidebarOpen ? "is-open" : ""}`}>
          <div className="sidebar-brand">
            <svg width="34" height="34" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect width="64" height="64" rx="16" fill="#d8f5b0" />
              <path d="M18 44c0-14 11-25 27-25 0 16-11 27-27 27Z" fill="#123823" />
              <path d="M22 43c5-8 11-14 20-19" stroke="#d8f5b0" strokeWidth="3" strokeLinecap="round" />
              <circle cx="45" cy="19" r="3" fill="#123823" />
            </svg>
            <div className="sidebar-brand-text">
              <span className="sidebar-brand-name">AniVest</span>
              <span className="sidebar-brand-role">{isAdmin ? "Admin Console" : isSeller ? "Cooperative Seller" : "Buyer Portal"}</span>
            </div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-head">
              <span className="sidebar-head-dot" />
              <p className="sidebar-kicker">{isAdmin ? "Admin Operations" : isSeller ? "Cooperative Seller" : "Buyer Workspace"}</p>
            </div>
            <nav className="sidebar-nav" aria-label="Portal sections">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${activeTab === item.id ? "is-active" : ""}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                  >
                    <span className="nav-item-left">
                      <span className="nav-icon"><Icon size={16} /></span>
                      <span className="nav-label">{item.label}</span>
                    </span>
                    {item.count !== null && item.count !== undefined && (
                      <span className="nav-count">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="sidebar-footer">
            <strong>{isAdmin ? "Platform controls" : isSeller ? "Your harvest storefront" : "Direct sourcing"}</strong>
            <p>
              {isAdmin
                ? "Approvals, delivery updates, and user verification are saved to the live database."
                : isSeller
                  ? "Keep your catalog and stock updated so institutional buyers receive accurate farmgate quotes."
                  : "Your requests, quotes, and orders are tied to your account and visible to AniVest admins for fulfillment."}
            </p>
          </div>
        </aside>

        <main className="main-content">
          <div key={activeTab} className="page-transition">
          {error && (
            <div className="alert-error" role="alert" style={{ marginBottom: "1rem", display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "flex-start" }}>
              <span>{error}</span>
              <button type="button" className="alert-dismiss" onClick={clearError} aria-label="Dismiss">x</button>
            </div>
          )}

          {!isAdmin && !isSeller && buyerTab === "overview" && (
            <BuyerOverview
              onNavigate={setBuyerTab}
              onOpenNewRequest={() => setRequestModal({ open: true, produceId: null, quantities: null })}
              cart={cart}
              onAddToCart={addToCart}
              onSetCartQty={setCartQty}
            />
          )}
          {!isAdmin && !isSeller && buyerTab === "requests" && (
            <BuyerRequests
              onNavigate={setBuyerTab}
              onOpenNewRequest={() => setRequestModal({ open: true, produceId: null, quantities: null })}
            />
          )}
          {!isAdmin && !isSeller && buyerTab === "directory" && (
            <BuyerDirectory
              onOpenNewRequestWithProduce={(produceId) => setRequestModal({ open: true, produceId, quantities: null })}
            />
          )}
          {!isAdmin && !isSeller && buyerTab === "orders" && <BuyerOrders />}
          {!isAdmin && !isSeller && buyerTab === "profile" && <BuyerProfile />}

          {isSeller && sellerTab === "overview" && <SellerOverview onNavigate={setSellerTab} />}
          {isSeller && sellerTab === "catalog" && <SellerCatalog />}
          {isSeller && sellerTab === "demand" && <SellerDemand onNavigate={setSellerTab} />}
          {isSeller && sellerTab === "orders" && <SellerOrders />}
          {isSeller && sellerTab === "profile" && <BuyerProfile />}

          {isAdmin && adminTab === "overview" && <AdminOverview onNavigate={setAdminTab} />}
          {isAdmin && adminTab === "coops" && <AdminCooperatives />}
          {isAdmin && adminTab === "requests" && <AdminRequests />}
          {isAdmin && adminTab === "orders" && <AdminOrders />}
          {isAdmin && adminTab === "buyers" && <AdminBuyers />}
          {isAdmin && adminTab === "reports" && <AdminReports />}
          {isAdmin && adminTab === "profile" && <BuyerProfile />}
          </div>
        </main>
      </div>

      {!isAdmin && !isSeller && (
        <BasketBar
          cart={cart}
          onClear={clearCart}
          onReview={() => setRequestModal({ open: true, produceId: null, quantities: cart })}
        />
      )}

      {!isAdmin && !isSeller && (
        <NewRequestModal
          key={`${requestModal.open}-${requestModal.produceId || "default"}-${JSON.stringify(requestModal.quantities || {})}`}
          isOpen={requestModal.open}
          initialProduceId={requestModal.produceId}
          initialQuantities={requestModal.quantities}
          onClose={() => setRequestModal({ open: false, produceId: null, quantities: null })}
          onCreated={() => {
            setRequestModal({ open: false, produceId: null, quantities: null });
            clearCart();
            setBuyerTab("requests");
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AniVestProvider>
      <AniVestWorkspace />
    </AniVestProvider>
  );
}
