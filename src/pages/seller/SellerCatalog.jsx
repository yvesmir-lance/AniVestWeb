import { useEffect, useMemo, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { PRODUCE_CATALOG } from "../../data/seedData";
import { produceVisual } from "../../data/produceVisuals";
import { useAniVest } from "../../context/AniVestContext";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WINDOWS = ["5:45-7:00 AM", "6:00-7:30 AM", "6:30-8:00 AM", "7:00-8:30 AM"];

export function SellerCatalog() {
  const { cooperatives, updateSellerCatalog } = useAniVest();
  const coop = cooperatives[0];
  const catalogKey = JSON.stringify(coop?.catalog || []);

  const [rows, setRows] = useState([]);
  const [days, setDays] = useState([]);
  const [deliveryWindow, setDeliveryWindow] = useState("6:00-7:30 AM");
  const [notes, setNotes] = useState("");
  const [addId, setAddId] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!coop) return;
    setRows((coop.catalog || []).map((c) => ({ ...c })));
    setDays(coop.deliveryDays || []);
    setDeliveryWindow(coop.deliveryWindow || "6:00-7:30 AM");
    setNotes(coop.notes || "");
  }, [coop?.id, catalogKey]);

  const availableProduce = useMemo(
    () => PRODUCE_CATALOG.filter((p) => !rows.some((r) => r.produceId === p.id)),
    [rows]
  );

  const nameFor = (id) => PRODUCE_CATALOG.find((p) => p.id === id)?.name || id;

  const addRow = () => {
    if (!addId) return;
    const ref = PRODUCE_CATALOG.find((p) => p.id === addId);
    setRows((prev) => [
      ...prev,
      { produceId: addId, pricePerKg: ref ? ref.farmgateAvg : 40, availableKg: 100, grade: "Grade A" },
    ]);
    setAddId("");
    setMsg("");
  };

  const updateRow = (id, key, value) =>
    setRows((prev) =>
      prev.map((r) => (r.produceId === id ? { ...r, [key]: Math.max(0, Number(value) || 0) } : r))
    );

  const removeRow = (id) => {
    setRows((prev) => prev.filter((r) => r.produceId !== id));
    setMsg("");
  };

  const toggleDay = (day) =>
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      await updateSellerCatalog({ catalog: rows, deliveryDays: days, deliveryWindow, notes });
      setMsg("Catalog and delivery schedule saved. Buyers will see the updated farmgate rates.");
    } catch (error) {
      setErr(error.message || "Failed to save catalog.");
    } finally {
      setSaving(false);
    }
  };

  if (!coop) {
    return (
      <div className="card">
        <p className="row-meta">No cooperative profile is linked to this account yet. Contact AniVest Admin.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Seller - Farmgate Storefront</p>
          <h1>My Produce Catalog</h1>
          <p className="page-subtitle">
            Set your farmgate price per kilo and available stock. These rates feed the transparent quotes buyers compare.
          </p>
        </div>
      </div>

      {msg && <div className="alert-success" role="status" style={{ marginBottom: "1rem" }}>{msg}</div>}
      {err && <div className="alert-error" role="alert" style={{ marginBottom: "1rem" }}>{err}</div>}

      <form onSubmit={save}>
        <section className="card" style={{ marginBottom: "1.2rem" }}>
          <div className="section-head">
            <div>
              <p className="page-eyebrow">Storefront products</p>
              <h2>Your produce listings</h2>
            </div>
            <span className="badge badge-lime">{rows.length} live</span>
          </div>

          <div className="seller-products">
            {rows.map((row) => {
              const product = PRODUCE_CATALOG.find((p) => p.id === row.produceId);
              const visual = produceVisual(row.produceId);
              return (
                <article key={row.produceId} className="seller-product-card">
                  <div className={`sp-media tone-${visual.tone}`}>
                    <span className="product-emoji" aria-hidden="true">{visual.emoji}</span>
                    <span className="product-badge">{row.grade}</span>
                  </div>
                  <div className="sp-body">
                    <div className="sp-top">
                      <div>
                        <span className="product-cat">{product?.category}</span>
                        <h3 className="product-name">{nameFor(row.produceId)}</h3>
                      </div>
                      <button
                        type="button"
                        className="btn-danger-outline btn-icon"
                        onClick={() => removeRow(row.produceId)}
                        aria-label={`Remove ${nameFor(row.produceId)}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="sp-fields">
                      <label className="sp-field">
                        <span>Price / kg</span>
                        <input
                          type="number"
                          min="1"
                          className="input input-compact"
                          value={row.pricePerKg}
                          onChange={(e) => updateRow(row.produceId, "pricePerKg", e.target.value)}
                          aria-label={`${nameFor(row.produceId)} price per kg`}
                        />
                      </label>
                      <label className="sp-field">
                        <span>Available kg</span>
                        <input
                          type="number"
                          min="0"
                          step="5"
                          className="input input-compact"
                          value={row.availableKg}
                          onChange={(e) => updateRow(row.produceId, "availableKg", e.target.value)}
                          aria-label={`${nameFor(row.produceId)} available kg`}
                        />
                      </label>
                    </div>
                    <label className="sp-field">
                      <span>Grade</span>
                      <select
                        className="select select-compact"
                        value={row.grade}
                        onChange={(e) => setRows((prev) => prev.map((r) => (r.produceId === row.produceId ? { ...r, grade: e.target.value } : r)))}
                        aria-label={`${nameFor(row.produceId)} grade`}
                      >
                        <option>Grade A</option>
                        <option>Grade B</option>
                      </select>
                    </label>
                  </div>
                </article>
              );
            })}

            <div className="seller-add-card">
              <span className="seller-add-icon"><Plus size={22} /></span>
              <strong>Add a product</strong>
              <p className="row-meta">List a new produce line at your farmgate rate.</p>
              <select className="select" value={addId} onChange={(e) => setAddId(e.target.value)} aria-label="Choose produce to add">
                <option value="">Choose produce...</option>
                {availableProduce.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (avg ₱{p.farmgateAvg}/kg)</option>
                ))}
              </select>
              <button type="button" className="btn-secondary" onClick={addRow} disabled={!addId}>
                <Plus size={15} /> Add line
              </button>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Delivery Schedule &amp; Notes</h2>
          </div>

          <div className="form-grid">
            <div>
              <span className="field-label">Delivery days</span>
              <div className="day-toggle-row">
                {DAYS.map((day) => (
                  <button
                    key={day}
                    type="button"
                    className={`day-toggle ${days.includes(day) ? "is-on" : ""}`}
                    onClick={() => toggleDay(day)}
                    aria-pressed={days.includes(day)}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row-2">
              <div>
                <label className="field-label" htmlFor="seller-window">Delivery window</label>
                <select id="seller-window" className="select" style={{ width: "100%" }} value={deliveryWindow} onChange={(e) => setDeliveryWindow(e.target.value)}>
                  {WINDOWS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="seller-members">Member farmers</label>
                <input id="seller-members" className="input" style={{ width: "100%" }} value={coop.memberCount} readOnly disabled />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="seller-notes">Notes for buyers</label>
              <textarea
                id="seller-notes"
                className="textarea"
                rows={3}
                style={{ width: "100%" }}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Harvest, packing, and compliance notes visible to buyers."
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="submit" className="btn-primary" disabled={saving}>
                <Save size={15} /> {saving ? "Saving..." : "Save catalog"}
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
