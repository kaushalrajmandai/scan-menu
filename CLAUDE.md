# scan-menu

> This file is auto-loaded every session. It is the source of truth for project context,
> conventions, and continuity. Update the **Progress / Decisions log** after each meaningful chunk.

## Project summary

scan-menu is a QR-code digital menu with WhatsApp ordering, built for small Indian
restaurants, cafés, and dhabas. An owner builds their menu, gets a QR code and a hosted
menu page; diners scan the code, browse on their phone (no app install), build an order,
and send it to the restaurant over WhatsApp. It's a weekend MVP and a portfolio piece,
intended to be sold to local cafés at ₹199–499/month.

## Problem & who pays

Small Indian eateries rely on paper menus. These are unhygienic (handled by many people),
costly to reprint whenever prices change, and lead to manual order-taking errors. scan-menu
removes the paper: prices update instantly, the menu is always current, and orders arrive
as clean pre-filled WhatsApp messages.

**Who pays:** the restaurant owner pays the monthly subscription. The diner pays nothing
and installs nothing.

## The product

1. Owner builds a menu in the editor → gets a QR code + a hosted menu page.
2. Diner scans the QR → browses the menu on their phone (no app install).
3. Diner taps items to add them to a cart.
4. Diner taps **"Order on WhatsApp"** → WhatsApp opens with the order pre-filled, e.g.
   `Table 4 — 2x Masala Dosa, 1x Filter Coffee` → diner sends it to the restaurant's number.
5. Payment happens at the counter. **No payment integration in the MVP.**

## Three parts

1. **Menu editor** — owner adds/edits dishes: name, price, description, photo, category,
   and an availability toggle.
2. **Customer menu view** — the clean public page diners see after scanning. Grouped by
   category, with a cart and the "Order on WhatsApp" button. This is the most important
   surface to get right — it must look great on a phone.
3. **QR generator** — produces a downloadable QR code pointing to that restaurant's menu page.

## Tech stack

- **React + Vite** single-page app.
- **State/data in `localStorage`** for the MVP — no backend, no auth yet.
- **QR codes** via a library (e.g. `qrcode.react`).
- **WhatsApp ordering** via a `wa.me` deep link with pre-filled order text — no WhatsApp API.
- **Routing** via `react-router-dom` to separate the owner editor from the customer view.

## Design rules

- Dark theme with **violet accents**. Linear / Vercel-inspired aesthetic.
- Clean, modern, **mobile-first** — the customer view especially must look great on a phone,
  since that's where diners use it.
- Polish matters. This is a portfolio piece; small details (spacing, transitions, empty
  states) should feel considered.

## Code conventions

- Keep components small and readable; one responsibility each.
- **Comment generously** — the author is still learning React, so explain the "why" and
  any React-specific patterns (hooks, state flow, props).
- Work **mobile-first**: style for the phone first, then layer on larger breakpoints.
- Prefer plain, explicit code over clever abstractions while the codebase is small.

## Roadmap (NOT in the MVP)

- Owner login / accounts
- Real backend + database
- Multi-restaurant support
- Razorpay / UPI subscription billing
- Custom domains
- Order history
- Analytics

## Architecture notes (current)

- Data model lives in `localStorage` under a single key. The shape (to be refined as we build):
  - `restaurant`: `{ name, whatsappNumber, ... }`
  - `menu`: array of `{ id, name, price, description, photo, category, available }`
- Routes:
  - `/` — owner home / editor entry
  - `/editor` — menu editor
  - `/qr` — QR generator
  - `/menu/:restaurantId` (or similar) — public customer menu view
- The customer view must be readable/usable with no owner session — it only reads data.

## Progress / Decisions log

- **2026-06-02 — Project scaffolded.** Created CLAUDE.md with full project context. Set up
  the React + Vite SPA skeleton: routing (owner editor vs. customer view), folder structure,
  base dark theme + violet accent styling, and placeholder components for the three parts
  (menu editor, customer menu view, QR generator). No features built out yet — clean
  foundation only. Next step: decide which of the three parts to build first.

