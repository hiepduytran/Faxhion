import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import "./CSS/UpdateInformation.css";
import { useShop } from "@/hooks/useShop";
import { useAuth } from "@/hooks/useAuth";
import { pawdRegExp, phoneRegExp } from "@/lib/utils/validation";
import { uploadsApi } from "@/lib/api/uploads.api";
import { usersApi } from "@/lib/api/users.api";
import ConfirmModal from "@/components/common/ConfirmModal";

const schema = z
  .object({
    username: z.string().trim().min(1, "Username is required"),
    email: z.string().trim().min(1, "Email is required").email("Invalid email address"),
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
      .then((list) => setAddresses(list))
      .catch(() => {});
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddress.recipientName || !newAddress.phoneNumber || !newAddress.street || !newAddress.city) {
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

  const imgHandler = (e) => {
    setImage(e.target.files[0] || null);
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onSubmit",
    defaultValues: {
      username: user.username || "",
      avatar_url: user.avatar_url || "",
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
      address: user.address || "",
    },
    resolver: zodResolver(schema),
  });

  const enableEditHandler = (e) => {
    e.preventDefault();
    setEnableEdit(!enableEdit);
  };

  const enableChangePasswordHandler = (e) => {
    e.preventDefault();
    setEnableChangePassword(!enableChangePassword);
    setEnableEdit(false);
    reset();
  };

  const onSubmit = async (data) => {
    try {
      let avatarUrl = user.avatar_url;
      if (image) {
        const uploadRes = await uploadsApi.uploadAvatar(image);
        avatarUrl = uploadRes.avatar_url;
      }

      const payload = {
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

  return (
    <div className="update-infor-container">
      <h1>Update Information</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="avatar-container">
          <img
            src={!image ? user.avatar_url : URL.createObjectURL(image)}
            alt="User avatar"
            width="100px"
            height="100px"
          />
          {!enableEdit && (
            <input onChange={imgHandler} type="file" accept="image/*" />
          )}
        </div>
        <div>
          <label htmlFor="username">Username:</label>
          <input
            disabled={enableEdit}
            {...register("username")}
            id="username"
          />
          {errors.username && (
            <p className="error-mess">{errors.username.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="email">Email:</label>
          <input disabled={enableEdit} {...register("email")} id="email" />
          {errors.email && (
            <p className="error-mess">{errors.email.message}</p>
          )}
        </div>

        <div className="btns change-pw">
          <button onClick={enableChangePasswordHandler}>
            Change Password
          </button>
        </div>

        {enableChangePassword && (
          <>
            <div>
              <label htmlFor="password">Password:</label>
              <input
                {...register("password")}
                type="password"
                id="password"
              />
              {errors.password && (
                <p className="error-mess">{errors.password.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="confirmPassword">Confirm Password:</label>
              <input
                {...register("confirmPassword")}
                type="password"
                id="confirmPassword"
              />
              {errors.confirmPassword && (
                <p className="error-mess">{errors.confirmPassword.message}</p>
              )}
            </div>
          </>
        )}

        <div>
          <label htmlFor="phoneNumber">Phone Number:</label>
          <input
            disabled={enableEdit}
            {...register("phoneNumber")}
            id="phoneNumber"
          />
          {errors.phoneNumber && (
            <p className="error-mess">{errors.phoneNumber.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="address">Address:</label>
          <input
            disabled={enableEdit}
            {...register("address")}
            id="address"
          />
          {errors.address && (
            <p className="error-mess">{errors.address.message}</p>
          )}
        </div>
        <div className="btns">
          <button onClick={enableEditHandler}>
            {enableEdit ? "Edit" : "Cancel"}
          </button>
          <button disabled={enableEdit} type="submit">
            Submit
          </button>
        </div>
      </form>

      <div style={{ marginTop: "40px", borderTop: "1px solid #e5e7eb", paddingTop: "24px" }}>
        <h2>Shipping Address Book ({addresses.length})</h2>
        {addresses.map((addr) => (
          <div
            key={addr.id}
            style={{
              padding: "12px",
              border: addr.isDefault ? "2px solid #6079ff" : "1px solid #e5e7eb",
              borderRadius: "8px",
              marginBottom: "10px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div>
              <strong>[{addr.label}] {addr.recipientName}</strong> ({addr.phoneNumber})
              {addr.isDefault && (
                <span style={{ marginLeft: "8px", color: "#6079ff", fontSize: "12px", fontWeight: 600 }}>
                  DEFAULT
                </span>
              )}
              <div style={{ fontSize: "13px", color: "#4b5563" }}>
                {[addr.street, addr.ward, addr.district, addr.city].filter(Boolean).join(", ")}
              </div>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              {!addr.isDefault && (
                <button type="button" onClick={() => handleSetDefaultAddress(addr.id)}>
                  Set Default
                </button>
              )}
              <button type="button" onClick={() => handleDeleteAddress(addr.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}

        <form onSubmit={handleAddAddress} style={{ marginTop: "16px", display: "grid", gap: "8px" }}>
          <h3>Add New Address</h3>
          <input
            placeholder="Label (Home / Office)"
            value={newAddress.label}
            onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
          />
          <input
            placeholder="Recipient Name"
            value={newAddress.recipientName}
            onChange={(e) => setNewAddress({ ...newAddress, recipientName: e.target.value })}
          />
          <input
            placeholder="Phone Number"
            value={newAddress.phoneNumber}
            onChange={(e) => setNewAddress({ ...newAddress, phoneNumber: e.target.value })}
          />
          <input
            placeholder="Street Address"
            value={newAddress.street}
            onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
          />
          <input
            placeholder="Ward / District"
            value={newAddress.district}
            onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
          />
          <input
            placeholder="City / Province"
            value={newAddress.city}
            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
          />
          <button type="submit">Save Address</button>
        </form>
      </div>

      <div style={{ marginTop: "36px", borderTop: "1px solid #fecaca", paddingTop: "20px" }}>
        <h3 style={{ color: "#dc2626" }}>Privacy &amp; Account Deletion</h3>
        <p style={{ fontSize: "13px", color: "var(--fx-muted)" }}>
          Request permanent anonymization and deactivation of your personal data.
        </p>
        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          style={{
            padding: "8px 16px",
            background: "#dc2626",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Delete / Anonymize My Account
        </button>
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
