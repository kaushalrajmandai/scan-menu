/* =========================================================================
   storage.js — the MVP's "database"

   For the MVP there is no backend. Everything the owner creates (restaurant
   details + menu items) is persisted in the browser's localStorage. This file
   is the ONLY place that talks to localStorage, so the rest of the app deals
   with plain JS objects and never has to know about serialization or keys.

   When we add a real backend later (see CLAUDE.md roadmap), we only swap out
   the bodies of these functions — the rest of the app keeps calling the same
   load/save helpers.
   ========================================================================= */

// Single localStorage key that holds the whole app's data as JSON.
const STORAGE_KEY = "scan-menu:data";

/**
 * The default shape of our data. Keeping a documented default in one place
 * means every screen knows what fields to expect.
 *
 *   restaurant.name           -> shown at the top of the customer menu
 *   restaurant.whatsappNumber -> where the "Order on WhatsApp" link sends to
 *                                (international format, digits only, e.g. 919812345678)
 *   menu[]                    -> the dishes, see createMenuItem() for fields
 */
export const DEFAULT_DATA = {
  restaurant: {
    id: "demo", // matches the :restaurantId route param for the MVP
    name: "",
    whatsappNumber: "",
  },
  menu: [],
};

/**
 * Read the whole data object from localStorage.
 * Falls back to DEFAULT_DATA if nothing is stored yet or if the stored JSON
 * is somehow corrupted (so a bad value never crashes the app).
 */
export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    // Merge over defaults so newly-added fields always exist.
    return { ...structuredClone(DEFAULT_DATA), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

/**
 * Write the whole data object back to localStorage.
 */
export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Factory for a new menu item with sensible defaults. Centralizing this means
 * every item has the same fields and a unique id.
 */
export function createMenuItem(overrides = {}) {
  return {
    id: crypto.randomUUID(),
    name: "",
    price: "",
    description: "",
    photo: "", // data URL or remote URL; empty = no image
    category: "Uncategorized",
    available: true,
    ...overrides,
  };
}
