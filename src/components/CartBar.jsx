import { useState } from "react";
import { formatRupees } from "../lib/format.js";
import { buildOrderText, buildWhatsappUrl, sanitizeNumber } from "../lib/whatsapp.js";

/**
 * CartBar — the diner's cart, pinned to the bottom of the screen.
 *
 * Collapsed, it's a slim bar showing item count + total. Tapping it slides up
 * a sheet listing each line (with steppers to adjust), an optional table-number
 * field, and the big "Order on WhatsApp" button that fires off the wa.me link.
 *
 * It renders nothing when the cart is empty, so it never gets in the way while
 * the diner is just browsing.
 *
 * @param {Array}    lineItems  - [{ id, name, quantity, lineTotal }]
 * @param {number}   count      - total item count
 * @param {number}   total      - grand total
 * @param {object}   restaurant - { name, whatsappNumber }
 * @param {function} onAdd      - add one of an item
 * @param {function} onDecrement- remove one of an item
 * @param {function} onOrdered  - called after the order link is opened
 */
export default function CartBar({
  lineItems,
  count,
  total,
  restaurant,
  onAdd,
  onDecrement,
  onOrdered,
}) {
  const [open, setOpen] = useState(false); // is the sheet expanded?
  const [tableNumber, setTableNumber] = useState("");

  // Nothing in the cart → render nothing.
  if (count === 0) return null;

  // The owner must have set a WhatsApp number for ordering to work.
  const hasNumber = sanitizeNumber(restaurant.whatsappNumber).length > 0;

  // Pre-build the order message + wa.me URL from the current cart.
  const orderText = buildOrderText({
    restaurantName: restaurant.name,
    tableNumber,
    lineItems,
    total,
  });
  const whatsappUrl = buildWhatsappUrl(restaurant.whatsappNumber, orderText);

  // Fired when the diner taps "Order on WhatsApp". The <a> handles the actual
  // navigation; here we just close the sheet and clear the cart afterwards.
  function handleOrder() {
    setOpen(false);
    onOrdered();
  }

  return (
    <>
      {/* When the sheet is open, a tap on the dimmed backdrop closes it. */}
      {open && (
        <div className="cart-backdrop" onClick={() => setOpen(false)} />
      )}

      <div className={`cart ${open ? "cart--open" : ""}`}>
        {/* Expanded sheet contents (only rendered when open) */}
        {open && (
          <div className="cart__sheet">
            <div className="cart__sheet-head">
              <h2>Your order</h2>
              <button
                className="cart__close"
                aria-label="Close cart"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>

            {/* Line items with steppers */}
            <div className="cart__lines">
              {lineItems.map((li) => (
                <div key={li.id} className="cart__line">
                  <span className="cart__line-name">{li.name}</span>
                  <div className="stepper stepper--sm">
                    <button
                      className="stepper__btn"
                      aria-label={`Remove one ${li.name}`}
                      onClick={() => onDecrement(li.id)}
                    >
                      −
                    </button>
                    <span className="stepper__count">{li.quantity}</span>
                    <button
                      className="stepper__btn"
                      aria-label={`Add one ${li.name}`}
                      onClick={() => onAdd(li.id)}
                    >
                      +
                    </button>
                  </div>
                  <span className="cart__line-total">
                    {formatRupees(li.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* Optional table number — included in the WhatsApp message. */}
            <div className="field">
              <label htmlFor="cart-table">Table number (optional)</label>
              <input
                id="cart-table"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 4"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* The always-visible bar at the bottom */}
        <div className="cart__bar">
          {/* Tapping the summary toggles the sheet open/closed. */}
          <button
            className="cart__summary"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="cart__count">{count}</span>
            <span>{open ? "Hide order" : "View order"}</span>
            <span className="cart__total">{formatRupees(total)}</span>
          </button>

          {/* Order button. A real <a> so mobile opens the WhatsApp app. If the
              owner hasn't set a number, it's disabled with a hint instead. */}
          {hasNumber ? (
            <a
              className="btn btn-primary cart__order"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleOrder}
            >
              Order on WhatsApp
            </a>
          ) : (
            <span className="cart__order cart__order--disabled">
              Ordering unavailable
            </span>
          )}
        </div>
      </div>
    </>
  );
}
