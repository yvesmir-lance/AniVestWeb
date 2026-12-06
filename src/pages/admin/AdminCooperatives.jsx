import { useState } from "react";
import { Plus, ShieldCheck, X } from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";

export function AdminCooperatives() {
  const { cooperatives, updateCoopStatus, addCooperative } = useAniVest();
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [busy, setBusy] = useState("");
  const [form, setForm] = useState({
    name: "",
    barangay: "",
    accreditationNo: "",
    memberCount: 40,
    deliveryWindow: "6:00 – 7:30 AM",
    status: "Accredited",
  });

  const filtered = cooperatives.filter((c) => (statusFilter === "All" ? true : c.status === statusFilter));

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.barangay.trim()) return;
    setBusy("add");
    try {
      await addCooperative(form);
      setForm({ name: "", barangay: "", accreditationNo: "", memberCount: 40, deliveryWindow: "6:00 – 7:30 AM", status: "Accredited" });
      setShowAddModal(false);
    } finally {
      setBusy("");
    }
  };

  const setStatus = async (id, status) => {
    setBusy(`${id}-${status}`);
    try { await updateCoopStatus(id, status); } finally { setBusy(""); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Admin Side · Supplier Accreditation</p>
          <h1>Cooperatives &amp; Verification</h1>
          <p className="page-subtitle">
            Approve DA-accredited cooperatives to make them immediately visible and quotable to buyer accounts.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={16} />
          Add Cooperative
        </button>
      </div>

      <div className="filter-bar">
        {["All", "Accredited", "Pending Review", "Suspended"].map((tab) => (
          <button key={tab} type="button" className={statusFilter === tab ? "btn-primary" : "btn-secondary"} onClick={() => setStatusFilter(tab)}>
            {tab}
          </button>
        ))}
      </div>

      <div className="stack-list">
        {filtered.map((coop) => (
          <article key={coop.id} className="card">
            <div className="card-head" style={{ flexWrap: "wrap" }}>
              <div>
                <div className="row-title" style={{ fontSize: "1.06rem" }}>{coop.name}</div>
                <div className="row-meta">
                  {coop.barangay} · {coop.memberCount} farmers · {coop.accreditationNo} · Window: {coop.deliveryWindow}
                </div>
              </div>
              <span className={`badge ${coop.status === "Accredited" ? "badge-green" : coop.status === "Pending Review" ? "badge-amber" : "badge-red"}`}>
                <ShieldCheck size={13} />
                {coop.status}
              </span>
            </div>

            <p className="row-meta" style={{ marginBottom: "0.9rem" }}>{coop.notes}</p>

            <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
              {coop.status !== "Accredited" && (
                <button type="button" className="btn-primary" disabled={busy === `${coop.id}-Accredited`} onClick={() => setStatus(coop.id, "Accredited")}>
                  {busy === `${coop.id}-Accredited` ? "Saving..." : "Approve & Accredit"}
                </button>
              )}
              {coop.status === "Accredited" && (
                <button type="button" className="btn-danger-outline" disabled={busy === `${coop.id}-Suspended`} onClick={() => setStatus(coop.id, "Suspended")}>
                  Suspend Listing
                </button>
              )}
              {coop.status === "Suspended" && (
                <button type="button" className="btn-secondary" disabled={busy === `${coop.id}-Pending Review`} onClick={() => setStatus(coop.id, "Pending Review")}>
                  Move to Review
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {showAddModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-coop-title">
          <div className="modal-panel">
            <div className="modal-head">
              <div>
                <p className="page-eyebrow">Admin Onboarding</p>
                <h2 id="add-coop-title">Add Farmer Cooperative</h2>
              </div>
              <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                <X size={15} />
                Close
              </button>
            </div>

            <form className="form-grid" onSubmit={handleAddSubmit}>
              <div>
                <label className="field-label" htmlFor="coop-name">Cooperative Name</label>
                <input id="coop-name" className="input" style={{ width: "100%" }} placeholder="e.g., Zamboanga Highland Produce Co-op" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-row-2">
                <div>
                  <label className="field-label" htmlFor="coop-barangay">Barangay / Zone</label>
                  <input id="coop-barangay" className="input" style={{ width: "100%" }} placeholder="e.g., Culianan Zone" value={form.barangay} onChange={(e) => setForm({ ...form, barangay: e.target.value })} required />
                </div>
                <div>
                  <label className="field-label" htmlFor="coop-acc">DA Accreditation No.</label>
                  <input id="coop-acc" className="input" style={{ width: "100%" }} placeholder="DA-R9-2026-0412" value={form.accreditationNo} onChange={(e) => setForm({ ...form, accreditationNo: e.target.value })} />
                </div>
              </div>
              <div className="form-row-2">
                <div>
                  <label className="field-label" htmlFor="coop-members">Member Farmers</label>
                  <input id="coop-members" type="number" min="5" className="input" style={{ width: "100%" }} value={form.memberCount} onChange={(e) => setForm({ ...form, memberCount: e.target.value })} />
                </div>
                <div>
                  <label className="field-label" htmlFor="coop-status">Initial Status</label>
                  <select id="coop-status" className="select" style={{ width: "100%" }} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="Accredited">Accredited (Publish immediately)</option>
                    <option value="Pending Review">Pending Review</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="btn-primary" disabled={busy === "add"}>
                  <Plus size={15} />
                  {busy === "add" ? "Saving..." : "Save Cooperative"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
