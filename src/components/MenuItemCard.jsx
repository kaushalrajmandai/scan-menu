import { formatRupees } from "../lib/format.js";

/**
 * MenuItemCard — one dish as it appears in the editor's list.
 *
 * Shows the photo (or a placeholder), name, price, and description, plus
 * controls the owner uses to manage it: an availability toggle, Edit, and
 * Delete. All three are passed in as callbacks so this component stays "dumb"
 * — it just displays data and reports clicks back up to the page.
 *
 * @param {object}   item     - the dish to render
 * @param {function} onEdit   - called when Edit is clicked
 * @param {function} onDelete - called when Delete is clicked
 * @param {function} onToggle - called when the availability switch is flipped
 */
export default function MenuItemCard({ item, onEdit, onDelete, onToggle }) {
  return (
    <div className={`item-card ${item.available ? "" : "item-card--off"}`}>
      {/* Thumbnail. If there's no photo, show a neutral placeholder. */}
      <div className="item-card__photo">
        {item.photo ? (
          <img src={item.photo} alt={item.name} />
        ) : (
          <span className="item-card__photo-empty">🍽️</span>
        )}
      </div>

      {/* Main text block */}
      <div className="item-card__body">
        <div className="item-card__top">
          <h3 className="item-card__name">{item.name || "Untitled dish"}</h3>
          <span className="item-card__price">{formatRupees(item.price)}</span>
        </div>

        {item.description && (
          <p className="item-card__desc">{item.description}</p>
        )}

        {/* Controls row */}
        <div className="item-card__actions">
          {/* Availability switch — a styled checkbox. When off, the card is
              dimmed (see .item-card--off) so it's obvious at a glance. */}
          <label className="switch">
            <input
              type="checkbox"
              checked={item.available}
              onChange={() => onToggle(item.id)}
            />
            <span className="switch__track" aria-hidden="true" />
            <span className="switch__label">
              {item.available ? "Available" : "Sold out"}
            </span>
          </label>

          <div className="item-card__buttons">
            <button className="btn btn-sm" onClick={() => onEdit(item)}>
              Edit
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => onDelete(item)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
