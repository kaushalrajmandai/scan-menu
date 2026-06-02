import { useEffect, useState } from "react";
import { loadData, saveData } from "../lib/storage.js";

/* =========================================================================
   useMenuData — a custom hook that owns the app's data

   A "custom hook" is just a function whose name starts with `use` and that
   calls other hooks. It lets us bundle related state + logic and reuse it in
   any component. Here it:

     1. loads the saved data from localStorage once, on first render
     2. keeps it in React state so the UI re-renders when it changes
     3. writes it back to localStorage automatically whenever it changes
     4. exposes small, named "mutator" functions so components never have to
        manipulate the data shape by hand

   A component uses it like:
     const { data, addItem, updateItem } = useMenuData();
   ========================================================================= */

export function useMenuData() {
  // `data` holds { restaurant, menu }. The function form of useState runs
  // loadData() only on the first render (not on every re-render).
  const [data, setData] = useState(() => loadData());

  // Persist to localStorage whenever `data` changes. useEffect runs after the
  // render that changed `data`, so the save always reflects the latest value.
  useEffect(() => {
    saveData(data);
  }, [data]);

  // --- Restaurant mutators ------------------------------------------------

  /** Merge partial updates into the restaurant object (e.g. { name } ). */
  function updateRestaurant(patch) {
    setData((prev) => ({
      ...prev,
      restaurant: { ...prev.restaurant, ...patch },
    }));
  }

  // --- Menu item mutators -------------------------------------------------

  /** Add a brand-new dish to the end of the menu. */
  function addItem(item) {
    setData((prev) => ({ ...prev, menu: [...prev.menu, item] }));
  }

  /** Replace an existing dish (matched by id) with an updated version. */
  function updateItem(updated) {
    setData((prev) => ({
      ...prev,
      menu: prev.menu.map((item) => (item.id === updated.id ? updated : item)),
    }));
  }

  /** Remove a dish by id. */
  function deleteItem(id) {
    setData((prev) => ({
      ...prev,
      menu: prev.menu.filter((item) => item.id !== id),
    }));
  }

  /** Flip a dish's availability without opening the full edit form. */
  function toggleAvailability(id) {
    setData((prev) => ({
      ...prev,
      menu: prev.menu.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      ),
    }));
  }

  return {
    data,
    updateRestaurant,
    addItem,
    updateItem,
    deleteItem,
    toggleAvailability,
  };
}
