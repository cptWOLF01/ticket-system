
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute() {
  // Check whether the user is logged in.
  const { isAuthenticated } = useAuth();

  // Redirect logged-out users to login.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Allow logged-in users to access the requested page.
  return <Outlet />;
}

export default ProtectedRoute;
