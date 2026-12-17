import { Link } from "react-router-dom";
import { Result, Button } from "antd";

const NotFoundPage = () => (
  <div className="lazada-container py-16">
    <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm py-8">
      <Result
        status="404"
        title="404 — Page Not Found"
        subTitle="The page you are looking for does not exist or has been moved."
        extra={
          <Link to="/">
            <Button
              type="primary"
              className="bg-[#F57224] hover:bg-[#D85B12] border-0"
            >
              Back to Home
            </Button>
          </Link>
        }
      />
    </div>
  </div>
);

export default NotFoundPage;
