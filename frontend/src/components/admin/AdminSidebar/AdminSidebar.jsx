import "./AdminSidebar.css";
import { Link } from "react-router-dom";
import addProductIcon from "@/assets/admin/Product_Cart.svg";
import listProductIcon from "@/assets/admin/Product_list_icon.svg";
import orderManagementIcon from "@/assets/admin/order_management_icon.png";
import reviewManagementIcon from "@/assets/admin/review_management_icon.png";

const AdminSidebar = () => {
  return (
    <div className="sidebar">
      <Link to="/admin/dashboard" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={orderManagementIcon} alt="" width="30px" />
          <p>Analytics</p>
        </div>
      </Link>
      <Link to="/admin/add_product" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={addProductIcon} alt="" />
          <p>Add Product</p>
        </div>
      </Link>
      <Link to="/admin/list_product" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={listProductIcon} alt="" />
          <p>Product List</p>
        </div>
      </Link>
      <Link to="/admin/shops" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={listProductIcon} alt="" />
          <p>Shops &amp; Payouts</p>
        </div>
      </Link>
      <Link to="/admin/flash_sales" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={addProductIcon} alt="" />
          <p>Flash Sales</p>
        </div>
      </Link>
      <Link to="/admin/category_management" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={listProductIcon} alt="" />
          <p>Categories</p>
        </div>
      </Link>
      <Link to="/admin/coupon_management" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={addProductIcon} alt="" />
          <p>Coupons</p>
        </div>
      </Link>
      <Link to="/admin/order_management" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={orderManagementIcon} alt="" width="30px" />
          <p>Order Management</p>
        </div>
      </Link>
      <Link to="/admin/review_management" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={reviewManagementIcon} alt="" width="30px" />
          <p>Review Management</p>
        </div>
      </Link>
      <Link to="/admin/users" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={listProductIcon} alt="" />
          <p>Users</p>
        </div>
      </Link>
      <Link to="/admin/settings" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={addProductIcon} alt="" />
          <p>Site Settings</p>
        </div>
      </Link>
      <Link to="/admin/audit_logs" style={{ textDecoration: "none" }}>
        <div className="sidebar-item">
          <img src={orderManagementIcon} alt="" width="30px" />
          <p>Audit Logs</p>
        </div>
      </Link>
    </div>
  );
};

export default AdminSidebar;
