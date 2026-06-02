import { useMemo, useState } from "react";

/* =========================================================================
   useCart — the diner's in-memory cart

   The cart is intentionally NOT saved to localStorage: it's a throwaway
   per-visit thing that ends when the order is sent on WhatsApp. So we just
   keep it in React state.

   Shape: a plain object mapping an item's id to its quantity, e.g.
     { "abc": 2, "def": 1 }   // 2 of dish abc, 1 of dish def

   The hook takes the full `menu` so it can resolve those ids back into real
   dishes and compute line items + the total in one place.
   ========================================================================= */

export function useCart(menu) {
  // quantities[itemId] = how many of that dish are in the cart.
  const [quantities, setQuantities] = useState({});

  // --- Mutators -----------------------------------------------------------

  /** Add one of an item (or bump its quantity by 1). */
  function add(id) {
    setQuantities((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  }

  /** Remove one; if it hits 0, drop the key entirely so the cart stays tidy. */
  function decrement(id) {
    setQuantities((prev) => {
      const next = { ...prev };
      const current = next[id] || 0;
      if (current <= 1) {
        delete next[id];
      } else {
        next[id] = current - 1;
      }
      return next;
    });
  }

  /** Empty the whole cart (e.g. after an order is sent). */
  function clear() {
    setQuantities({});
  }

  // --- Derived values ------------------------------------------------------
  // useMemo recomputes these only when the cart or menu actually changes,
  // not on every render.

  // Line items: join the quantity map with the menu to get name/price/total.
  // We skip any id that's no longer in the menu (e.g. dish was deleted).
  const lineItems = useMemo(() => {
    return Object.entries(quantities)
      .map(([id, quantity]) => {
        const dish = menu.find((m) => m.id === id);
        if (!dish) return null;
        const price = parseFloat(dish.price) || 0;
        return {
          id,
          name: dish.name,
          quantity,
          price,
          lineTotal: price * quantity,
        };
      })
      .filter(Boolean);
  }, [quantities, menu]);

  // Total number of items (sum of quantities) — for the cart bar badge.
  const count = useMemo(
    () => lineItems.reduce((sum, li) => sum + li.quantity, 0),
    [lineItems]
  );

  // Grand total in rupees.
  const total = useMemo(
    () => lineItems.reduce((sum, li) => sum + li.lineTotal, 0),
    [lineItems]
  );

  return {
    quantities, // raw map, handy for showing per-item counts on the menu
    lineItems,
    count,
    total,
    add,
    decrement,
    clear,
  };
}
