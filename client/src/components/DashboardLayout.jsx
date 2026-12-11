import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  CalendarDays,
  LayoutDashboard,
  Stethoscope,
  Users,
  UserRound,
  LogOut,
  Clock,
  HeartPulse,
  Menu,
  X,
  Sparkles,
  FileText,
  QrCode,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navs = {
  patient: [
    ["Overview", "/patient", LayoutDashboard],
    ["Find doctors", "/patient/doctors", Stethoscope],
    ["Symptom checker", "/patient/symptoms", Sparkles],
    ["My appointments", "/patient/appointments", CalendarDays],
    ["My prescriptions", "/patient/prescriptions", FileText],
  ],
  doctor: [
    ["Overview", "/doctor", LayoutDashboard],
    ["Appointments", "/doctor/appointments", CalendarDays],
    ["Check-in", "/doctor/check-in", QrCode],
    ["Availability", "/doctor/availability", Clock],
  ],
  admin: [
    ["Overview", "/admin", LayoutDashboard],
    ["Doctors", "/admin/doctors", Stethoscope],
    ["Patients", "/admin/patients", Users],
    ["Appointments", "/admin/appointments", CalendarDays],
    ["Prescriptions", "/admin/prescriptions", FileText],
    ["Check-in", "/admin/check-in", QrCode],
    ["Specialties", "/admin/specialties", HeartPulse],
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role = user?.role?.toLowerCase();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-white transition-transform duration-200 md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-700 text-white shadow-sm ring-1 ring-teal-500/30">
              <Activity size={20} />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-white">
                CarePoint
              </p>
              <p className="text-[11px] font-medium text-slate-400">
                Appointment portal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3.5 py-5">
          <p className="px-3 pb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {role} workspace
          </p>

          <nav className="space-y-1.5">
            {(navs[role] || []).map(([label, to, Icon]) => (
              <NavLink
                end={to.split("/").length === 2}
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    isActive
                      ? "bg-teal-700 font-semibold text-white shadow-sm"
                      : "font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`
                }
              >
                <Icon size={18} className="shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Profile and Logout */}
        <div className="border-t border-slate-800 bg-slate-900/95 p-4">
          <NavLink
            to={`/${role}/profile`}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `mb-2.5 flex items-center gap-3 rounded-xl p-2.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                isActive
                  ? "bg-teal-700 text-white shadow-sm"
                  : "bg-slate-800/70 text-white hover:bg-slate-800"
              }`
            }
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-600 text-sm font-bold text-white">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user?.name}
              </p>
              <p className="text-xs capitalize text-slate-300">{role}</p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-red-500/15 hover:text-red-300 focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 md:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-700/20 md:hidden"
            >
              <Menu size={18} />
            </button>
          <div>
            <p className="font-bold capitalize text-slate-800">
              {role} portal
            </p>
            <p className="text-xs text-slate-500">
              Manage your care, all in one place
            </p>
          </div>
        </div>
      </header>

        {/* Page Content */}
        <div className="mx-auto max-w-7xl p-5 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
