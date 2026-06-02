/* =========================================================================
   format.js — small display helpers shared across the app
   ========================================================================= */

/**
 * Format a price as Indian Rupees, e.g. 120 -> "₹120", 99.5 -> "₹99.50".
 * Accepts a number or a numeric string. Returns "" for empty/invalid input
 * so callers can choose what to show when a price isn't set yet.
 */
export function formatRupees(value) {
  const number = typeof value === "string" ? parseFloat(value) : value;
  if (number == null || Number.isNaN(number)) return "";
  // Indian number formatting (e.g. 1,20,000) with up to 2 decimals, no
  // trailing ".00" for whole numbers.
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(number) ? 0 : 2,
  }).format(number);
}
