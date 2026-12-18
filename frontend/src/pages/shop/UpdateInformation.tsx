import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Button, Input, Avatar, Tag, Divider } from "antd";
import {
  UserOutlined,
  EnvironmentOutlined,
  LockOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useShop } from "@/hooks/useShop";
import { useAuth } from "@/hooks/useAuth";
import { pawdRegExp, phoneRegExp } from "@/lib/utils/validation";
import { uploadsApi } from "@/lib/api/uploads.api";
import { usersApi } from "@/lib/api/users.api";
import ConfirmModal from "@/components/common/ConfirmModal";

const schema = z
  .object({
    username: z.string().trim().min(1, "Username is required"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Invalid email address"),
    phoneNumber: z
      .string()
      .trim()
      .min(1, "Phone Number is required")
      .regex(phoneRegExp, "Phone number is not valid"),
    address: z.string().trim().min(1, "Address is required"),
    password: z
      .string()
      .optional()
      .refine(
        (val) => !val || pawdRegExp.test(val),
        "Must contain 8+ characters, letters, a number, and a special character"
      ),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => !data.password || data.password === data.confirmPassword,
    {
      message: "Password must match",
      path: ["confirmPassword"],
    }
  );

const UpdateInformation = () => {
  const { user } = useShop();
  const { refreshUser, logout } = useAuth();
  const [enableEdit, setEnableEdit] = useState(true);
  const [enableChangePassword, setEnableChangePassword] = useState(false);
  const [image, setImage] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    recipientName: user.username || "",
    phoneNumber: user.phoneNumber || "",
    street: "",
    ward: "",
    district: "",
    city: "",
    isDefault: false,
  });

  useEffect(() => {
    usersApi
      .listAddresses()
      .then((list) => setAddresses(list || []))
      .catch(() => {});
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (
      !newAddress.recipientName ||
      !newAddress.phoneNumber ||
      !newAddress.street ||
      !newAddress.city
    ) {
      toast.error("Please fill in recipient, phone, street, and city");
      return;
    }
    try {
      const updated = await usersApi.addAddress(newAddress);
      setAddresses(updated);
      setNewAddress({
        label: "Home",
        recipientName: user.username || "",
        phoneNumber: user.phoneNumber || "",
        street: "",
        ward: "",
        district: "",
        city: "",
        isDefault: false,
      });
      toast.success("Address added");
    } catch (error) {
      toast.error(error.message || "Failed to add address");
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      const updated = await usersApi.setDefaultAddress(addressId);
      setAddresses(updated);
      toast.success("Default address updated");
    } catch (error) {
      toast.error(error.message || "Failed to update default address");
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const updated = await usersApi.deleteAddress(addressId);
      setAddresses(updated);
      toast.success("Address removed");
    } catch (error) {
      toast.error(error.message || "Failed to remove address");
    }
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<any>({
    mode: "onSubmit",
    defaultValues: {
      username: user.username || "",
      avatar_url: user.avatar_url || "",
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
      address: user.address || "",
      password: "",
      confirmPassword: "",
    },
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      let avatarUrl = user.avatar_url;
      if (image) {
        const uploadRes = await uploadsApi.uploadAvatar(image);
        avatarUrl = uploadRes.avatar_url;
      }

      const payload: Record<string, any> = {
        username: data.username,
        email: data.email,
        phoneNumber: data.phoneNumber,
        address: data.address,
        avatar_url: avatarUrl,
      };
      if (enableChangePassword && data.password) {
        payload.password = data.password;
      }

      const res = await usersApi.updateMe(payload);
      if (res.success) {
        toast.success("Information updated successfully");
        await refreshUser();
        setEnableChangePassword(false);
        setEnableEdit(true);
      }
    } catch (error) {
      toast.error(error.message || "Failed to update information");
    }
  };

  const inputClass =
    "w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 disabled:bg-slate-100 dark:disabled:bg-slate-800/50 disabled:text-slate-500";

  return (
    <div className="lazada-container py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Profile Form */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <UserOutlined className="text-[#F57224]" />
              My Profile
            </h1>
            <Button
              size="small"
              onClick={() => setEnableEdit(!enableEdit)}
            >
              {enableEdit ? "Edit Profile" : "Cancel"}
            </Button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar
                size={76}
                src={!image ? user.avatar_url : URL.createObjectURL(image)}
                icon={<UserOutlined />}
                className="bg-[#0F146D] shrink-0"
              />
              {!enableEdit && (
                <div>
                  <div className="text-xs text-slate-500 mb-1">
                    Update Avatar Image
                  </div>
                  <input
                    onChange={(e) => setImage(e.target.files?.[0] || null)}
                    type="file"
                    accept="image/*"
                    className="text-xs"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Username
              </label>
              <input
                disabled={enableEdit}
                {...register("username")}
                className={inputClass}
              />
              {errors.username && (
                <p className="text-xs text-red-500 mt-1 mb-0">
                  {String(errors.username.message)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Email
              </label>
              <input
                disabled={enableEdit}
                {...register("email")}
                className={inputClass}
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1 mb-0">
                  {String(errors.email.message)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Phone Number
              </label>
              <input
                disabled={enableEdit}
                {...register("phoneNumber")}
                className={inputClass}
              />
              {errors.phoneNumber && (
                <p className="text-xs text-red-500 mt-1 mb-0">
                  {String(errors.phoneNumber.message)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Default Address
              </label>
              <input
                disabled={enableEdit}
                {...register("address")}
                className={inputClass}
              />
              {errors.address && (
                <p className="text-xs text-red-500 mt-1 mb-0">
                  {String(errors.address.message)}
                </p>
              )}
            </div>

            <Button
              type="dashed"
              icon={<LockOutlined />}
              onClick={() => {
                setEnableChangePassword(!enableChangePassword);
                setEnableEdit(false);
                reset();
              }}
            >
              {enableChangePassword ? "Hide Password Fields" : "Change Password"}
            </Button>

            {enableChangePassword && (
              <div className="space-y-3 p-3.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    New Password
                  </label>
                  <input
                    {...register("password")}
                    type="password"
                    className={inputClass}
                  />
                  {errors.password && (
                    <p className="text-xs text-red-500 mt-1 mb-0">
                      {String(errors.password.message)}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Confirm Password
                  </label>
                  <input
                    {...register("confirmPassword")}
                    type="password"
                    className={inputClass}
                  />
                  {errors.confirmPassword && (
                    <p className="text-xs text-red-500 mt-1 mb-0">
                      {String(errors.confirmPassword.message)}
                    </p>
                  )}
                </div>
              </div>
            )}

            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              disabled={enableEdit}
              className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-bold"
            >
              Save Changes
            </Button>
          </form>

          <Divider />

          <div className="p-4 rounded-md bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 space-y-2">
            <h3 className="m-0 text-sm font-bold text-red-600">
              Privacy &amp; Account Deletion
            </h3>
            <p className="m-0 text-xs text-slate-600 dark:text-slate-400">
              Permanently anonymize your personal data and deactivate your account.
            </p>
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => setShowDeleteModal(true)}
            >
              Delete / Anonymize Account
            </Button>
          </div>
        </div>

        {/* Right: Shipping Address Book */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4">
          <h2 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <EnvironmentOutlined className="text-[#F57224]" />
            Shipping Address Book ({addresses.length})
          </h2>

          <div className="space-y-2.5">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-3.5 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                  addr.isDefault
                    ? "border-[#F57224] bg-orange-50/40 dark:bg-orange-950/20"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Tag color="blue" className="m-0">
                      {addr.label}
                    </Tag>
                    <strong className="text-sm text-slate-900 dark:text-slate-100">
                      {addr.recipientName}
                    </strong>
                    <span className="text-xs text-slate-500">
                      ({addr.phoneNumber})
                    </span>
                    {addr.isDefault && (
                      <Tag color="orange" className="m-0 font-bold">
                        DEFAULT
                      </Tag>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {[addr.street, addr.ward, addr.district, addr.city]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {!addr.isDefault && (
                    <Button
                      size="small"
                      onClick={() => handleSetDefaultAddress(addr.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button
                    size="small"
                    danger
                    onClick={() => handleDeleteAddress(addr.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Divider className="my-2" />

          <form onSubmit={handleAddAddress} className="space-y-3">
            <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
              Add New Address
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Input
                placeholder="Label (Home / Office)"
                value={newAddress.label}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, label: e.target.value })
                }
              />
              <Input
                placeholder="Recipient Name *"
                value={newAddress.recipientName}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, recipientName: e.target.value })
                }
              />
              <Input
                placeholder="Phone Number *"
                value={newAddress.phoneNumber}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, phoneNumber: e.target.value })
                }
              />
              <Input
                placeholder="Street Address *"
                value={newAddress.street}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, street: e.target.value })
                }
              />
              <Input
                placeholder="Ward / District"
                value={newAddress.district}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, district: e.target.value })
                }
              />
              <Input
                placeholder="City / Province *"
                value={newAddress.city}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, city: e.target.value })
                }
              />
            </div>
            <Button
              type="primary"
              htmlType="submit"
              icon={<PlusOutlined />}
              className="bg-[#0F146D] hover:bg-[#1E28A0] border-0"
            >
              Save Address
            </Button>
          </form>
        </div>
      </div>

      <ConfirmModal
        open={showDeleteModal}
        title="Delete & Anonymize Account"
        message="This will permanently anonymize your personal data and deactivate your account. Continue?"
        confirmLabel="Yes, Delete Account"
        danger
        onConfirm={async () => {
          try {
            await usersApi.deleteMyAccount();
            await logout();
            toast.success("Account anonymized and signed out");
            window.location.href = "/";
          } catch (error) {
            toast.error(error.message || "Failed to delete account");
          }
        }}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
};

export default UpdateInformation;
