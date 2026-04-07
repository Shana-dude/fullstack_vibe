import { Navigate, useLocation } from "react-router-dom";
import { getStoredAuth } from "../api.js";

export default function ProtectedRoute({ children, roles }) {
  const location = useLocation();
  const auth = getStoredAuth();

  if (!auth?.token || !auth?.user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length && !roles.includes(auth.user.role)) {
    if (auth.user.role === "admin") {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/worker" replace />;
  }

  return children;
}
