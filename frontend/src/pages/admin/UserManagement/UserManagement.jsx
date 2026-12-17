import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "../CategoryManagement/CategoryManagement.css";
import { usersApi } from "@/lib/api/users.api";
import { ROLES } from "@/constants/enums";
import ConfirmModal from "@/components/common/ConfirmModal";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  const loadUsers = async (q = search) => {
    try {
      const list = await usersApi.listUsersAdmin(q);
      setUsers(list);
    } catch (error) {
      toast.error(error.message || "Failed to load users");
    }
  };

  useEffect(() => {
    loadUsers("");
  }, []);

  const handleConfirm = async () => {
    if (!pendingAction) return;
    try {
      await usersApi.adminUpdateUser(pendingAction.userId, pendingAction.payload);
      toast.success("User updated");
      setPendingAction(null);
      await loadUsers();
    } catch (error) {
      toast.error(error.message || "Failed to update user");
    }
  };

  return (
    <div className="admin-panel-card">
      <h1>User Management ({users.length})</h1>
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          placeholder="Search username or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid #d1d5db", flex: 1, maxWidth: "320px" }}
        />
        <button type="button" className="admin-primary-btn" onClick={() => loadUsers(search)}>
          Search
        </button>
      </div>

      <div className="fx-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Orders / Cancels</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.username}</strong></td>
                <td>{u.email}</td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) =>
                      setPendingAction({
                        userId: u.id,
                        payload: { role: e.target.value },
                        title: "Change User Role",
                        message: `Change role of ${u.username} to ${e.target.value}?`,
                      })
                    }
                  >
                    <option value={ROLES.CUSTOMER}>CUSTOMER</option>
                    <option value={ROLES.SELLER}>SELLER</option>
                    <option value={ROLES.ADMIN}>ADMIN</option>
                  </select>
                </td>
                <td>
                  {u.totalOrdersCount} / {u.cancelCount}
                </td>
                <td>
                  <span className={`admin-badge ${u.isActive ? "active" : "inactive"}`}>
                    {u.anonymizedAt ? "Anonymized" : u.isActive ? "Active" : "Blocked"}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className={`admin-action-btn ${u.isActive ? "danger" : ""}`}
                    onClick={() =>
                      setPendingAction({
                        userId: u.id,
                        payload: { isActive: !u.isActive },
                        title: u.isActive ? "Block User" : "Unblock User",
                        message: `${u.isActive ? "Block" : "Activate"} account "${u.email}"?`,
                        danger: u.isActive,
                      })
                    }
                  >
                    {u.isActive ? "Block" : "Unblock"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.title}
        message={pendingAction?.message}
        danger={pendingAction?.danger}
        onConfirm={handleConfirm}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
};

export default UserManagement;
