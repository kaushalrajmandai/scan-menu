import { formatRupees } from "../lib/format.js";

/**
 * CustomerMenuItem — one dish as a diner sees it.
 *
 * Shows the photo, name, description, and price. On the right is either an
 * "Add" button (when the dish isn't in the cart yet) or a − / quantity / +
 * stepper (once it is). Sold-out dishes are dimmed and can't be added.
 *
 * Like the editor's card, this is a presentational component: it receives the
 * current quantity and reports taps back up via onAdd / onDecrement.
 *
 * @param {object}   item       - the dish
 * @param {number}   quantity   - how many are currently in the cart (0 if none)
 * @param {function} onAdd      - called to add one
 * @param {function} onDecrement- called to remove one
 */
export default function CustomerMenuItem({ item, quantity, onAdd, onDecrement }) {
  const soldOut = !item.available;

  return (
    <article className={`dish ${soldOut ? "dish--off" : ""}`}>
      {/* Text block */}
      <div className="dish__info">
        <div className="dish__head">
          <h3 className="dish__name">{item.name}</h3>
          {soldOut && <span className="dish__soldout">Sold out</span>}
        </div>
        {item.description && <p className="dish__desc">{item.description}</p>}
        <span className="dish__price">{formatRupees(item.price)}</span>
      </div>

      {/* Photo (optional) */}
      {item.photo && (
        <div className="dish__photo">
          <img src={item.photo} alt={item.name} loading="lazy" />
        </div>
      )}

      {/* Add control — overlaps the bottom of the photo area, food-app style.
          Hidden entirely when the dish is sold out. */}
      {!soldOut && (
        <div className="dish__control">
          {quantity === 0 ? (
            <button className="dish__add" onClick={() => onAdd(item.id)}>
              Add
            </button>
          ) : (
            <div className="stepper">
              <button
                className="stepper__btn"
                aria-label={`Remove one ${item.name}`}
                onClick={() => onDecrement(item.id)}
              >
                −
              </button>
              <span className="stepper__count">{quantity}</span>
              <button
                className="stepper__btn"
                aria-label={`Add one ${item.name}`}
                onClick={() => onAdd(item.id)}
              >
                +
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
