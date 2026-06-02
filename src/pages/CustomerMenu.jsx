import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import CustomerMenuItem from "../components/CustomerMenuItem.jsx";
import CartBar from "../components/CartBar.jsx";
import { useCart } from "../hooks/useCart.js";
import { loadData } from "../lib/storage.js";
import "./CustomerMenu.css";

/**
 * CustomerMenu — Part 2 of the product. The public page a diner lands on after
 * scanning the QR. It is read-only: it reads the restaurant + menu that the
 * owner saved and never modifies them. (In the MVP both run in the same browser
 * via localStorage; a real backend comes later — see CLAUDE.md.)
 *
 * Flow: browse dishes grouped by category → tap to build a cart → open the cart
 * → "Order on WhatsApp" sends a pre-filled message to the restaurant.
 *
 * This page deliberately has no owner navigation — diners only see the menu.
 */
export default function CustomerMenu() {
  // :restaurantId from the URL. Unused for the single-restaurant MVP, but it's
  // what the QR encodes and where multi-restaurant support will hook in.
  useParams();

  // Read the saved data once on mount. useState's initializer form means
  // loadData() runs a single time, not on every render.
  const [data] = useState(() => loadData());
  const { restaurant, menu } = data;

  // The cart lives here (in memory, per visit). See useCart for the shape.
  const { quantities, lineItems, count, total, add, decrement, clear } =
    useCart(menu);

  // Group dishes by category, preserving the order categories first appear in.
  // Available dishes sort above sold-out ones within each category.
  const groups = useMemo(() => {
    const map = new Map(); // category -> items[]
    for (const item of menu) {
      const key = item.category || "Uncategorized";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    for (const items of map.values()) {
      items.sort((a, b) => Number(b.available) - Number(a.available));
    }
    return Array.from(map.entries()); // [ [category, items], ... ]
  }, [menu]);

  // Smooth-scroll to a category section when its quick-nav chip is tapped.
  function scrollToCategory(index) {
    document
      .getElementById(`cat-${index}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // --- Empty state: owner hasn't built the menu yet -----------------------
  if (menu.length === 0) {
    return (
      <div className="container">
        <div className="customer-empty">
          <span className="emoji">🍽️</span>
          <h1>{restaurant.name || "This menu"} isn’t ready yet</h1>
          <p>Please check back soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="customer">
      {/* Header: restaurant name + a small cue. Sticky so it stays in view. */}
      <header className="customer-header">
        <div className="customer-header__inner">
          <h1 className="customer-title">
            {restaurant.name || "Our Menu"}
          </h1>
          <p className="customer-subtitle">
            Tap dishes to add, then order on WhatsApp
          </p>
        </div>

        {/* Category quick-nav: horizontally scrollable chips. Handy when the
            menu is long. Only shown if there's more than one category. */}
        {groups.length > 1 && (
          <nav className="cat-nav">
            {groups.map(([category], index) => (
              <button
                key={category}
                className="cat-nav__chip"
                onClick={() => scrollToCategory(index)}
              >
                {category}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* The menu itself, grouped by category */}
      <main className="customer-body container">
        {groups.map(([category, items], index) => (
          <section key={category} id={`cat-${index}`} className="cat-section">
            <h2 className="cat-section__title">{category}</h2>
            <div className="cat-section__items">
              {items.map((item) => (
                <CustomerMenuItem
                  key={item.id}
                  item={item}
                  quantity={quantities[item.id] || 0}
                  onAdd={add}
                  onDecrement={decrement}
                />
              ))}
            </div>
          </section>
        ))}

        {/* Spacer so the last dish isn't hidden behind the sticky cart bar. */}
        <div className="customer-footer-space" />
      </main>

      {/* Sticky cart + WhatsApp ordering. Renders only when the cart has items. */}
      <CartBar
        lineItems={lineItems}
        count={count}
        total={total}
        restaurant={restaurant}
        onAdd={add}
        onDecrement={decrement}
        onOrdered={clear}
      />
    </div>
  );
}
