import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./Login.css";
import Input from "../../components/InputComponent/Input";
import Button from "../../components/ButtonComponent/Button";
import { EyeSlash, Eye } from "@boxicons/react";
import { loginUser } from "../../api/authlogin";
import { saveToken } from "../../utils/tokenStorage";

// ─── ANIMATION VARIANTS ──────────────────────────────────────────────────────

const pageVariant = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
  exit:   { opacity: 0, transition: { duration: 0.3 } },
};

const leftVariant = {
  hidden:  { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const rightVariant = {
  hidden:  { opacity: 0, x: 60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// custom={i} lets each field use a different delay for stagger effect
const fieldVariant = {
  hidden:  { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" },
  }),
};

// ─────────────────────────────────────────────────────────────────────────────

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    showPassword: false,
    rememberMe: false,
  });

  const [errors, setErrors]   = useState({ email: "", password: "" });
  const [apiError, setApiError] = useState("");

  const validate = (name, value) => {
    let error = "";
    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value) error = "Email is required";
      else if (!emailRegex.test(value)) error = "Enter valid email (example@gmail.com)";
    }
    if (name === "password") {
      if (!value) error = "Password is required";
      else if (value.length < 6) error = "Password must be at least 6 characters";
    }
    setErrors((prev) => ({ ...prev, [name]: error }));
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validate(name, value);
  };

  const togglePassword = () =>
    setFormData((prev) => ({ ...prev, showPassword: !prev.showPassword }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const emailError    = validate("email", formData.email);
    const passwordError = validate("password", formData.password);
    if (emailError || passwordError) return;

    try {
      const data = await loginUser({ email: formData.email, password: formData.password });
      saveToken(data.accessToken, formData.rememberMe);
      navigate("/dashboard");
    } catch (e) {
      console.error(e);
      const message = e?.response?.data?.message || "Login failed. Please try again.";
      setApiError(Array.isArray(message) ? message.join(", ") : message);
    }
  };

  return (
    // 1. Whole page fades in on mount
    <motion.div
      className="LoginPage"
      variants={pageVariant}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <div className="loginContainer">

        {/* 2. Left image slides in from the left */}
        <motion.div
          className="leftSide"
          variants={leftVariant}
          initial="hidden"
          animate="visible"
        >
          <img src="/login.png" alt="login" />
        </motion.div>

        {/* 3. Right form slides in from the right */}
        <motion.div
          className="rightSide"
          variants={rightVariant}
          initial="hidden"
          animate="visible"
        >
          <h2 className="heading">Login to your account</h2>
          <form className="formContainer" onSubmit={handleSubmit}>

            {/* 4. Each field fades + slides up with staggered delay */}
            <motion.div className="inputGroup" variants={fieldVariant} custom={0} initial="hidden" animate="visible">
              <Input
                type="email" name="email" value={formData.email}
                onChange={handleChange} label="Email"
                className={`input ${errors.email ? "errorInput" : formData.email ? "successInput" : ""}`}
              />
              {errors.email && (
                <motion.p className="errorText" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>
                  {errors.email}
                </motion.p>
              )}
            </motion.div>

            <motion.div className="inputGroup" variants={fieldVariant} custom={1} initial="hidden" animate="visible">
              <div className="passwordField">
                <Input
                  type={formData.showPassword ? "text" : "password"}
                  name="password" value={formData.password}
                  onChange={handleChange} label="Password"
                  className={`input ${errors.password ? "errorInput" : formData.password ? "successInput" : ""}`}
                />
                <span className="eyeIcon" onClick={togglePassword}>
                  {formData.showPassword ? <Eye /> : <EyeSlash />}
                </span>
              </div>
              {errors.password && (
                <motion.p className="errorText" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>
                  {errors.password}
                </motion.p>
              )}
            </motion.div>

            <motion.div className="rememberContainer" variants={fieldVariant} custom={2} initial="hidden" animate="visible">
              <div className="rememberMe">
                <input
                  type="checkbox" id="rememberMe" checked={formData.rememberMe}
                  onChange={(e) => setFormData((prev) => ({ ...prev, rememberMe: e.target.checked }))}
                />
                <label htmlFor="rememberMe">Remember me</label>
              </div>
              <span className="forgotPassword">Forgot Password?</span>
            </motion.div>

            {apiError && (
              <motion.p className="errorText" style={{ textAlign: "center" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {apiError}
              </motion.p>
            )}

            {/* 5. Button bounces slightly on hover and tap */}
            <motion.div
              variants={fieldVariant} custom={3} initial="hidden" animate="visible"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
            >
              <Button text="Login" type="submit" />
            </motion.div>

            <motion.span className="signupLink" variants={fieldVariant} custom={4} initial="hidden" animate="visible">
              Don't have an account? <Link to="/signup">Sign Up</Link>
            </motion.span>

          </form>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Login;