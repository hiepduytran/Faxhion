import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Layout, Drawer } from "antd";
import AdminNavbar from "@/components/admin/AdminNavbar/AdminNavbar";
import AdminSidebar from "@/components/admin/AdminSidebar/AdminSidebar";

const { Sider, Content } = Layout;

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Layout className="min-h-screen">
      {/* Desktop Sider */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={240}
        className="hidden lg:block !bg-[#0F146D]"
        theme="dark"
      >
        <div className="h-16 flex items-center justify-center px-4 border-b border-white/10">
          <span className="text-white font-extrabold tracking-tight text-lg">
            {collapsed ? "FX" : "FAXHION ADMIN"}
          </span>
        </div>
        <AdminSidebar />
      </Sider>

      {/* Mobile Drawer Sider */}
      <Drawer
        placement="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        width={240}
        styles={{ body: { padding: 0, background: "#0F146D" } }}
        title={<span className="font-bold">FAXHION ADMIN</span>}
      >
        <AdminSidebar onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Layout className="bg-[#EFF0F5] dark:bg-[#0B1120]">
        <AdminNavbar
          collapsed={collapsed}
          onToggleDesktop={() => setCollapsed(!collapsed)}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <Content className="p-4 md:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
