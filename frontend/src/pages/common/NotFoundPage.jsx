import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="fx-page-shell" style={{ textAlign: "center", padding: "80px 20px" }}>
    <h1 style={{ fontSize: "56px", margin: 0, color: "var(--fx-primary)" }}>404</h1>
    <h2>Page Not Found</h2>
    <p style={{ color: "var(--fx-muted)", marginBottom: "24px" }}>
      The page you are looking for does not exist or has been moved.
    </p>
    <Link to="/" className="fx-btn-primary" style={{ textDecoration: "none" }}>
      Back to Home
    </Link>
  </div>
);

export default NotFoundPage;
