import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "./CSS/LoginSignup.css";
import { useAuth } from "@/context/AuthContext";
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
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const changeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());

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
        navigate("/admin/list_product", { replace: true });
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

  const handleContinue = () => {
    if (state === "Login") handleLogin();
    else if (state === "Signup") handleSignup();
    else if (state === "Forgot") handleForgotPassword();
    else if (state === "Reset") handleResetPassword();
  };

  return (
    <div className="loginsignup">
      <div className="loginsignup-container">
        <h1>
          {state === "Forgot"
            ? "Forgot Password"
            : state === "Reset"
              ? "Reset Password"
              : state}
        </h1>
        <div className="loginsignup-fields">
          {state === "Signup" && (
            <input
              value={formData.username}
              onChange={changeHandler}
              type="text"
              name="username"
              placeholder="Your Name"
            />
          )}
          <input
            value={formData.email}
            onChange={changeHandler}
            type="email"
            name="email"
            placeholder="Email Address"
          />
          {state === "Reset" && (
            <input
              value={formData.otpCode}
              onChange={changeHandler}
              type="text"
              name="otpCode"
              maxLength={6}
              placeholder="6-Digit OTP Code"
            />
          )}
          {state !== "Forgot" && (
            <input
              value={formData.password}
              onChange={changeHandler}
              type="password"
              name="password"
              placeholder={state === "Reset" ? "New Password" : "Password"}
            />
          )}
          {state === "Signup" && (
            <input
              value={formData.confirmPassword}
              onChange={changeHandler}
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
            />
          )}
        </div>
        <button
          className={agreed || state !== "Signup" ? "enabled" : "disabled"}
          disabled={submitting}
          onClick={handleContinue}
        >
          {submitting
            ? "Processing..."
            : state === "Forgot"
              ? "Send OTP"
              : state === "Reset"
                ? "Reset Password"
                : "Continue"}
        </button>

        {state === "Login" && (
          <>
            <div className="loginsignup-login">
              Forgot password?{" "}
              <span onClick={() => setState("Forgot")}>Reset via OTP</span>
            </div>
            <div className="loginsignup-login">
              Create an account?{" "}
              <span onClick={() => setState("Signup")}>Click here</span>
            </div>
          </>
        )}

        {state !== "Login" && (
          <div className="loginsignup-login">
            Back to{" "}
            <span onClick={() => setState("Login")}>Login</span>
          </div>
        )}

        {state === "Signup" && (
          <div className="loginsignup-agree">
            <input
              type="checkbox"
              id="policy"
              checked={agreed}
              onChange={() => setAgreed(!agreed)}
            />
            <label htmlFor="policy">
              By continuing, I agree to the terms of use &amp; privacy policy.
            </label>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginSignup;
