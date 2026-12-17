import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "../CategoryManagement/CategoryManagement.css";
import { auditLogsApi } from "@/lib/api/audit-logs.api";

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    auditLogsApi
      .listAdmin(100)
      .then((list) => setLogs(list))
      .catch((err) => toast.error(err.message || "Failed to load audit logs"));
  }, []);

  return (
    <div className="admin-panel-card">
      <h1>Security &amp; Activity Audit Logs ({logs.length})</h1>
      <div className="fx-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Target</th>
              <th>Metadata</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l._id}>
                <td style={{ whiteSpace: "nowrap" }}>
                  {new Date(l.createdAt).toLocaleString()}
                </td>
                <td>
                  <strong>{l.actorName}</strong> ({l.actorRole})
                </td>
                <td><code>{l.action}</code></td>
                <td>{l.targetType} #{l.targetId}</td>
                <td style={{ fontSize: "12px", color: "var(--fx-muted)" }}>
                  {l.metadata ? JSON.stringify(l.metadata) : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogs;
