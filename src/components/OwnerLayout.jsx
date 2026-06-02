import { Link, NavLink } from "react-router-dom";
import "./OwnerLayout.css";

/**
 * OwnerLayout — shared chrome for the owner-facing pages (home, editor, QR).
 *
 * It renders a sticky top bar with the brand and tab links, then drops the
 * page's own content (passed in via the `children` prop) into a centered
 * container below. Wrapping each owner page in this keeps navigation and
 * spacing consistent without repeating markup.
 *
 * The customer menu view deliberately does NOT use this layout — diners
 * should never see owner navigation.
 */
export default function OwnerLayout({ children }) {
  return (
    <div>
      <header className="owner-header">
        <div className="owner-header__inner">
          {/* Brand returns to the owner home */}
          <Link to="/" className="owner-brand">
            scan<span>menu</span>
          </Link>

          {/* Tab navigation. NavLink adds an "active" class on the current
              route, which we style to highlight the current tab. */}
          <nav className="owner-nav">
            <NavLink to="/editor" className="owner-nav__link">
              Menu
            </NavLink>
            <NavLink to="/qr" className="owner-nav__link">
              QR Code
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="container">{children}</main>
    </div>
  );
}
