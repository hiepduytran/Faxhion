import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Badge,
  Button,
  Dropdown,
  Input,
  Popover,
  Avatar,
  Drawer,
  Tag,
} from "antd";
import {
  ShoppingCartOutlined,
  BellOutlined,
  SearchOutlined,
  UserOutlined,
  ShopOutlined,
  MessageOutlined,
  HeartOutlined,
  MenuOutlined,
  DashboardOutlined,
  LogoutOutlined,
  OrderedListOutlined,
  SunOutlined,
  MoonOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import logo from "@/assets/shop/logo.png";
import { useShop } from "@/hooks/useShop";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import { useI18n } from "@/hooks/useI18n";
import { productsApi } from "@/lib/api/products.api";

const Navbar = () => {
  const { user, getTotalCartItems, wishlistIds } = useShop();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const { lang, currency, theme, t, formatPrice, toggleLang, toggleCurrency, toggleTheme } =
    useI18n();

  const location = useLocation();
  const navigate = useNavigate();

  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const q = searchText.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      productsApi
        .getSuggestions(q)
        .then((list) => setSuggestions(list))
        .catch(() => setSuggestions([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSuggestions([]);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleSearch = async (value) => {
    const keyword = (value ?? searchText).trim();
    if (!keyword) return;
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
    await logout();
    navigate("/");
  };

  const userMenuItems = [
    ...(isAdmin
      ? [
          {
            key: "admin",
            icon: <DashboardOutlined />,
            label: t("adminPortal"),
            onClick: () => navigate("/admin/dashboard"),
          },
        ]
      : []),
    {
      key: "seller",
      icon: <ShopOutlined />,
      label: t("sellerCenter"),
      onClick: () => navigate("/seller/dashboard"),
    },
    {
      key: "chat",
      icon: <MessageOutlined />,
      label: t("messages"),
      onClick: () => navigate("/chat"),
    },
    {
      key: "wishlist",
      icon: <HeartOutlined />,
      label: `${t("wishlist")} (${wishlistIds.length})`,
      onClick: () => navigate("/wishlist"),
    },
    {
      key: "orders",
      icon: <OrderedListOutlined />,
      label: t("orderList"),
      onClick: () => navigate("/order_detail"),
    },
    {
      key: "profile",
      icon: <UserOutlined />,
      label: t("profileAddresses"),
      onClick: () => navigate("/update_information"),
    },
    { type: "divider" as const },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      danger: true,
      label: t("logout"),
      onClick: handleLogout,
    },
  ];

  const notificationContent = (
    <div className="w-80">
      <div className="mb-2 flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
        <span className="font-semibold">Notifications</span>
        {unreadCount > 0 && (
          <Button type="link" size="small" onClick={markAllRead}>
            Mark all read
          </Button>
        )}
      </div>
      {notifications.length === 0 ? (
        <p className="py-4 text-center text-xs text-gray-400">
          No notifications yet.
        </p>
      ) : (
        <div className="max-h-72 space-y-1.5 overflow-y-auto">
          {notifications.slice(0, 8).map((n) => (
            <div
              key={n._id}
              onClick={() => n.link && navigate(n.link)}
              className={`cursor-pointer rounded-md p-2 text-xs transition ${
                n.isRead
                  ? "hover:bg-gray-50 dark:hover:bg-gray-800"
                  : "bg-orange-50 hover:bg-orange-100 dark:bg-slate-800"
              }`}
            >
              <div className="font-semibold text-gray-800 dark:text-gray-100">
                {n.title}
              </div>
              <div className="text-gray-500 dark:text-gray-400">{n.message}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const navLinks = [
    { to: "/", label: t("shop") },
    { to: "/men", label: t("men") },
    { to: "/women", label: t("women") },
    { to: "/kids", label: t("kids") },
    { to: "/shop/faxhion-official", label: "Faxhion Mall" },
  ];

  return (
    <header className="no-print sticky top-0 z-50 w-full shadow-sm">
      {/* Lazada Top Utility Bar */}
      <div className="bg-[#0F146D] text-[11px] text-white/90">
        <div className="lazada-container flex h-8 items-center justify-between gap-4">
          <div className="hidden items-center gap-5 sm:flex">
            <Link to="/seller/dashboard" className="hover:text-lazada-orange">
              SELL ON FAXHION
            </Link>
            <Link to="/shop/faxhion-official" className="hover:text-lazada-orange">
              FAXHION MALL
            </Link>
            <Link to="/order_detail" className="hover:text-lazada-orange">
              TRACK MY ORDER
            </Link>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={toggleLang}
              className="flex cursor-pointer items-center gap-1 border-0 bg-transparent text-[11px] text-white/90 hover:text-lazada-orange"
            >
              <GlobalOutlined /> {lang.toUpperCase()}
            </button>
            <span className="opacity-30">|</span>
            <button
              type="button"
              onClick={toggleCurrency}
              className="cursor-pointer border-0 bg-transparent text-[11px] font-medium text-white/90 hover:text-lazada-orange"
            >
              {currency}
            </button>
            <span className="opacity-30">|</span>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex cursor-pointer items-center gap-1 border-0 bg-transparent text-[11px] text-white/90 hover:text-lazada-orange"
            >
              {theme === "dark" ? <SunOutlined /> : <MoonOutlined />}
            </button>
            {!isAuthenticated && (
              <>
                <span className="opacity-30">|</span>
                <Link to="/login" className="font-semibold text-lazada-orange">
                  {t("login").toUpperCase()} / SIGNUP
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Lazada Main Search & Action Bar */}
      <div className="bg-white dark:bg-gray-900">
        <div className="lazada-container flex h-[68px] items-center gap-3 md:gap-6">
          {/* Mobile menu trigger */}
          <Button
            type="text"
            icon={<MenuOutlined className="text-lg" />}
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden"
          />

          {/* Brand Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <img src={logo} alt="Faxhion" className="h-9 w-9 object-contain" />
            <div className="leading-none">
              <span className="text-xl font-extrabold tracking-tight text-[#0F146D] dark:text-white">
                FAXHION
              </span>
              <span className="block text-[10px] font-semibold tracking-widest text-lazada-orange">
                MARKETPLACE
              </span>
            </div>
          </Link>

          {/* Lazada Wide Search Bar */}
          <div ref={searchBoxRef} className="relative flex-1 max-w-2xl">
            <div className="flex overflow-hidden rounded-md border-2 border-lazada-orange bg-[#EFF0F5] dark:bg-gray-800">
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onPressEnter={() => handleSearch(searchText)}
                placeholder={t("searchPlaceholder")}
                variant="borderless"
                className="h-10 bg-transparent px-3 text-sm"
              />
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={() => handleSearch(searchText)}
                className="!h-10 !rounded-none !bg-lazada-orange !px-5 hover:!bg-lazada-orangeDark"
              />
            </div>

            {suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-md border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">
                {suggestions.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSuggestions([]);
                      setSearchText("");
                      navigate(`/product/${item.id}`);
                    }}
                    className="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-3 py-2 hover:bg-orange-50 dark:border-gray-800 dark:hover:bg-gray-800"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-10 w-10 rounded object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">
                        {item.name}
                      </div>
                      <div className="text-xs font-semibold text-lazada-orange">
                        {formatPrice(item.new_price)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Actions: Cart, Notifications, Chat, Account */}
          <div className="flex shrink-0 items-center gap-2 md:gap-4">
            <Link to="/cart" className="flex items-center">
              <Badge count={getTotalCartItems()} color="#F57224" showZero>
                <ShoppingCartOutlined className="text-2xl text-[#0F146D] hover:text-lazada-orange dark:text-gray-100" />
              </Badge>
            </Link>

            {isAuthenticated && (
              <>
                <Popover
                  content={notificationContent}
                  trigger="click"
                  placement="bottomRight"
                >
                  <button
                    type="button"
                    className="cursor-pointer border-0 bg-transparent p-1"
                  >
                    <Badge count={unreadCount} size="small" color="#E91E63">
                      <BellOutlined className="text-xl text-[#0F146D] hover:text-lazada-orange dark:text-gray-100" />
                    </Badge>
                  </button>
                </Popover>

                <Link
                  to="/chat"
                  className="hidden sm:inline-flex"
                  title={t("messages")}
                >
                  <MessageOutlined className="text-xl text-[#0F146D] hover:text-lazada-orange dark:text-gray-100" />
                </Link>

                <Dropdown
                  menu={{ items: userMenuItems }}
                  placement="bottomRight"
                  trigger={["click"]}
                >
                  <button
                    type="button"
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-gray-50 py-1 pl-1 pr-2.5 hover:border-lazada-orange dark:border-gray-700 dark:bg-gray-800"
                  >
                    <Avatar
                      size="small"
                      src={user?.avatar_url}
                      icon={<UserOutlined />}
                    />
                    <span className="hidden max-w-[90px] truncate text-xs font-medium text-gray-700 dark:text-gray-200 lg:inline">
                      {user?.username}
                    </span>
                  </button>
                </Dropdown>
              </>
            )}

            {!isAuthenticated && (
              <Link to="/login" className="hidden sm:inline-block">
                <Button type="primary" className="!bg-lazada-orange hover:!bg-lazada-orangeDark">
                  {t("login")}
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Category Quick Strip */}
        <nav className="hidden border-t border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900 md:block">
          <div className="lazada-container flex h-10 items-center gap-6 text-sm font-medium">
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex h-full items-center border-b-2 transition ${
                    active
                      ? "border-lazada-orange font-semibold text-lazada-orange"
                      : "border-transparent text-gray-600 hover:text-lazada-orange dark:text-gray-300"
                  }`}
                >
                  {item.label}
                  {item.to === "/shop/faxhion-official" && (
                    <Tag color="#E91E63" className="!ml-1.5 !mr-0 !px-1.5 !text-[10px] !leading-4">
                      MALL
                    </Tag>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Mobile Navigation Drawer */}
      <Drawer
        title="Faxhion Menu"
        placement="left"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
        width={260}
      >
        <div className="flex flex-col gap-3">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-orange-50 hover:text-lazada-orange"
            >
              {item.label}
            </Link>
          ))}
          <hr className="border-gray-200" />
          <Link
            to="/seller/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-md px-3 py-2 text-sm font-medium text-[#0F146D]"
          >
            {t("sellerCenter")}
          </Link>
          {isAdmin && (
            <Link
              to="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-lazada-orange"
            >
              {t("adminPortal")}
            </Link>
          )}
        </div>
      </Drawer>
    </header>
  );
};

export default Navbar;
