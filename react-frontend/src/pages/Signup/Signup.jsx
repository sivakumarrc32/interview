import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./Signup.css";
import Input from "../../components/InputComponent/Input";
import Button from "../../components/ButtonComponent/Button";
import { EyeSlash, Eye } from "@boxicons/react";
import { signupUser } from "../../api/authlogin";
import { saveToken } from "../../utils/tokenStorage";

// ─── ANIMATION VARIANTS ──────────────────────────────────────────────────────

const pageVariant = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
  exit:    { opacity: 0, transition: { duration: 0.3 } },
};

const leftVariant = {
  hidden:  { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const rightVariant = {
  hidden:  { opacity: 0, x: 60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const fieldVariant = {
  hidden:  { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" },
  }),
};

// ─────────────────────────────────────────────────────────────────────────────

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    showPassword: false,
  });

  const [errors, setErrors]     = useState({ email: "", username: "", password: "" });
  const [apiError, setApiError] = useState("");

  const validate = (name, value) => {
    let error = "";
    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value) error = "Email is required";
      else if (!emailRegex.test(value)) error = "Enter valid email (example@gmail.com)";
    }
    if (name === "username") {
      if (!value) error = "Username is required";
      else if (value.length < 3) error = "Username must be at least 3 characters";
    }
    if (name === "password") {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
      if (!value) error = "Password is required";
      else if (!passwordRegex.test(value))
        error = "Password must contain uppercase, lowercase, number and be 8+ characters";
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
    const usernameError = validate("username", formData.username);
    const passwordError = validate("password", formData.password);
    if (emailError || usernameError || passwordError) return;

    try {
      const data = await signupUser({
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
      saveToken(data.accessToken, false);
      navigate("/dashboard");
    } catch (e) {
      console.error(e);
      const message = e?.response?.data?.message || "Signup failed. Please try again.";
      setApiError(Array.isArray(message) ? message.join(", ") : message);
    }
  };

  return (
    // 1. Whole page fades in
    <motion.div
      className="signupPage"
      variants={pageVariant}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <div className="signupContainer">

        {/* 2. Left image slides in from left */}
        <motion.div
          className="leftSide"
          variants={leftVariant}
          initial="hidden"
          animate="visible"
        >
          <img src="/signup.jpg" alt="" />
        </motion.div>

        {/* 3. Right form slides in from right */}
        <motion.div
          className="rightSide"
          variants={rightVariant}
          initial="hidden"
          animate="visible"
        >
          <h2 className="heading">Sign up to your account</h2>
          <form className="formContainer" onSubmit={handleSubmit}>

            {/* 4. Staggered field animations */}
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
              <Input
                type="text" name="username" value={formData.username}
                onChange={handleChange} label="Username"
                className={`input ${errors.username ? "errorInput" : formData.username ? "successInput" : ""}`}
              />
              {errors.username && (
                <motion.p className="errorText" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>
                  {errors.username}
                </motion.p>
              )}
            </motion.div>

            <motion.div className="passwordField inputGroup" variants={fieldVariant} custom={2} initial="hidden" animate="visible">
              <Input
                type={formData.showPassword ? "text" : "password"}
                name="password" value={formData.password}
                onChange={handleChange} label="Password"
                className={`input ${errors.password ? "errorInput" : formData.password ? "successInput" : ""}`}
              />
              <span className="eyeIcon" onClick={togglePassword}>
                {formData.showPassword ? <Eye /> : <EyeSlash />}
              </span>
              {errors.password && (
                <motion.p className="errorText" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>
                  {errors.password}
                </motion.p>
              )}
            </motion.div>

            {apiError && (
              <motion.p className="errorText" style={{ textAlign: "center" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {apiError}
              </motion.p>
            )}

            {/* 5. Button with hover + tap animation */}
            <motion.div
              variants={fieldVariant} custom={3} initial="hidden" animate="visible"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
            >
              <Button text="Sign up" type="submit" className="button" />
            </motion.div>

          </form>

          <motion.p className="signupText" variants={fieldVariant} custom={4} initial="hidden" animate="visible">
            Already have an account? <Link to="/login">Login</Link>
          </motion.p>

        </motion.div>
      </div>
    </motion.div>
  );
};

export default Signup;