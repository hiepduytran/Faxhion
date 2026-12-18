import { Link } from "react-router-dom";
import { Tag } from "antd";
import logo from "@/assets/shop/logo.png";

const Footer = () => {
  return (
    <footer className="no-print mt-12 border-t border-gray-200 bg-white pt-10 text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
      <div className="lazada-container grid grid-cols-1 gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <img src={logo} alt="Faxhion" className="h-8 w-8 object-contain" />
            <span className="text-lg font-extrabold text-[#0F146D] dark:text-white">
              FAXHION
            </span>
          </div>
          <p className="text-xs leading-relaxed">
            Leading fashion multi-vendor marketplace with 100% authentic Mall
            stores, instant Flash Sales, VietQR checkout, and 7-day buyer
            protection.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold text-[#0F146D] dark:text-white">
            CUSTOMER CARE
          </h4>
          <ul className="m-0 list-none space-y-2 p-0 text-xs">
            <li><Link to="/order_detail" className="hover:text-lazada-orange">Track My Order</Link></li>
            <li><Link to="/update_information" className="hover:text-lazada-orange">Address Book &amp; Profile</Link></li>
            <li><Link to="/wishlist" className="hover:text-lazada-orange">My Wishlist</Link></li>
            <li><Link to="/chat" className="hover:text-lazada-orange">Live Chat Support</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold text-[#0F146D] dark:text-white">
            FAXHION MARKETPLACE
          </h4>
          <ul className="m-0 list-none space-y-2 p-0 text-xs">
            <li><Link to="/shop/faxhion-official" className="hover:text-lazada-orange">Faxhion Official Mall</Link></li>
            <li><Link to="/seller/dashboard" className="hover:text-lazada-orange">Sell on Faxhion</Link></li>
            <li><Link to="/men" className="hover:text-lazada-orange">Men&apos;s Fashion</Link></li>
            <li><Link to="/women" className="hover:text-lazada-orange">Women&apos;s Fashion</Link></li>
            <li><Link to="/kids" className="hover:text-lazada-orange">Kids&apos; Fashion</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold text-[#0F146D] dark:text-white">
            PAYMENT &amp; DELIVERY
          </h4>
          <div className="flex flex-wrap gap-1.5">
            <Tag color="blue">VietQR</Tag>
            <Tag color="geekblue">VNPay</Tag>
            <Tag color="magenta">MoMo</Tag>
            <Tag color="orange">COD</Tag>
            <Tag color="green">Standard &amp; Express</Tag>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 bg-[#0F146D] py-4 text-center text-xs text-white/80 dark:border-gray-800">
        © {new Date().getFullYear()} Faxhion Marketplace. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
