/**
 * RestaurantSettings — the café's name and WhatsApp number.
 *
 * These two fields belong to the `restaurant` object (not to any dish):
 *   - name           shows as the heading on the diner-facing menu
 *   - whatsappNumber is where the "Order on WhatsApp" link will send orders
 *
 * This is a "controlled" form: the input values come from props (the saved
 * data) and every keystroke calls back up to the parent via onChange, which
 * saves it. There's no local copy to get out of sync.
 *
 * @param {object}   restaurant - { name, whatsappNumber, ... }
 * @param {function} onChange   - called with a partial patch, e.g. { name }
 */
export default function RestaurantSettings({ restaurant, onChange }) {
  return (
    <section className="card">
      <h2>Restaurant details</h2>
      <p className="settings-hint">
        Shown to diners at the top of your menu, and used for WhatsApp orders.
      </p>

      <div className="field">
        <label htmlFor="rest-name">Restaurant name</label>
        <input
          id="rest-name"
          type="text"
          placeholder="e.g. Anand Café"
          value={restaurant.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="rest-whatsapp">WhatsApp number</label>
        <input
          id="rest-whatsapp"
          type="tel"
          inputMode="numeric"
          placeholder="e.g. 919812345678"
          value={restaurant.whatsappNumber}
          onChange={(e) => onChange({ whatsappNumber: e.target.value })}
        />
        {/* Country code matters: wa.me links need the full international
            number with no +, spaces, or dashes. */}
        <small className="field-help">
          Include country code, digits only (91 for India). Orders open a
          WhatsApp chat with this number.
        </small>
      </div>
    </section>
  );
}
