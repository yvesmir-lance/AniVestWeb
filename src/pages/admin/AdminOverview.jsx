import { ArrowRight, Building2, CheckCircle2, Clock, FileCheck2, ShieldCheck, TrendingUp } from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";

export function AdminOverview({ onNavigate }) {
  const { orders, cooperatives, adminUsers, activities, updateCoopStatus, updateUserStatus } = useAniVest();

  const totalVolumePhp = orders.reduce((sum, o) => sum + Number(o.totalPhp || 0), 0);
  const totalVolumeKg = orders.reduce((sum, o) => sum + Number(o.totalKg || 0), 0);
  const accreditedCount = cooperatives.filter((c) => c.status === "Accredited").length;
  const pendingCoops = cooperatives.filter((c) => c.status === "Pending Review");
  const pendingBuyers = adminUsers.filter((u) => u.role === "user" && u.status === "Pending Verification");
  const auditReadyCount = orders.filter((o) => o.receiptStatus === "Audit Ready").length;

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Admin Side - Operations &amp; Compliance</p>
          <h1>AniVest Platform Command</h1>
          <p className="page-subtitle">
            Verify DA-accredited cooperatives, manage buyer accounts, monitor fulfillment, and keep Sagip Saka audit records complete.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => onNavigate("orders")}>
          Manage Orders <ArrowRight size={15} />
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><TrendingUp size={17} /></span>
            <div className="kpi-label">Total Order Volume</div>
          </div>
          <div className="kpi-value">₱{totalVolumePhp.toLocaleString()}</div>
          <div className="kpi-hint">{totalVolumeKg.toLocaleString()} kg across {orders.length} orders</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><ShieldCheck size={17} /></span>
            <div className="kpi-label">Accredited Cooperatives</div>
          </div>
          <div className="kpi-value">{accreditedCount}</div>
          <div className="kpi-hint">{pendingCoops.length} pending verification</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><Building2 size={17} /></span>
            <div className="kpi-label">Registered Accounts</div>
          </div>
          <div className="kpi-value">{adminUsers.length}</div>
          <div className="kpi-hint">{pendingBuyers.length} buyer accounts awaiting approval</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-icon"><FileCheck2 size={17} /></span>
            <div className="kpi-label">Audit-Ready Receipts</div>
          </div>
          <div className="kpi-value">{auditReadyCount}/{orders.length}</div>
          <div className="kpi-hint">Sagip Saka compliance archive</div>
        </div>
      </div>

      <div className="panel-grid">
        <section className="card">
          <div className="card-head">
            <h2>Verification Queue</h2>
            <button type="button" className="btn-secondary" onClick={() => onNavigate("coops")}>
              All co-ops <ArrowRight size={14} />
            </button>
          </div>

          {pendingCoops.length === 0 && pendingBuyers.length === 0 ? (
            <div className="list-row">
              <div>
                <div className="row-title">Verification queue is clear</div>
                <div className="row-meta">All cooperatives and buyer accounts are verified.</div>
              </div>
              <span className="badge badge-green"><CheckCircle2 size={13} /> Up to date</span>
            </div>
          ) : (
            <div className="stack-list">
              {pendingCoops.map((coop) => (
                <div key={coop.id} className="list-row">
                  <div>
                    <div className="row-title">{coop.name}</div>
                    <div className="row-meta">Cooperative - {coop.barangay} - {coop.accreditationNo}</div>
                  </div>
                  <button type="button" className="btn-primary" onClick={() => updateCoopStatus(coop.id, "Accredited")}>
                    <ShieldCheck size={15} />
                    Approve &amp; Accredit
                  </button>
                </div>
              ))}

              {pendingBuyers.map((buyer) => (
                <div key={buyer.id} className="list-row">
                  <div>
                    <div className="row-title">{buyer.org_name}</div>
                    <div className="row-meta">Buyer - {buyer.org_type} - {buyer.email}</div>
                  </div>
                  <button type="button" className="btn-primary" onClick={() => updateUserStatus(buyer.id, "Verified")}>
                    <CheckCircle2 size={15} />
                    Verify Buyer
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-dark">
          <div className="card-head">
            <h2>Recent Audit &amp; Activity Log</h2>
            <span className="badge badge-lime">Live DB</span>
          </div>
          <div className="stack-list">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="list-row-dark">
                <div>
                  <div className="row-title" style={{ fontSize: "0.88rem" }}>{act.actor}</div>
                  <div className="row-meta">{act.action}</div>
                </div>
                <span className="row-meta" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <Clock size={12} />
                  {act.time}
                </span>
              </div>
            ))}
            {activities.length === 0 && <p className="row-meta" style={{ color: "rgba(246,248,239,.72)" }}>No activity yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
