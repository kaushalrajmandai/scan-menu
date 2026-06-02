import { Link } from "react-router-dom";

/**
 * NotFound — shown for any URL that doesn't match a route.
 */
export default function NotFound() {
  return (
    <div className="container">
      <div className="placeholder">
        <span className="emoji">🤔</span>
        <h1>Page not found</h1>
        <p>That link doesn’t lead anywhere.</p>
        <p style={{ marginTop: "var(--space-4)" }}>
          <Link to="/" className="btn btn-primary">
            Back home
          </Link>
        </p>
      </div>
    </div>
  );
}
