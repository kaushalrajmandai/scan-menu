import { Link } from "react-router-dom";
import OwnerLayout from "../components/OwnerLayout.jsx";

/**
 * OwnerHome — the landing page for a café owner.
 *
 * For now it's a simple dashboard with cards linking to the two owner tools
 * (menu editor + QR generator) and a preview link to the live customer menu.
 * We'll flesh out real stats / onboarding as features land.
 */
export default function OwnerHome() {
  return (
    <OwnerLayout>
      {/* Hero / intro */}
      <section style={{ marginBottom: "var(--space-6)" }}>
        <span className="badge">Weekend MVP</span>
        <h1 style={{ marginTop: "var(--space-3)" }}>
          Your menu, ready to scan.
        </h1>
        <p style={{ marginTop: "var(--space-2)" }}>
          Build your menu, print one QR code, and take orders on WhatsApp — no
          app for your diners to install.
        </p>
      </section>

      {/* Tool cards. Each links to one of the three product parts. */}
      <div className="home-grid">
        <Link to="/editor" className="card home-card">
          <h3>📝 Menu editor</h3>
          <p>Add and edit dishes, prices, photos, and availability.</p>
        </Link>

        <Link to="/qr" className="card home-card">
          <h3>📲 QR code</h3>
          <p>Download a QR that opens your menu when a diner scans it.</p>
        </Link>

        {/* Preview the diner-facing menu. Uses the demo restaurant id. */}
        <Link to="/menu/demo" className="card home-card">
          <h3>👀 Preview menu</h3>
          <p>See exactly what your diners see after they scan.</p>
        </Link>
      </div>
    </OwnerLayout>
  );
}
