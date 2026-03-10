import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { logoutUser } from "../../api/authlogin";
import { removeToken } from "../../utils/tokenStorage";
import Button from "../../components/ButtonComponent/Button";
import "./Dashboard.css";

// ─── ANIMATION VARIANTS ──────────────────────────────────────────────────────

const pageVariant = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
  exit:    { opacity: 0, transition: { duration: 0.3 } },
};

const headerVariant = {
  hidden:  { opacity: 0, y: -30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const contentVariant = {
  hidden:  { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.2, ease: "easeOut" } },
};

// ─────────────────────────────────────────────────────────────────────────────

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logoutUser();
    } catch (e) {
      console.error(e);
    } finally {
      removeToken();
      navigate("/login");
    }
  };

  return (
    // 1. Page fades in
    <motion.div
      className="dashboardPage"
      variants={pageVariant}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* 2. Header slides down from top */}
      <motion.div
        className="dashboardHeader"
        variants={headerVariant}
        initial="hidden"
        animate="visible"
      >
        <h1>Dashboard</h1>

        {/* 3. Logout button with hover + tap */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            text={loading ? "Logging out..." : "Logout"}
            type="button"
            className="logoutButton"
            onClick={handleLogout}
            disabled={loading}
          />
        </motion.div>
      </motion.div>

      {/* 4. Content slides up from bottom */}
      <motion.div
        className="dashboardContent"
        variants={contentVariant}
        initial="hidden"
        animate="visible"
      >
        <p>Welcome! You are logged in.</p>
      </motion.div>

    </motion.div>
  );
};

export default Dashboard;