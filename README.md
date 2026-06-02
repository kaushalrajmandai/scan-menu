# scan-menu

A QR-code digital menu with WhatsApp ordering, built for small Indian restaurants, cafés, and dhabas.

An owner builds their menu, gets a QR code and a hosted menu page. Diners scan the code, browse on their phone (**no app install**), build an order, and send it to the restaurant over WhatsApp. Payment happens at the counter.

> Weekend MVP / portfolio piece. **React + Vite**, data in `localStorage` (no backend yet).

## The three parts

1. **Menu editor** (`/editor`) — owner adds/edits dishes (name, price, description, photo, category, availability) and sets the restaurant name + WhatsApp number.
2. **Customer menu view** (`/menu/:restaurantId`) — the public, mobile-first page diners see after scanning: dishes grouped by category, a cart, and an **"Order on WhatsApp"** button that opens a pre-filled `wa.me` message.
3. **QR generator** (`/qr`) — produces a downloadable QR code pointing at the menu page.

## How ordering works

Tapping **Order on WhatsApp** opens WhatsApp with a pre-filled message, e.g.:

```
Hi Anand Café! I'd like to order:

Table: 4

• 2× Masala Dosa — ₹160
• 1× Filter Coffee — ₹40

Total: ₹200
```

No WhatsApp API — it's a plain `wa.me` deep link.

## Tech stack

- React + Vite (SPA), `react-router-dom`
- `qrcode.react` for QR generation
- Dark theme, violet accents, mobile-first
- State/data in `localStorage`

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build
npm run lint     # lint
```

Open the app, go to **Menu**, add a few dishes and a WhatsApp number, then open **Preview menu** (`/menu/demo`).

> **MVP note:** the owner and diner currently share one browser's `localStorage` (no backend). True cross-device scanning needs the backend on the roadmap.

## Roadmap

Owner login/accounts · real backend + DB · multi-restaurant support · Razorpay/UPI subscription billing · custom domains · order history · analytics.
