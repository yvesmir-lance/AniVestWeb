import { ArrowRight, Trash2 } from "lucide-react";
import { PRODUCE_CATALOG } from "../data/seedData";
import { produceVisual } from "../data/produceVisuals";

export function BasketBar({ cart, onClear, onReview }) {
  const entries = Object.entries(cart || {}).filter(([, qty]) => Number(qty) > 0);
  if (entries.length === 0) return null;

  const totalKg = entries.reduce((sum, [, qty]) => sum + Number(qty), 0);
  const estimate = entries.reduce((sum, [id, qty]) => {
    const item = PRODUCE_CATALOG.find((p) => p.id === id);
    return sum + (item?.farmgateAvg || 0) * Number(qty);
  }, 0);

  return (
    <div className="basket-bar" role="region" aria-label="Basket summary">
      <div className="basket-thumbs" aria-hidden="true">
        {entries.slice(0, 4).map(([id, qty]) => (
          <span key={id} className={`basket-thumb tone-${produceVisual(id).tone}`} title={`${qty} kg`}>
            {produceVisual(id).emoji}
          </span>
        ))}
      </div>
      <div className="basket-info">
        <strong>
          {entries.length} item{entries.length > 1 ? "s" : ""} - {totalKg} kg
        </strong>
        <span>Est. ₱{estimate.toLocaleString()} at average farmgate rates</span>
      </div>
      <div className="basket-actions">
        <button type="button" className="basket-clear" onClick={onClear} aria-label="Clear basket" title="Clear basket">
          <Trash2 size={15} />
        </button>
        <button type="button" className="basket-review" onClick={onReview}>
          Review basket
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
