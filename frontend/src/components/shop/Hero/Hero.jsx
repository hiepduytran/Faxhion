import { Link } from "react-router-dom";
import { Button, Tag } from "antd";
import {
  RightOutlined,
  ThunderboltFilled,
  SafetyCertificateOutlined,
  CarOutlined,
  RollbackOutlined,
} from "@ant-design/icons";
import hero_img from "@/assets/shop/hero_image.png";
import { useShop } from "@/hooks/useShop";

const Hero = ({ scrollToNewCollections }) => {
  const { categories } = useShop();

  const sideLinks =
    categories.length > 0
      ? categories.map((c) => ({
          label: c.name,
          to: c.slug === "kid" ? "/kids" : `/${c.slug}`,
        }))
      : [
          { label: "Men's Fashion", to: "/men" },
          { label: "Women's Fashion", to: "/women" },
          { label: "Kids' Fashion", to: "/kids" },
        ];

  return (
    <section className="lazada-container pt-4">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Classic Lazada Left Category Sidebar */}
        <aside className="hidden rounded-lg bg-white p-3 shadow-sm dark:bg-gray-900 lg:col-span-3 lg:block">
          <div className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-gray-400">
            Categories
          </div>
          <ul className="m-0 list-none space-y-1 p-0">
            {sideLinks.map((c) => (
              <li key={c.to}>
                <Link
                  to={c.to}
                  className="flex items-center justify-between rounded-md px-2.5 py-2 text-sm text-gray-700 transition hover:bg-orange-50 hover:font-medium hover:text-lazada-orange dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <span>{c.label}</span>
                  <RightOutlined className="text-[10px] opacity-60" />
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/shop/faxhion-official"
                className="flex items-center justify-between rounded-md px-2.5 py-2 text-sm font-medium text-[#E91E63] hover:bg-pink-50 dark:hover:bg-gray-800"
              >
                <span>Faxhion Official Mall</span>
                <RightOutlined className="text-[10px]" />
              </Link>
            </li>
            <li>
              <Link
                to="/seller/dashboard"
                className="flex items-center justify-between rounded-md px-2.5 py-2 text-sm font-medium text-[#0F146D] hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-gray-800"
              >
                <span>Open Your Shop</span>
                <RightOutlined className="text-[10px]" />
              </Link>
            </li>
          </ul>
        </aside>

        {/* Lazada Main Promotional Hero Banner */}
        <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-[#0F146D] via-[#1A237E] to-[#F57224] p-6 text-white shadow-sm md:p-10 lg:col-span-9">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <Tag color="#E91E63" className="!border-0 !px-2.5 !py-0.5 !font-bold">
                <ThunderboltFilled /> MEGA SEASON SALE
              </Tag>
              <h1 className="m-0 text-3xl font-extrabold leading-tight md:text-5xl">
                New Collections <br />
                <span className="text-amber-300">For Everyone</span>
              </h1>
              <p className="max-w-md text-sm text-white/85">
                Shop authentic styles from Faxhion Mall &amp; verified Sellers.
                Stack WELCOME10 + FREESHIP vouchers at checkout!
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  type="primary"
                  size="large"
                  onClick={scrollToNewCollections}
                  className="!h-11 !border-0 !bg-lazada-orange !px-6 !font-bold hover:!bg-lazada-orangeDark"
                >
                  Shop Latest Collection
                </Button>
                <Link to="/shop/faxhion-official">
                  <Button
                    size="large"
                    ghost
                    className="!h-11 !border-white !px-5 !text-white hover:!border-amber-300 hover:!text-amber-300"
                  >
                    Visit Official Mall
                  </Button>
                </Link>
              </div>
            </div>
            <div className="flex justify-center md:col-span-5">
              <img
                src={hero_img}
                alt="Faxhion Collection"
                className="max-h-72 w-auto object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Lazada Trust & Service Pills */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            icon: <SafetyCertificateOutlined className="text-xl text-[#E91E63]" />,
            title: "Faxhion Mall",
            desc: "100% Authentic Brands",
          },
          {
            icon: <CarOutlined className="text-xl text-lazada-orange" />,
            title: "Free Shipping",
            desc: "Orders over $100 or FREESHIP",
          },
          {
            icon: <ThunderboltFilled className="text-xl text-amber-500" />,
            title: "Flash Deals",
            desc: "Up to 40% off daily",
          },
          {
            icon: <RollbackOutlined className="text-xl text-[#2ABBE8]" />,
            title: "7-Day Returns",
            desc: "Easy RMA & Escrow protection",
          },
        ].map((pill) => (
          <div
            key={pill.title}
            className="flex items-center gap-3 rounded-lg bg-white p-3.5 shadow-sm dark:bg-gray-900"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-50 dark:bg-gray-800">
              {pill.icon}
            </div>
            <div>
              <div className="text-sm font-bold text-gray-800 dark:text-gray-100">
                {pill.title}
              </div>
              <div className="text-xs text-gray-500">{pill.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Hero;
