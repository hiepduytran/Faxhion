import { Link, useNavigate } from "react-router-dom";
import { Layout, Button, Avatar } from "antd";
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  ShopOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/hooks/useAuth";

const { Header } = Layout;

const AdminNavbar = ({ collapsed, onToggleDesktop, onOpenMobile }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <Header className="!bg-white dark:!bg-slate-900 !px-4 md:!px-6 h-16 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggleDesktop}
          className="hidden lg:inline-flex"
        />
        <Button
          type="text"
          icon={<MenuOutlined />}
          onClick={onOpenMobile}
          className="lg:hidden"
        />
        <span className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-base">
          Marketplace Operations Portal
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/">
          <Button size="small" icon={<ShopOutlined />}>
            <span className="hidden sm:inline">Storefront</span>
          </Button>
        </Link>
        <div className="hidden sm:flex items-center gap-2">
          <Avatar
            size={32}
            src={user?.avatar_url}
            icon={<UserOutlined />}
            className="bg-[#0F146D]"
          />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {user?.username || "Admin"}
          </span>
        </div>
        <Button
          size="small"
          danger
          icon={<LogoutOutlined />}
          onClick={handleLogout}
        >
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </Header>
  );
};

export default AdminNavbar;
