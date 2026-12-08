import { useMemo, useState } from "react";
import { Building2, CheckCircle2, FileText, Shield, Store, Trash2, UserPlus, X } from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";
import { OfficialReceiptModal } from "../../components/OfficialReceiptModal";

export function AdminBuyers() {
  const { adminUsers, orders, cooperatives, updateUserStatus, createManagedUser, deleteManagedUser, user } = useAniVest();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "user",
    orgName: "",
    orgType: "Public Institution",
    district: "Zamboanga City",
    contactPerson: "",
    phone: "",
    status: "Verified",
    coopId: "",
  });

  const auditOrders = orders.filter((o) => o.receiptStatus === "Audit Ready");
  const buyers = useMemo(() => adminUsers.filter((u) => u.role === "user"), [adminUsers]);
  const admins = useMemo(() => adminUsers.filter((u) => u.role === "admin"), [adminUsers]);
  const sellers = useMemo(() => adminUsers.filter((u) => u.role === "seller"), [adminUsers]);
  const coopName = (id) => cooperatives.find((c) => c.id === id)?.name || "No co-op linked";

  const onChange = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy("add");
    setErr("");
    try {
      await createManagedUser(form);
      setShowAdd(false);
      setForm({ email: "", password: "", role: "user", orgName: "", orgType: "Public Institution", district: "Zamboanga City", contactPerson: "", phone: "", status: "Verified", coopId: "" });
    } catch (error) {
      setErr(error.message || "Failed to create account.");
    } finally {
      setBusy("");
    }
  };

  const setStatus = async (id, status) => {
    setBusy(`${id}-${status}`);
    try { await updateUserStatus(id, status); } finally { setBusy(""); }
  };

  const spendFor = (id) => orders.filter((o) => o.userId === id).reduce((s, o) => s + Number(o.totalPhp || 0), 0);
  const countFor = (id) => orders.filter((o) => o.userId === id).length;

  const UserRow = ({ u }) => (
    <div className="list-row">
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          {u.avatar_url && <img src={u.avatar_url} alt="" className="mini-avatar" />}
          {u.role === "admin" ? <Shield size={16} color="var(--leaf-strong)" /> : u.role === "seller" ? <Store size={16} color="var(--leaf-strong)" /> : <Building2 size={16} color="var(--leaf-strong)" />}
          <span className="row-title">{u.org_name}</span>
          <span className={`badge ${u.status === "Verified" ? "badge-green" : u.status === "Suspended" ? "badge-red" : "badge-amber"}`}>{u.status}</span>
          <span className="badge" style={{ background: "var(--cream)", border: "1px solid var(--line)" }}>{u.role}</span>
          {u.id === user.id && <span className="badge badge-lime">You</span>}
        </div>
        <div className="row-meta">
          {u.org_type} - {u.district} - {u.contact_person} ({u.email}{u.phone ? `, ${u.phone}` : ""})
          {u.role === "user" ? ` - ${countFor(u.id)} orders (₱${spendFor(u.id).toLocaleString()})` : u.role === "seller" ? ` - ${coopName(u.coop_id)}` : ""}
        </div>
      </div>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        {u.status !== "Verified" && (
          <button type="button" className="btn-primary" disabled={busy === `${u.id}-Verified`} onClick={() => setStatus(u.id, "Verified")}>
            <CheckCircle2 size={14} /> {busy === `${u.id}-Verified` ? "Saving..." : "Verify"}
          </button>
        )}
        {u.status !== "Suspended" && u.id !== user.id && (
          <button type="button" className="btn-danger-outline" disabled={busy === `${u.id}-Suspended`} onClick={() => setStatus(u.id, "Suspended")}>
            Suspend
          </button>
        )}
        {u.status === "Suspended" && (
          <button type="button" className="btn-secondary" disabled={busy === `${u.id}-Pending Verification`} onClick={() => setStatus(u.id, "Pending Verification")}>
            Move to Pending
          </button>
        )}
        {u.id !== user.id && countFor(u.id) === 0 && (
          <button type="button" className="btn-danger-outline" disabled={busy === `${u.id}-delete`} onClick={async () => { if (!window.confirm(`Delete account ${u.email}?`)) return; setBusy(`${u.id}-delete`); try { await deleteManagedUser(u.id); } catch (error) { setErr(error.message || "Failed to delete account."); } finally { setBusy(""); } }}>
            <Trash2 size={14} /> Delete
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Admin Side - Accounts &amp; Audit Archive</p>
          <h1>Accounts &amp; Compliance</h1>
          <p className="page-subtitle">Verify buyer accounts, manage admin access, and inspect archived official receipts.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowAdd(true)}>
          <UserPlus size={16} /> Create Account
        </button>
      </div>

      <section className="card" style={{ marginBottom: "1.2rem" }}>
        <div className="card-head">
          <h2>Institutional Buyer Accounts</h2>
          <span className="badge badge-green">{buyers.length} buyers</span>
        </div>
        <div className="stack-list">
          {buyers.map((u) => <UserRow key={u.id} u={u} />)}
          {buyers.length === 0 && <p className="row-meta">No buyer accounts yet.</p>}
        </div>
      </section>

      <section className="card" style={{ marginBottom: "1.2rem" }}>
        <div className="card-head">
          <h2>Cooperative Seller Accounts</h2>
          <span className="badge badge-lime">{sellers.length} sellers</span>
        </div>
        <div className="stack-list">
          {sellers.map((u) => <UserRow key={u.id} u={u} />)}
          {sellers.length === 0 && <p className="row-meta">No cooperative seller accounts yet.</p>}
        </div>
      </section>

      <section className="card" style={{ marginBottom: "1.2rem" }}>
        <div className="card-head">
          <h2>Administrator Accounts</h2>
          <span className="badge badge-lime">{admins.length} admins</span>
        </div>
        <div className="stack-list">
          {admins.map((u) => <UserRow key={u.id} u={u} />)}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Archived Sagip Saka Official Receipts</h2>
          <span className="badge badge-lime">{auditOrders.length} audit-ready</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>OR Number</th>
                <th>Order</th>
                <th>Buyer</th>
                <th>Cooperative</th>
                <th>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {auditOrders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.receiptNo}</strong></td>
                  <td>{order.id}</td>
                  <td>{order.buyerName}</td>
                  <td>{order.coopName}</td>
                  <td>₱{Number(order.totalPhp).toLocaleString()}</td>
                  <td style={{ textAlign: "right" }}>
                    <button type="button" className="btn-secondary" style={{ padding: "0.3rem 0.65rem", fontSize: "0.75rem" }} onClick={() => setSelectedOrder(order)}>
                      <FileText size={13} /> Open Packet
                    </button>
                  </td>
                </tr>
              ))}
              {auditOrders.length === 0 && (
                <tr><td colSpan="6" className="row-meta">No audit-ready receipts yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showAdd && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-user-title">
          <div className="modal-panel">
            <div className="modal-head">
              <div>
                <p className="page-eyebrow">Admin</p>
                <h2 id="add-user-title">Create account</h2>
              </div>
              <button type="button" className="btn-secondary" onClick={() => setShowAdd(false)}><X size={15} /> Close</button>
            </div>
            {err && <div className="alert-error" style={{ marginBottom: "0.8rem" }}>{err}</div>}
            <form className="form-grid" onSubmit={submit}>
              <div className="form-row-2">
                <div>
                  <label className="field-label" htmlFor="u-role">Role</label>
                  <select id="u-role" className="select" style={{ width: "100%" }} value={form.role} onChange={onChange("role")}>
                    <option value="user">Buyer (user)</option>
                    <option value="seller">Cooperative Seller</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="u-status">Initial status</label>
                  <select id="u-status" className="select" style={{ width: "100%" }} value={form.status} onChange={onChange("status")}>
                    <option value="Verified">Verified</option>
                    <option value="Pending Verification">Pending Verification</option>
                  </select>
                </div>
              </div>
              {form.role === "seller" && (
                <div>
                  <label className="field-label" htmlFor="u-coop">Linked cooperative</label>
                  <select id="u-coop" className="select" style={{ width: "100%" }} value={form.coopId} onChange={onChange("coopId")}>
                    <option value="">Select a cooperative...</option>
                    {cooperatives.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.status})</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="field-label" htmlFor="u-org">Organization / display name</label>
                <input id="u-org" className="input" style={{ width: "100%" }} value={form.orgName} onChange={onChange("orgName")} required />
              </div>
              <div className="form-row-2">
                <div>
                  <label className="field-label" htmlFor="u-type">Organization type</label>
                  <input id="u-type" className="input" style={{ width: "100%" }} value={form.orgType} onChange={onChange("orgType")} />
                </div>
                <div>
                  <label className="field-label" htmlFor="u-district">District</label>
                  <input id="u-district" className="input" style={{ width: "100%" }} value={form.district} onChange={onChange("district")} />
                </div>
              </div>
              <div className="form-row-2">
                <div>
                  <label className="field-label" htmlFor="u-contact">Contact person</label>
                  <input id="u-contact" className="input" style={{ width: "100%" }} value={form.contactPerson} onChange={onChange("contactPerson")} required />
                </div>
                <div>
                  <label className="field-label" htmlFor="u-phone">Phone</label>
                  <input id="u-phone" className="input" style={{ width: "100%" }} value={form.phone} onChange={onChange("phone")} />
                </div>
              </div>
              <div className="form-row-2">
                <div>
                  <label className="field-label" htmlFor="u-email">Email</label>
                  <input id="u-email" type="email" className="input" style={{ width: "100%" }} value={form.email} onChange={onChange("email")} required />
                </div>
                <div>
                  <label className="field-label" htmlFor="u-pass">Temporary password</label>
                  <input id="u-pass" type="password" className="input" style={{ width: "100%" }} value={form.password} onChange={onChange("password")} minLength={8} required />
                  <p className="row-meta" style={{ marginTop: "0.3rem" }}>Min 8 characters.</p>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="btn-primary" disabled={busy === "add"}>{busy === "add" ? "Creating..." : "Create account"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <OfficialReceiptModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
