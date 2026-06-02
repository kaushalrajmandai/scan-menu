import { Routes, Route } from "react-router-dom";

// Pages. Each of the three product parts lives in its own page component, plus
// an owner home that ties the owner-facing tools together.
import OwnerHome from "./pages/OwnerHome.jsx";
import MenuEditor from "./pages/MenuEditor.jsx";
import QrGenerator from "./pages/QrGenerator.jsx";
import CustomerMenu from "./pages/CustomerMenu.jsx";
import NotFound from "./pages/NotFound.jsx";

/**
 * App defines the route table. There are two distinct audiences:
 *
 *   Owner-facing (the person who runs the café):
 *     /          -> OwnerHome     (dashboard / entry point)
 *     /editor    -> MenuEditor    (add & edit dishes)
 *     /qr        -> QrGenerator   (download the QR that points at the menu)
 *
 *   Diner-facing (the person who scanned the QR):
 *     /menu/:restaurantId -> CustomerMenu  (public, read-only menu + cart)
 *
 * For the MVP there's a single restaurant in localStorage, so :restaurantId
 * is a placeholder that lets us grow into multi-restaurant later without
 * changing the URL shape.
 */
export default function App() {
  return (
    <Routes>
      {/* Owner-facing routes */}
      <Route path="/" element={<OwnerHome />} />
      <Route path="/editor" element={<MenuEditor />} />
      <Route path="/qr" element={<QrGenerator />} />

      {/* Diner-facing route (what the QR code opens) */}
      <Route path="/menu/:restaurantId" element={<CustomerMenu />} />

      {/* Fallback for any unknown URL */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
