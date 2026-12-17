import { Link } from "react-router-dom";
import { Result, Button } from "antd";

const ForbiddenPage = () => (
  <div className="lazada-container py-16">
    <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm py-8">
      <Result
        status="403"
        title="403 — Access Denied"
        subTitle="Sorry, you do not have permission to access this area."
        extra={
          <Link to="/">
            <Button
              type="primary"
              className="bg-[#F57224] hover:bg-[#D85B12] border-0"
            >
              Return to Storefront
            </Button>
          </Link>
        }
      />
    </div>
  </div>
);

export default ForbiddenPage;
