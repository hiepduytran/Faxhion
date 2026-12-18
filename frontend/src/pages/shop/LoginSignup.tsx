import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Input, Button, Checkbox, Tabs, Divider } from "antd";
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  SafetyOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/hooks/useAuth";
import { authApi } from "@/lib/api/auth.api";
import { ROLES } from "@/constants/enums";

const LoginSignup = () => {
  const navigate = useNavigate();
  const { login, signup } = useAuth();
  const [state, setState] = useState("Login"); // Login | Signup | Forgot | Reset
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    otpCode: "",
  });
  const [agreed, setAgreed] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const changeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      toast.error("Please enter email and password");
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({
        email: formData.email,
        password: formData.password,
      });
      toast.success("Login successful");
      if (res.user?.role === ROLES.ADMIN) {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      toast.error(error.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async () => {
    if (!agreed) {
      toast.error("Please agree to the terms of use & privacy policy");
      return;
    }
    if (!formData.username.trim()) {
      toast.error("Please enter your username");
      return;
    }
    if (!validateEmail(formData.email)) {
      toast.error("Invalid email address");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
      toast.success("Account created successfully");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error.message || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!validateEmail(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(formData.email);
      toast.success(
        res.devOtp
          ? `OTP sent! (Dev OTP: ${res.devOtp})`
          : "OTP sent to your email"
      );
      setState("Reset");
    } catch (error) {
      toast.error(error.message || "Failed to send OTP");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!formData.otpCode || formData.otpCode.length !== 6) {
      toast.error("Please enter the 6-digit OTP code");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    setSubmitting(true);
    try {
      await authApi.resetPassword({
        email: formData.email,
        code: formData.otpCode,
        newPassword: formData.password,
      });
      toast.success("Password reset successfully! Please log in.");
      setState("Login");
    } catch (error) {
      toast.error(error.message || "Failed to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinue = (e) => {
    e.preventDefault();
    if (state === "Login") handleLogin();
    else if (state === "Signup") handleSignup();
    else if (state === "Forgot") handleForgotPassword();
    else if (state === "Reset") handleResetPassword();
  };

  return (
    <div className="lazada-container py-10 md:py-14">
      <div className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#0F146D] to-[#1E28A0] px-6 py-5 text-white">
          <h1 className="m-0 text-xl font-extrabold text-white">
            Welcome to FAXHION
          </h1>
          <p className="m-0 mt-1 text-xs text-white/80">
            {state === "Forgot"
              ? "Reset your password via 6-digit OTP"
              : state === "Reset"
              ? "Enter OTP code and choose a new password"
              : "Sign in or create an account to start shopping"}
          </p>
        </div>

        <div className="p-6">
          {(state === "Login" || state === "Signup") && (
            <Tabs
              centered
              activeKey={state}
              onChange={(key) => setState(key)}
              items={[
                { key: "Login", label: "Login" },
                { key: "Signup", label: "Sign Up" },
              ]}
            />
          )}

          <form onSubmit={handleContinue} className="space-y-4 mt-2">
            {state === "Signup" && (
              <Input
                size="large"
                prefix={<UserOutlined className="text-slate-400" />}
                name="username"
                placeholder="Your Full Name"
                value={formData.username}
                onChange={changeHandler}
              />
            )}

            <Input
              size="large"
              prefix={<MailOutlined className="text-slate-400" />}
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={changeHandler}
            />

            {state === "Reset" && (
              <Input
                size="large"
                prefix={<SafetyOutlined className="text-slate-400" />}
                name="otpCode"
                maxLength={6}
                placeholder="6-Digit OTP Code"
                value={formData.otpCode}
                onChange={changeHandler}
              />
            )}

            {state !== "Forgot" && (
              <Input.Password
                size="large"
                prefix={<LockOutlined className="text-slate-400" />}
                name="password"
                placeholder={state === "Reset" ? "New Password" : "Password"}
                value={formData.password}
                onChange={changeHandler}
              />
            )}

            {state === "Signup" && (
              <Input.Password
                size="large"
                prefix={<LockOutlined className="text-slate-400" />}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={changeHandler}
              />
            )}

            {state === "Signup" && (
              <Checkbox
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              >
                <span className="text-xs text-slate-500">
                  I agree to the Faxhion Terms of Use &amp; Privacy Policy.
                </span>
              </Checkbox>
            )}

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={submitting}
              className="h-11 font-bold bg-[#F57224] hover:bg-[#D85B12] border-0"
            >
              {state === "Forgot"
                ? "Send OTP"
                : state === "Reset"
                ? "Reset Password"
                : state === "Signup"
                ? "Create Account"
                : "LOGIN"}
            </Button>
          </form>

          <Divider className="my-4" />

          <div className="text-center text-xs text-slate-500 space-y-2">
            {state === "Login" ? (
              <div>
                Forgot your password?{" "}
                <button
                  type="button"
                  onClick={() => setState("Forgot")}
                  className="text-[#F57224] font-semibold bg-transparent border-0 cursor-pointer p-0"
                >
                  Reset via OTP
                </button>
              </div>
            ) : (
              <div>
                Remembered your password?{" "}
                <button
                  type="button"
                  onClick={() => setState("Login")}
                  className="text-[#F57224] font-semibold bg-transparent border-0 cursor-pointer p-0"
                >
                  Back to Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginSignup;
