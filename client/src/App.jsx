import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import ErrorBoundary from "./components/ErrorBoundary";
import { Login, Register } from "./pages/AuthPages";
import {
  PatientHome,
  FindDoctors,
  PatientAppointments,
  Profile,
  DoctorHome,
  DoctorAppointments,
  DoctorAvailability,
  DoctorProfile,
  DoctorPending,
} from "./pages/DashboardPages";
import {
  AdminHome,
  AdminDoctors,
  AdminPatients,
  AdminAppointments,
  AdminSpecialties,
} from "./pages/AdminPages";
import {
  SymptomChecker,
  PatientPrescriptions,
  AdminPrescriptions,
  CheckInPage,
} from "./pages/FeaturePages";
function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading)
    return <div className="grid min-h-screen place-items-center">Loading…</div>;
  return <Navigate to={user ? `/${user.role}` : "/login"} replace />;
}
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/doctor-register" element={<Register doctor />} />
      <Route element={<ProtectedRoute roles={["patient"]} />}>
        <Route path="/patient" element={<DashboardLayout />}>
          <Route index element={<PatientHome />} />
          <Route path="doctors" element={<FindDoctors />} />
          <Route path="symptoms" element={<SymptomChecker />} />
          <Route path="appointments" element={<PatientAppointments />} />
          <Route path="prescriptions" element={<PatientPrescriptions />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute roles={["doctor"]} />}>
        <Route path="/doctor" element={<DashboardLayout />}>
          <Route index element={<DoctorHome />} />
          <Route path="appointments" element={<DoctorAppointments />} />
          <Route path="check-in" element={<CheckInPage />} />
          <Route path="availability" element={<DoctorAvailability />} />
          <Route path="profile" element={<DoctorProfile />} />
        </Route>
        <Route path="/doctor/pending" element={<DoctorPending />} />
      </Route>
      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<AdminHome />} />
          <Route path="doctors" element={<AdminDoctors />} />
          <Route path="patients" element={<AdminPatients />} />
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="prescriptions" element={<AdminPrescriptions />} />
          <Route path="check-in" element={<CheckInPage />} />
          <Route path="specialties" element={<AdminSpecialties />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
