import { useState } from "react";
import { Input, Button } from "antd";
import { MailOutlined } from "@ant-design/icons";
import toast from "react-hot-toast";

const NewsLetter = () => {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Subscribed! Watch your inbox for exclusive Faxhion vouchers.");
    setEmail("");
  };

  return (
    <section className="lazada-container mt-5 mb-2">
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm px-6 py-8 md:px-10 md:py-10 text-center">
        <div className="max-w-xl mx-auto space-y-3">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-orange-50 dark:bg-orange-950/40 text-[#F57224] text-xl">
            <MailOutlined />
          </div>
          <h2 className="m-0 text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100">
            Get Exclusive Offers On Your Email
          </h2>
          <p className="m-0 text-sm text-slate-500 dark:text-slate-400">
            Subscribe to our newsletter for flash sale alerts, LazMall drops, and instant voucher codes.
          </p>
          <form
            onSubmit={handleSubscribe}
            className="flex flex-col sm:flex-row gap-2 pt-2 max-w-md mx-auto"
          >
            <Input
              type="email"
              size="large"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              prefix={<MailOutlined className="text-slate-400" />}
              className="flex-1"
            />
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-semibold px-6"
            >
              Subscribe
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default NewsLetter;
