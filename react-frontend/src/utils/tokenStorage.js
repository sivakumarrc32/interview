import axios from "axios";
import api from "../api/api";

const TOKEN_KEY = "accessToken";

let inMemoryToken = null; // accessToken lives in memory only — never stored anywhere visible

// ─── SAVE ─────────────────────────────────────────────────────────────────────
export const saveToken = (token, remember) => {
  inMemoryToken = token; // always store in memory

  if (remember) {
    localStorage.setItem("rememberMe", "true"); // just a flag, not the token
  } else {
    localStorage.removeItem("rememberMe");
  }
};

// ─── GET ──────────────────────────────────────────────────────────────────────
export const getToken = () => {
  return inMemoryToken;
};

// ─── REMOVE ───────────────────────────────────────────────────────────────────
export const removeToken = () => {
  inMemoryToken = null;
  localStorage.removeItem("rememberMe");
};

// ─── IS REMEMBERED ────────────────────────────────────────────────────────────
// Checks if user previously logged in with "Remember me" checked
export const isRemembered = () => {
  return localStorage.getItem("rememberMe") === "true";
};

// ─── REFRESH ON STARTUP ───────────────────────────────────────────────────────
// Called when app loads — silently gets a new accessToken using the httpOnly cookie
// Only called if user previously checked "Remember me"
export const refreshOnStartup = async () => {
  try {
    const { data } = await api.post("/auth/refresh");
    inMemoryToken = data.accessToken; // store new token in memory
    return true;
  } catch (e) {
    inMemoryToken = null; // refresh failed — user must log in again
    return false;
  }
};
