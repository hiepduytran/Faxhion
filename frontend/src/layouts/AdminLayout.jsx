import { Outlet } from "react-router-dom";
import AdminNavbar from "@/components/admin/AdminNavbar/AdminNavbar";
import AdminSidebar from "@/components/admin/AdminSidebar/AdminSidebar";
import "./AdminLayout.css";

const AdminLayout = () => {
  return (
    <div className="admin-shell">
      <AdminNavbar />
      <div className="admin">
        <AdminSidebar />
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
