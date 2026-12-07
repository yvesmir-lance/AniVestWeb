import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Eye,
  EyeOff,
  Leaf,
  LogIn,
  ShieldCheck,
  Sprout,
  UserPlus,
} from "lucide-react";
import { useAniVest } from "../context/AniVestContext";

function BrandMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#d8f5b0" />
      <path d="M18 44c0-14 11-25 27-25 0 16-11 27-27 27Z" fill="#123823" />
      <path d="M22 43c5-8 11-14 20-19" stroke="#d8f5b0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="45" cy="19" r="3" fill="#123823" />
    </svg>
  );
}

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
    district: "Zamboanga City",
    contactPerson: "",
    phone: "",
    barangay: "",
    accreditationNo: "",
  });

  const onChange = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const fillDemo = (email, password) => {
    setMode("login");
    setForm((p) => ({ ...p, email, password }));
  };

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
          orgType: "University",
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
    <div className="auth2-shell">
      <div className="auth2-grid">
        <aside className="auth2-story">
          <div className="auth2-story-inner">
            <div className="auth2-brand">
              <BrandMark size={34} />
              <span className="auth2-brand-name">AniVest</span>
              <span className="auth2-brand-tag">Farm-to-institution</span>
            </div>

            <div className="auth2-story-body">
              <p className="auth2-kicker">
                <span className="auth2-kicker-line" />
                Zamboanga City - Sagip Saka
              </p>
              <h1 className="auth2-title">
                Fresh produce,
                <br />
                <em>fairly sourced.</em>
              </h1>
              <p className="auth2-lead">
                One platform for institutional buyers and accredited farmer cooperatives. Post weekly needs,
                compare transparent farmgate quotes, track deliveries, and keep audit-ready receipts.
              </p>

              <ol className="auth2-points">
                <li>
                  <span className="auth2-point-num">01</span>
                  <div>
                    <strong>Verified cooperatives</strong>
                    <p>DA-accredited suppliers with live catalogs and delivery windows.</p>
                  </div>
                </li>
                <li>
                  <span className="auth2-point-num">02</span>
                  <div>
                    <strong>Transparent quotes</strong>
                    <p>Compare farmgate pricing side by side before you confirm an order.</p>
                  </div>
                </li>
                <li>
                  <span className="auth2-point-num">03</span>
                  <div>
                    <strong>Audit-ready records</strong>
                    <p>Compliance-friendly receipts for every delivery and settlement.</p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="auth2-story-foot">
              <div className="auth2-metric">
                <strong>100%</strong>
                <span>DA-accredited</span>
              </div>
              <div className="auth2-metric">
                <strong>30-40%</strong>
                <span>Below wholesale</span>
              </div>
              <div className="auth2-metric">
                <strong>Same-day</strong>
                <span>Audit receipts</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="auth2-access">
          <div className="auth2-access-inner">
            <div className="auth2-tabs" role="tablist" aria-label="Access type">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`auth2-tab ${mode === "login" ? "is-active" : ""}`}
                onClick={() => setMode("login")}
              >
                <LogIn size={15} /> Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={`auth2-tab ${mode === "register" ? "is-active" : ""}`}
                onClick={() => setMode("register")}
              >
                <UserPlus size={15} /> Buyer
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "seller"}
                className={`auth2-tab ${mode === "seller" ? "is-active" : ""}`}
                onClick={() => setMode("seller")}
              >
                <Sprout size={15} /> Sell produce
              </button>
            </div>

            <div className="auth2-head">
              <p className="auth2-eyebrow">
                {mode === "login" ? "Welcome back" : mode === "seller" ? "Cooperative onboarding" : "Buyer registration"}
              </p>
              <h2>
                {mode === "login"
                  ? "Sign in to AniVest"
                  : mode === "seller"
                    ? "Register your cooperative"
                    : "Create your buyer account"}
              </h2>
              <p className="auth2-sub">
                {mode === "login"
                  ? "Use your registered email and password to enter your workspace."
                  : mode === "seller"
                    ? "Cooperative accounts and listings start as Pending Review until accredited by an AniVest admin."
                    : "University accounts start as Pending Verification until approved by an AniVest admin."}
              </p>
            </div>

            {error && <div className="alert-error" role="alert">{error}</div>}

            <form className="auth2-form" onSubmit={submit}>
              {mode !== "login" && (
                <>
                  <div className="auth2-field">
                    <label className="field-label" htmlFor="orgName">
                      {mode === "seller" ? "Cooperative name" : "Organization name"}
                    </label>
                    <input
                      id="orgName"
                      className="input"
                      value={form.orgName}
                      onChange={onChange("orgName")}
                      required
                      placeholder={mode === "seller" ? "e.g., Zamboanga Upland Farmers Co-op" : "e.g., Zamboanga City Medical Center Kitchen"}
                    />
                  </div>

                  {mode === "seller" ? (
                    <div className="auth2-row">
                      <div className="auth2-field">
                        <label className="field-label" htmlFor="barangay">Barangay / Zone</label>
                        <input id="barangay" className="input" value={form.barangay} onChange={onChange("barangay")} placeholder="e.g., Pasonanca" required />
                      </div>
                      <div className="auth2-field">
                        <label className="field-label" htmlFor="accreditationNo">DA Accreditation No.</label>
                        <input id="accreditationNo" className="input" value={form.accreditationNo} onChange={onChange("accreditationNo")} placeholder="Optional" />
                      </div>
                    </div>
                  ) : (
                    <div className="auth2-field">
                      <label className="field-label" htmlFor="district">University / Campus location</label>
                      <input id="district" className="input" value={form.district} onChange={onChange("district")} placeholder="e.g., Baliwasan, Zamboanga City" required />
                    </div>
                  )}

                  <div className="auth2-row">
                    <div className="auth2-field">
                      <label className="field-label" htmlFor="contactPerson">Contact person</label>
                      <input id="contactPerson" className="input" value={form.contactPerson} onChange={onChange("contactPerson")} required />
                    </div>
                    <div className="auth2-field">
                      <label className="field-label" htmlFor="phone">Phone number</label>
                      <input id="phone" className="input" value={form.phone} onChange={onChange("phone")} placeholder="+63 ..." />
                    </div>
                  </div>
                </>
              )}

              <div className="auth2-field">
                <label className="field-label" htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={onChange("email")}
                  required
                  autoComplete="email"
                  placeholder="you@organization.ph"
                />
              </div>

              <div className="auth2-field">
                <label className="field-label" htmlFor="password">Password</label>
                <div className="auth2-pass">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    className="input"
                    value={form.password}
                    onChange={onChange("password")}
                    required
                    minLength={8}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder="Minimum 8 characters"
                  />
                  <button
                    type="button"
                    className="auth2-eye"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="auth2-submit" disabled={loading}>
                {loading ? "Please wait..." : mode === "login" ? "Sign in" : mode === "seller" ? "Register cooperative" : "Create account"}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="auth2-demo">
              <div className="auth2-demo-head">
                <span><BadgeCheck size={13} /> Demo access</span>
                <span className="auth2-demo-hint">click to fill</span>
              </div>
              <div className="auth2-demo-btns">
                <button type="button" className="auth2-demo-btn" onClick={() => fillDemo("admin@anivest.ph", "AniVestAdmin2026!")}>Admin</button>
                <button type="button" className="auth2-demo-btn" onClick={() => fillDemo("buyer@zcmc.gov.ph", "BuyerZcmc2026!")}>Buyer</button>
                <button type="button" className="auth2-demo-btn" onClick={() => fillDemo("seller@anivest.ph", "SellerUpland2026!")}>Seller</button>
              </div>
            </div>

            <p className="auth2-foot">
              <Leaf size={12} /> Secure institutional access - sessions are tied to your AniVest account.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
