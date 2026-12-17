import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Table, Tag } from "antd";
import { auditLogsApi } from "@/lib/api/audit-logs.api";

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auditLogsApi
      .listAdmin(100)
      .then((list) => setLogs(list || []))
      .catch((err) => toast.error(err.message || "Failed to load audit logs"))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    {
      title: "Time",
      dataIndex: "createdAt",
      render: (t) => (
        <span className="whitespace-nowrap text-xs">
          {new Date(t).toLocaleString()}
        </span>
      ),
    },
    {
      title: "Actor",
      render: (_, l) => (
        <div>
          <strong>{l.actorName}</strong>{" "}
          <Tag className="ml-1 text-[10px]">{l.actorRole}</Tag>
        </div>
      ),
    },
    {
      title: "Action",
      dataIndex: "action",
      render: (a) => <Tag color="blue">{a}</Tag>,
    },
    {
      title: "Target",
      render: (_, l) => (
        <span className="text-xs">
          {l.targetType} #{l.targetId}
        </span>
      ),
    },
    {
      title: "Metadata",
      dataIndex: "metadata",
      render: (m) => (
        <span className="text-xs text-slate-500 break-all">
          {m ? JSON.stringify(m) : "—"}
        </span>
      ),
    },
  ];

  return (
    <Card
      title={`Security & Activity Audit Logs (${logs.length})`}
      className="shadow-sm"
    >
      <Table
        rowKey={(r) => r._id || r.id}
        loading={loading}
        columns={columns}
        dataSource={logs}
        scroll={{ x: 760 }}
        pagination={{ pageSize: 15 }}
      />
    </Card>
  );
};

export default AuditLogs;
