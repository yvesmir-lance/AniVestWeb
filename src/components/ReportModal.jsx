import { useEffect, useState } from "react";
import { CheckCircle2, Flag, ShieldAlert, X } from "lucide-react";
import { useAniVest } from "../context/AniVestContext";

export const REPORT_REASONS = [
  "Suspected scam or fraud",
  "Fake or misleading listing",
  "Weight, price, or quality mismatch",
  "Delivery not fulfilled",
  "Unsafe or spoiled produce",
  "Harassment or abusive behavior",
  "Other concern",
];

export function ReportModal({ target, onClose }) {
  const { submitReport } = useAniVest();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setReason(REPORT_REASONS[0]);
    setDetails("");
    setErr("");
    setDone(false);
    setSaving(false);
  }, [target?.type, target?.id]);

  if (!target) return null;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr("");
    try {
      await submitReport({
        targetType: target.type,
        targetId: String(target.id),
        targetName: target.name,
        reason,
        details,
      });
      setDone(true);
    } catch (error) {
      setErr(error.message || "Failed to submit report.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="report-title">
      <div className="modal-panel report-panel">
        <div className="modal-head">
          <div>
            <p className="page-eyebrow">Trust &amp; safety</p>
            <h2 id="report-title" style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <Flag size={18} /> Report a concern
            </h2>
          </div>
          <button type="button" className="btn-secondary" onClick={onClose}>
            <X size={16} />
            Close
          </button>
        </div>

        {done ? (
          <div className="report-done">
            <span className="report-done-icon"><CheckCircle2 size={26} /></span>
            <strong>Report submitted</strong>
            <p className="row-meta">
              AniVest Admin will review this report. You&rsquo;ll see it in the platform audit trail. Thank you for
              keeping the marketplace safe.
            </p>
            <button type="button" className="btn-primary" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form className="form-grid" onSubmit={submit}>
            <div className="report-target">
              <ShieldAlert size={16} />
              <div>
                <span className="report-target-label">Reporting</span>
                <strong>{target.name}</strong>
              </div>
            </div>

            {err && <div className="alert-error" role="alert">{err}</div>}

            <div>
              <label className="field-label" htmlFor="report-reason">Reason</label>
              <select
                id="report-reason"
                className="select"
                style={{ width: "100%" }}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="report-details">What happened?</label>
              <textarea
                id="report-details"
                className="textarea"
                rows={4}
                style={{ width: "100%" }}
                value={details}
                maxLength={1000}
                placeholder="Share dates, order numbers, and any evidence the admin team should check."
                onChange={(e) => setDetails(e.target.value)}
              />
              <p className="row-meta" style={{ marginTop: "0.25rem" }}>{details.length}/1000 characters</p>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
              <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-danger" disabled={saving}>
                <Flag size={15} /> {saving ? "Submitting..." : "Submit report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
