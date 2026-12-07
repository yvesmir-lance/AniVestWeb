import { useState } from "react";
import { BadgeCheck, Leaf, LogIn, ShieldCheck, Sprout, UserPlus } from "lucide-react";
import { useAniVest } from "../context/AniVestContext";

export function AuthScreen() {
  const { login, register } = useAniVest();
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    orgName: "",
    orgType: "Public Institution",
    district: "Zamboanga City",
    contactPerson: "",
    phone: "",
    barangay: "",
    accreditationNo: "",
  });

  const onChange = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else if (mode === "seller") {
        await register({
          email: form.email,
          password: form.password,
          orgName: form.orgName,
          district: form.barangay,
          barangay: form.barangay,
          accreditationNo: form.accreditationNo,
          contactPerson: form.contactPerson,
          phone: form.phone,
          accountType: "seller",
        });
      } else {
        await register({
          email: form.email,
          password: form.password,
          orgName: form.orgName,
          orgType: form.orgType,
          district: form.district,
          contactPerson: form.contactPerson,
          phone: form.phone,
        });
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-orb auth-orb-1" aria-hidden="true" />
      <div className="auth-orb auth-orb-2" aria-hidden="true" />
      <div className="auth-orb auth-orb-3" aria-hidden="true" />
      <div className="auth-layout">
        <section className="auth-hero">
          <div className="brand-lockup" style={{ marginBottom: "1.5rem" }}>
            <svg width="34" height="34" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect width="64" height="64" rx="16" fill="#d8f5b0" />
              <path d="M18 44c0-14 11-25 27-25 0 16-11 27-27 27Z" fill="#123823" />
              <path d="M22 43c5-8 11-14 20-19" stroke="#d8f5b0" strokeWidth="3" strokeLinecap="round" />
              <circle cx="45" cy="19" r="3" fill="#123823" />
            </svg>
            <span>AniVest</span>
            <span className="brand-badge">Platform</span>
          </div>

          <p className="page-eyebrow" style={{ color: "#bfe6a4" }}>Direct Farm-to-Institution Sourcing</p>
          <h1>Fresh produce procurement, built for real operations.</h1>
          <p className="auth-hero-copy">
            Connect institutional buyers and accredited farmer cooperatives in Zamboanga City.
            Post weekly bulk needs, compare transparent farmgate quotes, track deliveries, and keep audit-ready receipts.
          </p>

          <div className="auth-stats">
            <div className="auth-stat">
              <strong>100%</strong>
              <span>DA-accredited suppliers</span>
            </div>
            <div className="auth-stat">
              <strong>30-40%</strong>
              <span>Below wholesale pricing</span>
            </div>
            <div className="auth-stat">
              <strong>Same-day</strong>
              <span>Audit-ready receipts</span>
            </div>
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <Sprout size={18} />
              <div>
                <strong>Verified cooperatives</strong>
                <p>DA-accredited suppliers with live catalogs and delivery windows.</p>
              </div>
            </div>
            <div className="auth-feature">
              <ShieldCheck size={18} />
              <div>
                <strong>Role-based workspaces</strong>
                <p>Separate buyer and admin portals with secure session login.</p>
              </div>
            </div>
            <div className="auth-feature">
              <Leaf size={18} />
              <div>
                <strong>Sagip Saka ready</strong>
                <p>Transparent farmgate quotes and compliance-friendly records.</p>
              </div>
            </div>
          </div>

          <div className="auth-demo-note">
            <strong>Demo accounts (first DB init):</strong>
            <span>Admin: admin@anivest.ph / AniVestAdmin2026!</span>
            <span>Buyer: buyer@zcmc.gov.ph / BuyerZcmc2026!</span>
            <span>Seller: seller@anivest.ph / SellerUpland2026!</span>
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.6rem", flexWrap: "wrap" }}>
              <button type="button" className="btn-link" onClick={() => { setMode("login"); setForm((p) => ({ ...p, email: "admin@anivest.ph", password: "AniVestAdmin2026!" })); }}>Use admin demo</button>
              <button type="button" className="btn-link" onClick={() => { setMode("login"); setForm((p) => ({ ...p, email: "buyer@zcmc.gov.ph", password: "BuyerZcmc2026!" })); }}>Use buyer demo</button>
              <button type="button" className="btn-link" onClick={() => { setMode("login"); setForm((p) => ({ ...p, email: "seller@anivest.ph", password: "SellerUpland2026!" })); }}>Use seller demo</button>
            </div>
          </div>
        </section>

        <section className="auth-card">
          <div className="auth-card-top">
            <span className="auth-card-icon"><BadgeCheck size={18} /></span>
            <span className="row-meta" style={{ marginTop: 0 }}>Secure institutional access</span>
          </div>
          <div className="auth-tabs">
            <button type="button" className={`auth-tab ${mode === "login" ? "is-active" : ""}`} onClick={() => setMode("login")}>
              <LogIn size={15} /> Sign in
            </button>
            <button type="button" className={`auth-tab ${mode === "register" ? "is-active" : ""}`} onClick={() => setMode("register")}>
              <UserPlus size={15} /> Buyer
            </button>
            <button type="button" className={`auth-tab ${mode === "seller" ? "is-active" : ""}`} onClick={() => setMode("seller")}>
              <Sprout size={15} /> Sell produce
            </button>
          </div>

          <div className="auth-card-head">
            <p className="page-eyebrow">
              {mode === "login" ? "Welcome back" : mode === "seller" ? "Cooperative seller onboarding" : "Institutional buyer registration"}
            </p>
            <h2>
              {mode === "login" ? "Sign in to AniVest" : mode === "seller" ? "Register your cooperative" : "Create your buyer account"}
            </h2>
            <p className="row-meta">
              {mode === "login"
                ? "Use your registered email and password."
                : mode === "seller"
                  ? "Cooperative accounts and listings start as Pending Review until accredited by an AniVest admin."
                  : "Buyer accounts start as Pending Verification until approved by an AniVest admin."}
            </p>
          </div>

          {error && <div className="alert-error" role="alert">{error}</div>}

          <form className="form-grid" onSubmit={submit}>
            {mode !== "login" && (
              <>
                <div>
                  <label className="field-label" htmlFor="orgName">{mode === "seller" ? "Cooperative name" : "Organization name"}</label>
                  <input
                    id="orgName"
                    className="input"
                    style={{ width: "100%" }}
                    value={form.orgName}
                    onChange={onChange("orgName")}
                    required
                    placeholder={mode === "seller" ? "e.g., Zamboanga Upland Farmers Co-op" : "e.g., Zamboanga City Medical Center Kitchen"}
                  />
                </div>
                {mode === "seller" ? (
                  <div className="form-row-2">
                    <div>
                      <label className="field-label" htmlFor="barangay">Barangay / Zone</label>
                      <input id="barangay" className="input" style={{ width: "100%" }} value={form.barangay} onChange={onChange("barangay")} placeholder="e.g., Pasonanca - Dulian Zone" required />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="accreditationNo">DA Accreditation No.</label>
                      <input id="accreditationNo" className="input" style={{ width: "100%" }} value={form.accreditationNo} onChange={onChange("accreditationNo")} placeholder="Optional - pending if blank" />
                    </div>
                  </div>
                ) : (
                  <div className="form-row-2">
                    <div>
                      <label className="field-label" htmlFor="orgType">Organization type</label>
                      <select id="orgType" className="select" style={{ width: "100%" }} value={form.orgType} onChange={onChange("orgType")}>
                        <option>Public Institution</option>
                        <option>Public Hospital</option>
                        <option>Municipal Feeding Program</option>
                        <option>School / University</option>
                        <option>Government Office</option>
                      </select>
                    </div>
                    <div>
                      <label className="field-label" htmlFor="district">District / City</label>
                      <input id="district" className="input" style={{ width: "100%" }} value={form.district} onChange={onChange("district")} required />
                    </div>
                  </div>
                )}
                <div className="form-row-2">
                  <div>
                    <label className="field-label" htmlFor="contactPerson">Contact person</label>
                    <input id="contactPerson" className="input" style={{ width: "100%" }} value={form.contactPerson} onChange={onChange("contactPerson")} required />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="phone">Phone number</label>
                    <input id="phone" className="input" style={{ width: "100%" }} value={form.phone} onChange={onChange("phone")} placeholder="+63 ..." />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="field-label" htmlFor="email">Email address</label>
              <input id="email" type="email" className="input" style={{ width: "100%" }} value={form.email} onChange={onChange("email")} required autoComplete="email" />
            </div>
            <div>
              <label className="field-label" htmlFor="password">Password</label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input id="password" type={showPassword ? "text" : "password"} className="input" style={{ width: "100%" }} value={form.password} onChange={onChange("password")} required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} />
                <button type="button" className="btn-secondary" onClick={() => setShowPassword((v) => !v)} style={{ whiteSpace: "nowrap" }}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {mode === "register" && <p className="row-meta" style={{ marginTop: "0.35rem" }}>Minimum 8 characters.</p>}
            </div>

            <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "0.35rem" }} disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Sign in" : mode === "seller" ? "Register cooperative" : "Create account"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
