import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Table, Input, Select, Button, Tag } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { usersApi } from "@/lib/api/users.api";
import { ROLES } from "@/constants/enums";
import ConfirmModal from "@/components/common/ConfirmModal";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  const loadUsers = async (q = search) => {
    setLoading(true);
    try {
      const list = await usersApi.listUsersAdmin(q);
      setUsers(list || []);
    } catch (error) {
      toast.error(error.message || "Failed to load users");
    } finally {
      setLoading(false);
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

  const columns = [
    {
      title: "User",
      dataIndex: "username",
      render: (name) => <strong>{name}</strong>,
    },
    { title: "Email", dataIndex: "email" },
    {
      title: "Role",
      dataIndex: "role",
      render: (role, u) => (
        <Select
          size="small"
          style={{ width: 120 }}
          value={role}
          onChange={(val) =>
            setPendingAction({
              userId: u.id,
              payload: { role: val },
              title: "Change User Role",
              message: `Change role of ${u.username} to ${val}?`,
            })
          }
          options={[
            { value: ROLES.CUSTOMER, label: "CUSTOMER" },
            { value: ROLES.SELLER, label: "SELLER" },
            { value: ROLES.ADMIN, label: "ADMIN" },
          ]}
        />
      ),
    },
    {
      title: "Orders / Cancels",
      render: (_, u) => `${u.totalOrdersCount} / ${u.cancelCount}`,
    },
    {
      title: "Status",
      render: (_, u) => (
        <Tag color={u.anonymizedAt ? "default" : u.isActive ? "green" : "red"}>
          {u.anonymizedAt ? "Anonymized" : u.isActive ? "Active" : "Blocked"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      render: (_, u) => (
        <Button
          size="small"
          danger={u.isActive}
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
        </Button>
      ),
    },
  ];

  return (
    <Card
      title={`User Management (${users.length})`}
      className="shadow-sm"
      extra={
        <div className="flex gap-2">
          <Input
            placeholder="Search username or email..."
            prefix={<SearchOutlined className="text-slate-400" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onPressEnter={() => loadUsers(search)}
            style={{ width: 240 }}
          />
          <Button
            type="primary"
            onClick={() => loadUsers(search)}
            className="bg-[#F57224] hover:bg-[#D85B12] border-0"
          >
            Search
          </Button>
        </div>
      }
    >
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={users}
        scroll={{ x: 720 }}
        pagination={{ pageSize: 10 }}
      />

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.title}
        message={pendingAction?.message}
        danger={pendingAction?.danger}
        onConfirm={handleConfirm}
        onCancel={() => setPendingAction(null)}
      />
    </Card>
  );
};

export default UserManagement;
