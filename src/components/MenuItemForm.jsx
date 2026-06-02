import { useState } from "react";
import { fileToResizedDataUrl } from "../lib/image.js";

/**
 * MenuItemForm — the add/edit dish form, shown as a modal overlay.
 *
 * The same form handles both creating a new dish and editing an existing one;
 * the parent decides which by passing the item to edit (a fresh blank item for
 * "add", an existing one for "edit"). The parent mounts this only while
 * editing and gives it a `key` of the item id, so each open starts with a
 * clean draft.
 *
 * It keeps a local `draft` copy so the owner can change fields and still
 * Cancel without affecting saved data. Only on Save do we hand the finished
 * item back up via onSave.
 *
 * @param {object}   item            - the dish to edit (or a blank new one)
 * @param {string[]} existingCategories - for the category autocomplete list
 * @param {function} onSave          - called with the finished item
 * @param {function} onCancel        - called to close without saving
 */
export default function MenuItemForm({
  item,
  existingCategories = [],
  onSave,
  onCancel,
}) {
  // Local working copy of the dish. Editing fields updates this, not the
  // saved data — nothing is committed until Save.
  const [draft, setDraft] = useState(item);
  // True while a picked photo is being resized/compressed.
  const [photoBusy, setPhotoBusy] = useState(false);

  // Is this a valid dish to save? Require a name and a positive price.
  const priceNumber = parseFloat(draft.price);
  const canSave =
    draft.name.trim() !== "" && !Number.isNaN(priceNumber) && priceNumber > 0;

  // Helper to update one field of the draft.
  function setField(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  // When the owner picks a photo, resize it to a small data URL and store it.
  async function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      setField("photo", dataUrl);
    } catch {
      alert("Sorry, that image couldn't be read. Try another photo.");
    } finally {
      setPhotoBusy(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSave) return;
    // Normalize before saving: trim text, default an empty category.
    onSave({
      ...draft,
      name: draft.name.trim(),
      description: draft.description.trim(),
      category: draft.category.trim() || "Uncategorized",
    });
  }

  return (
    // The overlay dims the page; clicking it cancels. We stop clicks inside
    // the dialog from bubbling up so they don't trigger that cancel.
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>{item.name ? "Edit dish" : "Add dish"}</h2>

        <form onSubmit={handleSubmit}>
          {/* Photo picker + preview */}
          <div className="field">
            <label>Photo</label>
            <div className="photo-picker">
              <div className="photo-picker__preview">
                {draft.photo ? (
                  <img src={draft.photo} alt="" />
                ) : (
                  <span>🍽️</span>
                )}
              </div>
              <div className="photo-picker__controls">
                <label className="btn btn-sm">
                  {photoBusy ? "Processing…" : "Upload photo"}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handlePhoto}
                  />
                </label>
                {draft.photo && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => setField("photo", "")}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Name */}
          <div className="field">
            <label htmlFor="f-name">Name</label>
            <input
              id="f-name"
              type="text"
              placeholder="e.g. Masala Dosa"
              value={draft.name}
              onChange={(e) => setField("name", e.target.value)}
              autoFocus
            />
          </div>

          {/* Price */}
          <div className="field">
            <label htmlFor="f-price">Price (₹)</label>
            <input
              id="f-price"
              type="number"
              min="0"
              step="1"
              inputMode="decimal"
              placeholder="e.g. 80"
              value={draft.price}
              onChange={(e) => setField("price", e.target.value)}
            />
          </div>

          {/* Category — free text, with suggestions from existing categories.
              The owner can type a new one or pick an existing one. */}
          <div className="field">
            <label htmlFor="f-category">Category</label>
            <input
              id="f-category"
              type="text"
              list="category-options"
              placeholder="e.g. South Indian"
              value={draft.category}
              onChange={(e) => setField("category", e.target.value)}
            />
            <datalist id="category-options">
              {existingCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          {/* Description */}
          <div className="field">
            <label htmlFor="f-desc">Description</label>
            <textarea
              id="f-desc"
              rows="2"
              placeholder="Short note diners will see (optional)"
              value={draft.description}
              onChange={(e) => setField("description", e.target.value)}
            />
          </div>

          {/* Availability */}
          <div className="field">
            <label className="switch">
              <input
                type="checkbox"
                checked={draft.available}
                onChange={(e) => setField("available", e.target.checked)}
              />
              <span className="switch__track" aria-hidden="true" />
              <span className="switch__label">
                {draft.available ? "Available" : "Sold out"}
              </span>
            </label>
          </div>

          {/* Actions */}
          <div className="modal__actions">
            <button type="button" className="btn" onClick={onCancel}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!canSave}
            >
              Save dish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
