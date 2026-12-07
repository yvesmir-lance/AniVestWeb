import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LogIn, Sprout, UserPlus } from "lucide-react";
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
    <div className="auth3">
      <header className="auth3-top">
        <div className="auth3-brand">
          <BrandMark size={32} />
          <span>AniVest</span>
        </div>
        <span className="auth3-top-note">Farm-to-institution sourcing</span>
      </header>

      <main className="auth3-center">
        <section className="auth3-card">
          <div className="auth3-head">
            <h1>
              {mode === "login"
                ? "Welcome back"
                : mode === "seller"
                  ? "Register your cooperative"
                  : "Create your buyer account"}
            </h1>
            <p>
              {mode === "login"
                ? "Sign in to your AniVest workspace."
                : mode === "seller"
                  ? "Accounts start as Pending Review until accredited."
                  : "Accounts start as Pending Verification until approved."}
            </p>
          </div>

          <div className="auth3-tabs" role="tablist" aria-label="Access type">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth3-tab ${mode === "login" ? "is-active" : ""}`}
              onClick={() => setMode("login")}
            >
              <LogIn size={15} /> Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`auth3-tab ${mode === "register" ? "is-active" : ""}`}
              onClick={() => setMode("register")}
            >
              <UserPlus size={15} /> Buyer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "seller"}
              className={`auth3-tab ${mode === "seller" ? "is-active" : ""}`}
              onClick={() => setMode("seller")}
            >
              <Sprout size={15} /> Seller
            </button>
          </div>

          {error && <div className="alert-error" role="alert">{error}</div>}

          <form className="auth3-form" onSubmit={submit}>
            {mode !== "login" && (
              <>
                <div className="auth3-field">
                  <label className="field-label" htmlFor="orgName">
                    {mode === "seller" ? "Cooperative name" : "Organization name"}
                  </label>
                  <input
                    id="orgName"
                    className="input"
                    value={form.orgName}
                    onChange={onChange("orgName")}
                    required
                    placeholder={mode === "seller" ? "Zamboanga Upland Farmers Co-op" : "Zamboanga City Medical Center Kitchen"}
                  />
                </div>

                {mode === "seller" ? (
                  <div className="auth3-row">
                    <div className="auth3-field">
                      <label className="field-label" htmlFor="barangay">Barangay / Zone</label>
                      <input id="barangay" className="input" value={form.barangay} onChange={onChange("barangay")} placeholder="e.g., Pasonanca" required />
                    </div>
                    <div className="auth3-field">
                      <label className="field-label" htmlFor="accreditationNo">DA Accreditation No.</label>
                      <input id="accreditationNo" className="input" value={form.accreditationNo} onChange={onChange("accreditationNo")} placeholder="Optional" />
                    </div>
                  </div>
                ) : (
                  <div className="auth3-field">
                    <label className="field-label" htmlFor="district">University / Campus location</label>
                    <input id="district" className="input" value={form.district} onChange={onChange("district")} placeholder="e.g., Baliwasan, Zamboanga City" required />
                  </div>
                )}

                <div className="auth3-row">
                  <div className="auth3-field">
                    <label className="field-label" htmlFor="contactPerson">Contact person</label>
                    <input id="contactPerson" className="input" value={form.contactPerson} onChange={onChange("contactPerson")} required />
                  </div>
                  <div className="auth3-field">
                    <label className="field-label" htmlFor="phone">Phone number</label>
                    <input id="phone" className="input" value={form.phone} onChange={onChange("phone")} placeholder="+63 ..." />
                  </div>
                </div>
              </>
            )}

            <div className="auth3-field">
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

            <div className="auth3-field">
              <label className="field-label" htmlFor="password">Password</label>
              <div className="auth3-pass">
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
                  className="auth3-eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth3-submit" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Sign in" : mode === "seller" ? "Register cooperative" : "Create account"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        </section>
      </main>

      <footer className="auth3-foot">
        <span className="auth3-foot-note">Demo access</span>
        <button type="button" className="auth3-link" onClick={() => fillDemo("admin@anivest.ph", "AniVestAdmin2026!")}>Admin</button>
        <span className="auth3-dot" aria-hidden="true" />
        <button type="button" className="auth3-link" onClick={() => fillDemo("buyer@zcmc.gov.ph", "BuyerZcmc2026!")}>Buyer</button>
        <span className="auth3-dot" aria-hidden="true" />
        <button type="button" className="auth3-link" onClick={() => fillDemo("seller@anivest.ph", "SellerUpland2026!")}>Seller</button>
      </footer>
    </div>
  );
}
