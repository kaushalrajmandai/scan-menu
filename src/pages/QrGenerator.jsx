import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import OwnerLayout from "../components/OwnerLayout.jsx";
import { loadData } from "../lib/storage.js";
import "./QrGenerator.css";

/**
 * QrGenerator — Part 3 of the product.
 *
 * Produces a QR code that points at this restaurant's public menu page. The
 * owner prints/shares it; a diner scans it and lands on /menu/:restaurantId.
 *
 * The QR encodes a full, absolute URL (it has to work from a stranger's phone
 * camera, not just this browser). We default it to the current site address +
 * the menu path, but let the owner edit it — handy once the app is deployed to
 * a real domain, since a "localhost" URL can't be scanned from another device.
 */
export default function QrGenerator() {
  // Read saved data once for the restaurant id + name (read-only here).
  const [data] = useState(() => loadData());
  const { restaurant } = data;

  // Default menu URL: current origin + the public menu route.
  // e.g. https://your-site.com/menu/demo
  const defaultUrl = `${window.location.origin}/menu/${restaurant.id}`;
  const [menuUrl, setMenuUrl] = useState(defaultUrl);

  // "Copied!" feedback flag for the copy button.
  const [copied, setCopied] = useState(false);

  // Ref to the QR <canvas> so we can export it as an image to download.
  const canvasRef = useRef(null);

  // Are we still on localhost? If so the QR won't scan from another phone.
  const isLocalhost = /localhost|127\.0\.0\.1/.test(window.location.host);

  // --- Actions ------------------------------------------------------------

  // Download the QR as a PNG. We read the underlying canvas (rendered at high
  // resolution for print) and trigger a download via a temporary <a> element.
  function handleDownload() {
    const canvas = canvasRef.current?.querySelector("canvas");
    if (!canvas) return;

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    // Filename from the restaurant name, e.g. "anand-cafe-menu-qr.png".
    const slug =
      (restaurant.name || "menu")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "menu";
    link.download = `${slug}-qr.png`;
    link.href = url;
    link.click();
  }

  // Copy the menu link to the clipboard, with brief "Copied!" feedback.
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked (e.g. non-HTTPS); fail quietly.
    }
  }

  return (
    <OwnerLayout>
      <h1>QR code</h1>
      <p className="qr-intro">
        Print this and place it on tables. Diners scan it to open your menu —
        no app needed.
      </p>

      {/* The QR itself, on a white frame for reliable scanning. We render the
          canvas at a high resolution (good for printing) and scale it down for
          display with CSS. */}
      <div className="qr-frame" ref={canvasRef}>
        <QRCodeCanvas
          value={menuUrl}
          size={1024}
          level="M"
          marginSize={2}
          bgColor="#ffffff"
          fgColor="#0a0a0c"
          // Display size — the canvas stays 1024px internally for crisp prints.
          style={{ width: "240px", height: "240px" }}
        />
      </div>

      <button className="btn btn-primary qr-download" onClick={handleDownload}>
        ⬇ Download QR (PNG)
      </button>

      {/* The link the QR points to — editable so it can be set to the real
          deployed domain. */}
      <div className="card qr-link-card">
        <label htmlFor="qr-url">Menu link</label>
        <p className="qr-link-help">
          The QR opens this address. Edit it to match your live site after
          deploying.
        </p>
        <div className="qr-link-row">
          <input
            id="qr-url"
            type="text"
            value={menuUrl}
            onChange={(e) => setMenuUrl(e.target.value)}
          />
          <button className="btn" onClick={handleCopy}>
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>

        {/* Warn while on localhost — the QR can't be scanned from a phone yet. */}
        {isLocalhost && (
          <p className="qr-warning">
            ⚠ This link points to <code>localhost</code>, which only works on
            this computer. Deploy the app and update the link so the QR scans
            from any phone.
          </p>
        )}
      </div>
    </OwnerLayout>
  );
}
