import { Link } from "react-router-dom";

const ForbiddenPage = () => (
  <div className="fx-page-shell" style={{ textAlign: "center", padding: "80px 20px" }}>
    <h1 style={{ fontSize: "56px", margin: 0, color: "#dc2626" }}>403</h1>
    <h2>Access Denied</h2>
    <p style={{ color: "var(--fx-muted)", marginBottom: "24px" }}>
      You do not have permission to access this area.
    </p>
    <Link to="/" className="fx-btn-primary" style={{ textDecoration: "none" }}>
      Return to Storefront
    </Link>
  </div>
);

export default ForbiddenPage;
