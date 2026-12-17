import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import "./Navbar.css";
import logo from "@/assets/shop/logo.png";
import cart_icon from "@/assets/shop/cart_icon.png";
import nav_dropdown from "@/assets/shop/nav_dropdown.png";
import { useShop } from "@/hooks/useShop";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import { useI18n } from "@/hooks/useI18n";
import { productsApi } from "@/lib/api/products.api";

const Navbar = () => {
  const [menu, setMenu] = useState("shop");
  const { user, getTotalCartItems, wishlistIds } = useShop();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const { lang, currency, theme, t, toggleLang, toggleCurrency, toggleTheme } = useI18n();
  const location = useLocation();
  const menuRef = useRef(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const { register, handleSubmit, watch } = useForm();
  const navigate = useNavigate();

  const [suggestions, setSuggestions] = useState([]);
  const searchValue = watch("search", "");

  useEffect(() => {
    const path = location.pathname;
    if (path === "/") setMenu("shop");
    else if (path === "/men") setMenu("men");
    else if (path === "/women") setMenu("women");
    else if (path === "/kids") setMenu("kids");
  }, [location.pathname]);

  useEffect(() => {
    const q = (searchValue || "").trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      productsApi
        .getSuggestions(q)
        .then((list) => setSuggestions(list))
        .catch(() => setSuggestions([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [searchValue]);

  const dropdownToggle = (e) => {
    menuRef.current.classList.toggle("nav-menu-visible");
    e.target.classList.toggle("open");
  };

  const onSubmit = async (data) => {
    const keyword = data.search;
    setSuggestions([]);
    try {
      const products = await productsApi.search(keyword);
      navigate("/search_results", {
        state: { products, searchKeyWord: keyword },
      });
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    await logout();
    navigate("/");
  };

  return (
    <div className="navbar">
      <Link style={{ textDecoration: "none" }} to="/">
        <div className="nav-logo">
          <img src={logo} alt="Faxhion" />
          <p>Faxhion</p>
        </div>
      </Link>
      <img
        className="nav-dropdown"
        onClick={dropdownToggle}
        src={nav_dropdown}
        alt=""
      />
      <ul className="nav-menu" ref={menuRef}>
        <li>
          <Link style={{ textDecoration: "none" }} to="/">Shop</Link>
          {menu === "shop" ? <hr /> : ""}
        </li>
        <li>
          <Link style={{ textDecoration: "none" }} to="/men">Men</Link>
          {menu === "men" ? <hr /> : ""}
        </li>
        <li>
          <Link style={{ textDecoration: "none" }} to="/women">Women</Link>
          {menu === "women" ? <hr /> : ""}
        </li>
        <li>
          <Link style={{ textDecoration: "none" }} to="/kids">Kids</Link>
          {menu === "kids" ? <hr /> : ""}
        </li>
        <li className="search-container" style={{ position: "relative" }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <input
              {...register("search", { required: true })}
              placeholder="Search product..."
              autoComplete="off"
            />
            <button type="submit">Search</button>
          </form>
          {suggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                zIndex: 50,
                marginTop: "4px",
                overflow: "hidden",
              }}
            >
              {suggestions.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSuggestions([]);
                    navigate(`/product/${item.id}`);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "8px 12px",
                    cursor: "pointer",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: "36px", height: "36px", objectFit: "cover", borderRadius: "4px" }}
                  />
                  <div style={{ fontSize: "13px" }}>
                    <div style={{ fontWeight: 500 }}>{item.name}</div>
                    <div style={{ color: "#ff4141" }}>${item.new_price}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </li>
      </ul>
      <div className="nav-login-cart">
        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
          <button type="button" className="fx-mini-btn" onClick={toggleLang} title="Switch Language">
            {lang.toUpperCase()}
          </button>
          <button type="button" className="fx-mini-btn" onClick={toggleCurrency} title="Switch Currency">
            {currency}
          </button>
          <button type="button" className="fx-mini-btn" onClick={toggleTheme} title="Toggle Dark Mode">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
        {!isAuthenticated && (
          <Link style={{ textDecoration: "none" }} to="/login">
            <button>{t("login")}</button>
          </Link>
        )}
        <Link style={{ textDecoration: "none" }} to="/cart">
          <img src={cart_icon} alt="Cart" />
        </Link>
        <div className="nav-cart-count">{getTotalCartItems()}</div>
        {isAuthenticated && (
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              title="Notifications"
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: "20px",
                position: "relative",
                width: "auto",
                height: "auto",
                padding: "4px",
              }}
            >
              🔔
              {unreadCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-4px",
                    right: "-6px",
                    background: "#ef4444",
                    color: "#fff",
                    borderRadius: "999px",
                    fontSize: "10px",
                    padding: "1px 5px",
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
            {isNotifOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "120%",
                  width: "300px",
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                  zIndex: 60,
                  padding: "12px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <strong>Notifications</strong>
                  {unreadCount > 0 && (
                    <span
                      onClick={markAllRead}
                      style={{ fontSize: "12px", color: "#6079ff", cursor: "pointer" }}
                    >
                      Mark all read
                    </span>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p style={{ fontSize: "12px", color: "#6b7280", margin: 0 }}>No notifications yet.</p>
                ) : (
                  notifications.slice(0, 6).map((n) => (
                    <div
                      key={n._id}
                      onClick={() => {
                        setIsNotifOpen(false);
                        if (n.link) navigate(n.link);
                      }}
                      style={{
                        padding: "8px",
                        borderRadius: "6px",
                        background: n.isRead ? "#fff" : "#eef2ff",
                        marginBottom: "6px",
                        cursor: "pointer",
                        fontSize: "12px",
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{n.title}</div>
                      <div style={{ color: "#4b5563" }}>{n.message}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
        {isAuthenticated && (
          <div
            className="user-infor"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <img src={user.avatar_url} alt={user.username || "Profile"} />
            {isDropdownOpen && (
              <div className="dropdown-modal">
                <div className="modal-content">
                  <ul>
                    {isAdmin && (
                      <Link style={{ textDecoration: "none" }} to="/admin/dashboard">
                        <li>Admin Portal</li>
                      </Link>
                    )}
                    <Link style={{ textDecoration: "none" }} to="/seller/dashboard">
                      <li>Seller Center</li>
                    </Link>
                    <Link style={{ textDecoration: "none" }} to="/chat">
                      <li>Messages (Chat)</li>
                    </Link>
                    <Link style={{ textDecoration: "none" }} to="/shop/faxhion-official">
                      <li>Official Store</li>
                    </Link>
                    <Link style={{ textDecoration: "none" }} to="/wishlist">
                      <li>Wishlist ({wishlistIds.length})</li>
                    </Link>
                    <Link
                      style={{ textDecoration: "none" }}
                      to="/update_information"
                    >
                      <li>Profile &amp; Addresses</li>
                    </Link>
                    <Link style={{ textDecoration: "none" }} to="/order_detail">
                      <li>Order List</li>
                    </Link>
                    <div onClick={handleLogout}>
                      <li>Logout</li>
                    </div>
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
