import { Link, useNavigate } from "react-router-dom";
import "./AdminNavbar.css";
import navLogo from "@/assets/admin/nav-logo.png";
import navProfile from "@/assets/admin/nav-profile.svg";
import { useAuth } from "@/context/AuthContext";

const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="navbar admin-navbar">
      <Link to="/admin/list_product" style={{ textDecoration: "none" }}>
        <img src={navLogo} alt="Faxhion Admin" className="nav-logo" />
      </Link>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <Link
          to="/"
          style={{
            textDecoration: "none",
            color: "#333",
            fontWeight: 500,
            fontSize: "14px",
          }}
        >
          Back to Storefront
        </Link>
        {user?.username && (
          <span style={{ fontSize: "14px", color: "#555" }}>{user.username}</span>
        )}
        <button
          onClick={handleLogout}
          style={{
            padding: "6px 14px",
            borderRadius: "6px",
            border: "1px solid #d1d5db",
            background: "#fff",
            cursor: "pointer",
            fontSize: "13px",
          }}
        >
          Logout
        </button>
        <img
          src={user?.avatar_url || navProfile}
          alt="Admin Profile"
          className="nav-profile"
          style={{ borderRadius: "50%", objectFit: "cover" }}
        />
      </div>
    </div>
  );
};

export default AdminNavbar;
