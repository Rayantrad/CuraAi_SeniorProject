import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/UserContext";

function PublicRoute({ children }) {
  const { isAuth, user } = useAuth();


  if (isAuth) {
    let dashboardPath = "/patient-dashboard"; // Default fallback

    if (user?.Role === "Admin") {
        dashboardPath = "/admin-dashboard";
    } else if (user?.Role === "Doctor") {
        dashboardPath = "/doctor-dashboard";
    }

    return <Navigate to={dashboardPath} replace />;
}

  // If not logged in, allow them to see the landing page/login
  return children;
}

export default PublicRoute;