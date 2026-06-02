import { useState } from "react";
import OwnerLayout from "../components/OwnerLayout.jsx";
import RestaurantSettings from "../components/RestaurantSettings.jsx";
import MenuItemCard from "../components/MenuItemCard.jsx";
import MenuItemForm from "../components/MenuItemForm.jsx";
import { useMenuData } from "../hooks/useMenuData.js";
import { createMenuItem } from "../lib/storage.js";
import "./MenuEditor.css";

/**
 * MenuEditor — Part 1 of the product.
 *
 * The owner manages their restaurant details and their list of dishes here.
 * All data lives in localStorage via the useMenuData hook; this page is mostly
 * about arranging the pieces and tracking which dish (if any) is being edited.
 */
export default function MenuEditor() {
  // All persisted data + the functions to change it.
  const {
    data,
    updateRestaurant,
    addItem,
    updateItem,
    deleteItem,
    toggleAvailability,
  } = useMenuData();

  // Which dish the add/edit form is open for. null = form closed.
  const [editingItem, setEditingItem] = useState(null);

  // Group dishes by category so the list mirrors how diners will see them.
  // Result: { "South Indian": [item, item], "Drinks": [item], ... }
  const grouped = data.menu.reduce((groups, item) => {
    const key = item.category || "Uncategorized";
    (groups[key] ||= []).push(item);
    return groups;
  }, {});
  const categories = Object.keys(grouped);

  // --- Handlers -----------------------------------------------------------

  // Open the form with a blank dish (Add) or an existing one (Edit).
  function handleAdd() {
    setEditingItem(createMenuItem());
  }
  function handleEdit(item) {
    setEditingItem(item);
  }

  // Save from the form: decide add vs. update based on whether the dish is
  // already in the menu, then close the form.
  function handleSave(item) {
    const exists = data.menu.some((m) => m.id === item.id);
    if (exists) {
      updateItem(item);
    } else {
      addItem(item);
    }
    setEditingItem(null);
  }

  // Confirm before deleting — there's no undo in the MVP.
  function handleDelete(item) {
    if (window.confirm(`Delete "${item.name}"? This can't be undone.`)) {
      deleteItem(item.id);
    }
  }

  return (
    <OwnerLayout>
      {/* Restaurant name + WhatsApp number */}
      <RestaurantSettings
        restaurant={data.restaurant}
        onChange={updateRestaurant}
      />

      {/* Menu section header with the Add button */}
      <div className="editor-header">
        <h2>Menu {data.menu.length > 0 && `(${data.menu.length})`}</h2>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add dish
        </button>
      </div>

      {/* Empty state vs. the grouped list */}
      {data.menu.length === 0 ? (
        <div className="card empty-state">
          <span className="emoji">🍛</span>
          <h3>No dishes yet</h3>
          <p>Add your first dish to start building your menu.</p>
          <button className="btn btn-primary" onClick={handleAdd}>
            + Add dish
          </button>
        </div>
      ) : (
        categories.map((category) => (
          <section key={category} className="menu-group">
            <div className="menu-group__header">
              <h3>{category}</h3>
              <span className="badge">{grouped[category].length}</span>
            </div>
            <div className="menu-group__items">
              {grouped[category].map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggle={toggleAvailability}
                />
              ))}
            </div>
          </section>
        ))
      )}

      {/* The add/edit modal. Only mounted while editing; the `key` makes React
          give us a fresh form (and fresh draft state) each time we open one. */}
      {editingItem && (
        <MenuItemForm
          key={editingItem.id}
          item={editingItem}
          existingCategories={categories}
          onSave={handleSave}
          onCancel={() => setEditingItem(null)}
        />
      )}
    </OwnerLayout>
  );
}
