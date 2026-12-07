import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { PRODUCE_CATALOG } from "../data/seedData";
import { useAniVest } from "../context/AniVestContext";

export function NewRequestModal({ isOpen, onClose, onCreated, initialProduceId = null, initialQuantities = null }) {
  const { createWeeklyRequest } = useAniVest();
  const [title, setTitle] = useState("Weekly Institutional Produce Order");
  const [deliveryWindow, setDeliveryWindow] = useState("Mon 6:00-7:30 AM");
  const [grade, setGrade] = useState("Grade A");
  const [notes, setNotes] = useState("Standard crate packing with delivery weigh-in slip.");
  const [quantities, setQuantities] = useState(() => {
    const preset = Object.entries(initialQuantities || {}).filter(([, qty]) => Number(qty) > 0);
    if (preset.length > 0) {
      return Object.fromEntries(preset.map(([id, qty]) => [id, Number(qty)]));
    }
    const init = {};
    if (initialProduceId) init[initialProduceId] = 60;
    else {
      init.pechay = 50;
      init.tomatoes = 70;
      init.eggplant = 90;
    }
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const summary = useMemo(() => {
    let totalKg = 0;
    let estDirect = 0;
    let estWholesale = 0;
    PRODUCE_CATALOG.forEach((p) => {
      const qty = Number(quantities[p.id] || 0);
      if (qty > 0) {
        totalKg += qty;
        estDirect += qty * p.farmgateAvg;
        estWholesale += qty * p.benchmarkWholesale;
      }
    });
    return { totalKg, estDirect, estWholesale };
  }, [quantities]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const items = PRODUCE_CATALOG.map((p) => ({
      produceId: p.id,
      qtyKg: Number(quantities[p.id] || 0),
    })).filter((i) => i.qtyKg > 0);
    if (!items.length) return;
    setSaving(true);
    setErr("");
    try {
      await createWeeklyRequest({ title, deliveryWindow, grade, notes, items });
      if (onCreated) onCreated();
      else onClose();
    } catch (error) {
      setErr(error.message || "Failed to create request.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="new-req-title">
      <div className="modal-panel">
        <div className="modal-head">
          <div>
            <p className="page-eyebrow">Step 1 - Weekly Bulk Request</p>
            <h2 id="new-req-title">Post Weekly Produce Needs</h2>
          </div>
          <button type="button" className="btn-secondary" onClick={onClose}>
            <X size={16} />
            Close
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          {err && <div className="alert-error">{err}</div>}
          <div>
            <label className="field-label" htmlFor="req-title">Request Title</label>
            <input id="req-title" className="input" style={{ width: "100%" }} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="form-row-2">
            <div>
              <label className="field-label" htmlFor="req-window">Preferred Delivery Window</label>
              <select id="req-window" className="select" style={{ width: "100%" }} value={deliveryWindow} onChange={(e) => setDeliveryWindow(e.target.value)}>
                <option value="Mon 6:00-7:30 AM">Mon 6:00-7:30 AM</option>
                <option value="Tue 6:00-7:30 AM">Tue 6:00-7:30 AM</option>
                <option value="Wed 6:30-8:00 AM">Wed 6:30-8:00 AM</option>
                <option value="Thu 6:00-7:30 AM">Thu 6:00-7:30 AM</option>
                <option value="Fri 6:30-8:00 AM">Fri 6:30-8:00 AM</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="req-grade">Quality Grade</label>
              <select id="req-grade" className="select" style={{ width: "100%" }} value={grade} onChange={(e) => setGrade(e.target.value)}>
                <option value="Grade A">Grade A (Standard institutional)</option>
                <option value="Grade B">Grade B (Kitchen prep / value)</option>
              </select>
            </div>
          </div>

          <div>
            <span className="field-label">Select Produce Quantities (kg)</span>
            <div className="stack-list" style={{ gap: "0.5rem" }}>
              {PRODUCE_CATALOG.map((item) => (
                <div key={item.id} className="list-row" style={{ padding: "0.55rem 0.8rem" }}>
                  <div>
                    <div className="row-title" style={{ fontSize: "0.86rem" }}>{item.name}</div>
                    <div className="row-meta">
                      {item.category} - Avg co-op rate ~₱{item.farmgateAvg}/kg (vs ₱{item.benchmarkWholesale} wholesale)
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <input
                      type="number"
                      min="0"
                      max="2000"
                      step="5"
                      aria-label={`${item.name} quantity in kg`}
                      className="input"
                      style={{ width: "90px", textAlign: "right" }}
                      value={quantities[item.id] ?? 0}
                      onChange={(e) => setQuantities((prev) => ({ ...prev, [item.id]: Math.max(0, Number(e.target.value)) }))}
                    />
                    <span className="row-meta">kg</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="req-notes">Receiving Notes</label>
            <textarea id="req-notes" className="textarea" rows={2} style={{ width: "100%" }} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="list-row" style={{ background: "var(--sage)", borderColor: "var(--line-strong)" }}>
            <div>
              <div className="row-title">Total Basket: {summary.totalKg} kg</div>
              <div className="row-meta">
                Est. direct co-op total ~₱{summary.estDirect.toLocaleString()} (est. ₱{Math.max(0, summary.estWholesale - summary.estDirect).toLocaleString()} below wholesale)
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={summary.totalKg === 0 || saving}>
              <Plus size={16} />
              {saving ? "Publishing..." : "Publish & Get Quotes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
