/* =========================================================================
   whatsapp.js — build the "Order on WhatsApp" deep link

   The MVP has no WhatsApp API. Instead we use a wa.me link: opening
   https://wa.me/<number>?text=<message> launches WhatsApp (app or web) with a
   chat to <number> and the message pre-typed. The diner just reviews and hits
   send. Payment happens at the counter.

   These helpers turn the cart into that message + URL.
   ========================================================================= */

import { formatRupees } from "./format.js";

/**
 * Strip everything except digits from a phone number. wa.me needs the full
 * international number with no +, spaces, or dashes (e.g. "919812345678").
 */
export function sanitizeNumber(number) {
  return String(number || "").replace(/\D/g, "");
}

/**
 * Build the human-readable order message.
 *
 * @param {object}   args
 * @param {string}   args.restaurantName
 * @param {string}   args.tableNumber  - optional; omitted from the text if blank
 * @param {Array}    args.lineItems    - [{ name, quantity, lineTotal }]
 * @param {number}   args.total
 * @returns {string} the message text
 *
 * Example output:
 *   Hi Anand Café! I'd like to order:
 *
 *   Table: 4
 *
 *   • 2× Masala Dosa — ₹160
 *   • 1× Filter Coffee — ₹40
 *
 *   Total: ₹200
 */
export function buildOrderText({ restaurantName, tableNumber, lineItems, total }) {
  const lines = [];

  const greeting = restaurantName
    ? `Hi ${restaurantName}! I'd like to order:`
    : "I'd like to order:";
  lines.push(greeting);

  // Only include the table line if the diner filled it in.
  if (tableNumber && tableNumber.trim() !== "") {
    lines.push("", `Table: ${tableNumber.trim()}`);
  }

  lines.push(""); // blank line before the items
  for (const item of lineItems) {
    // Use × (multiplication sign) rather than the letter x — reads cleaner.
    lines.push(`• ${item.quantity}× ${item.name} — ${formatRupees(item.lineTotal)}`);
  }

  lines.push("", `Total: ${formatRupees(total)}`);

  return lines.join("\n");
}

/**
 * Build the full wa.me URL with the message URL-encoded into the text param.
 */
export function buildWhatsappUrl(number, text) {
  return `https://wa.me/${sanitizeNumber(number)}?text=${encodeURIComponent(text)}`;
}