- **2026-06-03 — Part 1 (Menu editor) built.** The owner can now manage restaurant details
  (name + WhatsApp number) and a full list of dishes, all persisted to localStorage.
  - New data plumbing:
    - `src/hooks/useMenuData.js` — custom hook that loads data once, keeps it in state,
      auto-saves to localStorage on change, and exposes mutators (`updateRestaurant`,
      `addItem`, `updateItem`, `deleteItem`, `toggleAvailability`). **All data flows
      through this hook** — use it rather than touching `localStorage` directly.
    - `src/lib/image.js` — `fileToResizedDataUrl()` downscales uploaded photos (max 800px
      edge, JPEG q0.8) to ~50–150KB data URLs so localStorage's ~5MB quota isn't blown.
    - `src/lib/format.js` — `formatRupees()` for ₹ display (Indian formatting). Reuse this
      in the customer view too.
  - New components: `RestaurantSettings`, `MenuItemCard` (photo, price, availability switch,
    edit/delete), `MenuItemForm` (add/edit modal: name, price, description, photo upload,
    category with datalist autocomplete, availability toggle).
  - `MenuEditor.jsx` groups dishes by category, has an empty state, and opens the form modal
    (keyed by item id so each open gets a fresh draft). Styles in `MenuEditor.css`.
  - Decisions: price stored as the raw string the owner types, parsed/validated on save
    (must be a positive number) and formatted only at display time. Category is free text
    with autocomplete from existing categories (defaults to "Uncategorized"). Delete asks
    for confirm() since there's no undo in the MVP.
  - Verified: `npm run build` and `npm run lint` pass clean; dev server serves 200.
  - Next step: Part 2 (Customer menu view) — read this data, group by category, add a cart
    and the wa.me WhatsApp order link using `restaurant.whatsappNumber`.

- **2026-06-03 — Part 2 (Customer menu view) built.** The diner-facing public page at
  `/menu/:restaurantId` is done — the polish centerpiece. Read-only: it reads the saved
  restaurant + menu and never writes.
  - New logic:
    - `src/lib/whatsapp.js` — `sanitizeNumber()` (digits only for wa.me), `buildOrderText()`
      (pre-filled order message, omits the Table line when blank), `buildWhatsappUrl()`.
      Verified the output format + URL-encoding with a standalone node run.
    - `src/hooks/useCart.js` — in-memory per-visit cart (NOT persisted). Maps itemId→qty;
      derives `lineItems`, `count`, `total` against the menu via useMemo; `add`/`decrement`/
      `clear`. Skips ids no longer in the menu (deleted dishes).
  - New components: `CustomerMenuItem` (diner dish card: photo, desc, price, Add ↔ −/+
    stepper; sold-out dishes dimmed & non-orderable) and `CartBar` (sticky bottom bar →
    slide-up sheet with line steppers, optional table-number field, and the "Order on
    WhatsApp" button as a real `<a href>` so mobile opens the WhatsApp app).
  - `CustomerMenu.jsx`: groups by category (preserving first-seen order; available dishes
    sort above sold-out), horizontally-scrollable category quick-nav that smooth-scrolls to
    sections, empty state when no dishes, no owner chrome. Styles in `CustomerMenu.css`
    (mobile-first; safe-area inset on the cart bar).
  - Decisions: cart is intentionally ephemeral (ends when the order is sent). Sold-out
    dishes are shown (dimmed, "Sold out") rather than hidden, so diners know the café
    normally has them. Order button disables with a hint if the owner hasn't set a WhatsApp
    number. MVP caveat: owner + diner share one browser's localStorage (no backend yet), so
    cross-device only works once a backend lands — documented, expected.
  - Verified: build + lint clean; `/menu/demo` serves 200; WhatsApp message/URL logic tested.
  - Next step: Part 3 (QR generator) — render a QR (qrcode.react) pointing at the deployed
    `/menu/:restaurantId` URL and let the owner download it to print.

- **2026-06-03 — Part 3 (QR generator) built. MVP feature-complete.** All three parts now
  exist end to end.
  - `QrGenerator.jsx` (+ `.css`): renders a `QRCodeCanvas` (qrcode.react v4) encoding the
    absolute menu URL (`window.location.origin` + `/menu/:id`), shows it on a white frame
    (dark-on-white for reliable scanning), and downloads it as a PNG. The canvas renders at
    1024px internally (crisp for print) but displays at 240px via CSS.
  - The menu link is editable (owner pastes their real domain after deploying) with a copy
    button, and a warning appears while on `localhost` since that URL won't scan from a phone.
  - Download filename is slugified from the restaurant name, e.g. `anand-cafe-qr.png`.
  - Decisions: QR uses near-black modules on white rather than violet — violet/white contrast
    is borderline for scan reliability; the violet stays in the surrounding UI. `level="M"`
    error correction, `marginSize={2}` quiet zone.
  - Verified: build + lint clean; `/qr` serves 200.
  - **MVP status:** Menu editor, customer view, and QR generator are all built. Remaining big
    rock before this is sellable for real cross-device use: a backend (the owner/diner shared-
    localStorage limitation) — see Roadmap.
  - 2026-06-03: Pushed to GitHub (https://github.com/kaushalrajmandai/scan-menu).
