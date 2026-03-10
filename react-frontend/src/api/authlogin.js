import api from "./api";

export const loginUser = async (data) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

export const signupUser = async (data) => {
  const response = await api.post("/auth/signup", data);
  return response.data;
};

export const logoutUser = async () => {
  // Tell backend to clear the httpOnly cookie
  // You cannot clear httpOnly cookies from frontend JS — only the server can do it
  await api.post("/auth/logout");
};

export const refreshUser = async () => {
  const response = await api.post("/auth/refresh");
  return response.data;
};