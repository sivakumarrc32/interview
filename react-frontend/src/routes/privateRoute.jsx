import { Navigate } from "react-router-dom";
import { getToken } from "../utils/tokenStorage"; // ✅ checks both storages

export default function PrivateRoute({ children }) {
  const token = getToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}