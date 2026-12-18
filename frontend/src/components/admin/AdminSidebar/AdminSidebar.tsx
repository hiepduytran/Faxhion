import { useLocation, useNavigate } from "react-router-dom";
import { Menu } from "antd";
import {
  DashboardOutlined,
  PlusSquareOutlined,
  UnorderedListOutlined,
  ShopOutlined,
  ThunderboltOutlined,
  AppstoreOutlined,
  TagOutlined,
  ShoppingOutlined,
  StarOutlined,
  TeamOutlined,
  SettingOutlined,
  AuditOutlined,
} from "@ant-design/icons";

const MENU_ITEMS = [
  { key: "/admin/dashboard", icon: <DashboardOutlined />, label: "Analytics" },
  { key: "/admin/add_product", icon: <PlusSquareOutlined />, label: "Add Product" },
  { key: "/admin/list_product", icon: <UnorderedListOutlined />, label: "Product List" },
  { key: "/admin/shops", icon: <ShopOutlined />, label: "Shops & Payouts" },
  { key: "/admin/flash_sales", icon: <ThunderboltOutlined />, label: "Flash Sales" },
  { key: "/admin/category_management", icon: <AppstoreOutlined />, label: "Categories" },
  { key: "/admin/coupon_management", icon: <TagOutlined />, label: "Coupons" },
  { key: "/admin/order_management", icon: <ShoppingOutlined />, label: "Orders" },
  { key: "/admin/review_management", icon: <StarOutlined />, label: "Reviews" },
  { key: "/admin/users", icon: <TeamOutlined />, label: "Users" },
  { key: "/admin/settings", icon: <SettingOutlined />, label: "Site Settings" },
  { key: "/admin/audit_logs", icon: <AuditOutlined />, label: "Audit Logs" },
];

const AdminSidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[location.pathname]}
      style={{ background: "#0F146D", borderInlineEnd: 0 }}
      items={MENU_ITEMS}
      onClick={({ key }) => {
        navigate(key);
        onNavigate?.();
      }}
    />
  );
};

export default AdminSidebar;
