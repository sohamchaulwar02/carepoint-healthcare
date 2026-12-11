import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Show loading screen while checking authentication
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-sm font-medium text-slate-500">
        Loading your workspace…
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check whether the user's role is authorized
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  // Redirect unapproved doctors to the pending page
  if (
    user.role === "doctor" &&
    user.approvalStatus !== "approved" &&
    !location.pathname.endsWith("/pending")
  ) {
    return <Navigate to="/doctor/pending" replace />;
  }

  // Allow access to the requested route
  return <Outlet />;
}
