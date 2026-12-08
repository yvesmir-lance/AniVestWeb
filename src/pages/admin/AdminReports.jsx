import { useMemo, useState } from "react";
import { CheckCircle2, Eye, Flag, Receipt, Save, ShieldAlert, Store, User, XCircle } from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";

const STATUS_FILTERS = ["All", "Open", "Reviewing", "Resolved", "Dismissed"];

const STATUS_CLASS = {
  Open: "badge-amber",
  Reviewing: "badge-lime",
  Resolved: "badge-green",
  Dismissed: "badge-red",
};

const TARGET_META = {
  cooperative: { icon: Store, label: "Cooperative" },
  user: { icon: User, label: "Account" },
  order: { icon: Receipt, label: "Order" },
};

export function AdminReports() {
  const { reports, updateReportStatus } = useAniVest();
  const [filter, setFilter] = useState("All");
  const [busy, setBusy] = useState("");
  const [notes, setNotes] = useState({});

  const counts = useMemo(() => {
    const base = { All: reports.length };
    STATUS_FILTERS.slice(1).forEach((status) => {
      base[status] = reports.filter((r) => r.status === status).length;
    });
    return base;
  }, [reports]);

  const visible = filter === "All" ? reports : reports.filter((r) => r.status === filter);
  const openCount = counts.Open || 0;

  const setStatus = async (id, status) => {
    setBusy(`${id}-${status}`);
    try {
      await updateReportStatus(id, { status });
    } finally {
      setBusy("");
    }
  };

  const saveNote = async (report) => {
    setBusy(`${report.id}-note`);
    try {
      await updateReportStatus(report.id, { adminNote: notes[report.id] ?? report.adminNote ?? "" });
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Trust &amp; Safety</p>
          <h1>Reports &amp; Flags</h1>
          <p className="page-subtitle">
            Review scam, listing, delivery, and conduct reports from buyers and cooperative sellers.
          </p>
        </div>
        <span className={`badge ${openCount > 0 ? "badge-amber" : "badge-green"}`}>
          <Flag size={13} />
          {openCount} open
        </span>
      </div>

      <div className="order-status-tabs">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={`category-chip ${filter === status ? "is-active" : ""}`}
            onClick={() => setFilter(status)}
          >
            {status}
            <span className="chip-count">{counts[status] || 0}</span>
          </button>
        ))}
        <span className="section-count">{visible.length} shown</span>
      </div>

      <div className="stack-list">
        {visible.map((report) => {
          const meta = TARGET_META[report.targetType] || TARGET_META.user;
          const TargetIcon = meta.icon;
          const noteValue = notes[report.id] ?? report.adminNote ?? "";
          return (
            <article key={report.id} className="card report-card">
              <div className="report-card-top">
                <div className="report-card-target">
                  <span className="report-card-icon"><TargetIcon size={16} /></span>
                  <div>
                    <span className="row-meta">{meta.label} report #{report.id}</span>
                    <div className="row-title">{report.targetName}</div>
                  </div>
                </div>
                <span className={`badge ${STATUS_CLASS[report.status] || "badge-amber"}`}>
                  <ShieldAlert size={12} />
                  {report.status}
                </span>
              </div>

              <div className="report-reason">{report.reason}</div>
              {report.details && <p className="report-details">{report.details}</p>}

              <div className="row-meta report-meta">
                Filed by <strong>{report.reporterName}</strong> ({report.reporterRole}) on{" "}
                {new Date(report.createdAt).toLocaleString("en-PH", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </div>

              <div className="report-note">
                <label className="field-label" htmlFor={`note-${report.id}`}>Admin note</label>
                <textarea
                  id={`note-${report.id}`}
                  className="textarea"
                  rows={2}
                  value={noteValue}
                  maxLength={1000}
                  placeholder="Record verification steps, evidence checked, or resolution."
                  onChange={(e) => setNotes((prev) => ({ ...prev, [report.id]: e.target.value }))}
                />
                <div className="report-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={busy === `${report.id}-note`}
                    onClick={() => saveNote(report)}
                  >
                    <Save size={14} /> {busy === `${report.id}-note` ? "Saving..." : "Save note"}
                  </button>
                  <div className="report-status-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={report.status === "Reviewing" || busy === `${report.id}-Reviewing`}
                      onClick={() => setStatus(report.id, "Reviewing")}
                    >
                      <Eye size={14} /> Reviewing
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={report.status === "Resolved" || busy === `${report.id}-Resolved`}
                      onClick={() => setStatus(report.id, "Resolved")}
                    >
                      <CheckCircle2 size={14} /> Resolve
                    </button>
                    <button
                      type="button"
                      className="btn-danger-outline"
                      disabled={report.status === "Dismissed" || busy === `${report.id}-Dismissed`}
                      onClick={() => setStatus(report.id, "Dismissed")}
                    >
                      <XCircle size={14} /> Dismiss
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
        {visible.length === 0 && (
          <div className="card empty-report">
            <ShieldAlert size={24} />
            <strong>{reports.length === 0 ? "No reports yet" : "Nothing in this view"}</strong>
            <p className="row-meta">
              {reports.length === 0
                ? "When buyers or sellers flag a concern, it will appear here for review."
                : "Try another status filter to see other reports."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
