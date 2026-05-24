import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../Context/UserContext";

function ProtectedRoutes({ children, roles }) {
  const { isAuth, user } = useAuth();
  const location = useLocation();

  // If not authenticated → redirect to login
  if (!isAuth) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // If roles are required and user role does not match → redirect
  if (roles && !roles.includes(user?.Role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Otherwise render the protected children
  return children;
}

export default ProtectedRoutes;