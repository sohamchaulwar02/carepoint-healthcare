import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { ErrorBanner } from "../components/UI";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Stethoscope,
  UserRound,
} from "lucide-react";

export function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const notice = location.state?.message || "";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(form);
      nav(
        u.role === "admin"
          ? "/admin"
          : u.role === "doctor"
            ? u.approvalStatus === "approved"
              ? "/doctor"
              : "/doctor/pending"
            : "/patient",
      );
    } catch (e) {
      setError(e.response?.data?.message || "Unable to sign in");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your CarePoint portal"
    >
      {notice && (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          {notice}
        </p>
      )}
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email address">
          <input
            className="field"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Password">
          <div className="relative">
            <input
              className="field pr-11"
              type={showPassword ? "text" : "password"}
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>
        <ErrorBanner value={error} />
        <button disabled={busy} className="btn-primary w-full py-3">
          {busy ? "Signing in…" : "Sign in"} <ArrowRight size={17} />
        </button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
          New to CarePoint?
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Link className="btn-light" to="/register">
            <UserRound size={16} />
            Patient sign up
          </Link>
          <Link className="btn-light" to="/doctor-register">
            <Stethoscope size={16} />
            Doctor sign up
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

export function Register({ doctor = false }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    specialty: "",
    qualification: "",
    experience: 0,
    fees: 500,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const [specialties, setSpecialties] = useState([]);

  useEffect(() => {
    let active = true;
    api
      .get("/specialties")
      .then((r) => {
        if (active) setSpecialties(r.data.specialties || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post(doctor ? "/auth/register/doctor" : "/auth/register", form);
      nav("/login", {
        state: {
          message: doctor
            ? "Doctor application submitted. Sign in after admin approval."
            : "Account created. Please sign in.",
        },
      });
    } catch (e) {
      setError(e.response?.data?.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={doctor ? "Doctor registration" : "Create your account"}
      subtitle={
        doctor
          ? "Submit your professional details for admin approval"
          : "Book appointments with trusted specialists"
      }
      wide
    >
      <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
        <Link
          to="/register"
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
            !doctor
              ? "bg-teal-700 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <UserRound size={16} />
          Patient
        </Link>
        <Link
          to="/doctor-register"
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
            doctor
              ? "bg-teal-700 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Stethoscope size={16} />
          Doctor
        </Link>
      </div>

      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name">
          <input
            className="field"
            required
            placeholder={doctor ? "Dr. Full Name" : "Full name"}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label="Email">
          <input
            className="field"
            type="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        <Field label="Password (8+ chars)">
          <div className="relative">
            <input
              className="field pr-11"
              type={showPassword ? "text" : "password"}
              minLength="8"
              required
              placeholder="Min 8 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>
        <Field label="Phone">
          <input
            className="field"
            placeholder="+91-9800000000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </Field>
        {doctor && (
          <>
            <Field label="Specialty">
              <select
                className="field"
                required
                value={form.specialty}
                onChange={(e) =>
                  setForm({ ...form, specialty: e.target.value })
                }
              >
                <option value="">Select specialty</option>
                {specialties.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Qualification">
              <input
                className="field"
                required
                placeholder="e.g. MBBS, MD"
                value={form.qualification}
                onChange={(e) =>
                  setForm({ ...form, qualification: e.target.value })
                }
              />
            </Field>
            <Field label="Experience (years)">
              <input
                className="field"
                type="number"
                min="0"
                required
                value={form.experience}
                onChange={(e) =>
                  setForm({ ...form, experience: e.target.value })
                }
              />
            </Field>
            <Field label="Consultation fees (₹)">
              <input
                className="field"
                type="number"
                min="0"
                required
                value={form.fees}
                onChange={(e) => setForm({ ...form, fees: e.target.value })}
              />
            </Field>
          </>
        )}
        <div className="sm:col-span-2">
          <ErrorBanner value={error} />
        </div>
        <button disabled={busy} className="btn-primary py-3 sm:col-span-2">
          {busy
            ? "Submitting…"
            : doctor
              ? "Submit application"
              : "Create account"}
          <ArrowRight size={17} />
        </button>
      </form>

      <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
        Already registered?{" "}
        <Link
          to="/login"
          className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function AuthShell({ title, subtitle, wide = false, children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className={`w-full ${wide ? "max-w-xl" : "max-w-md"}`}>
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="rounded-xl bg-teal-700 p-2.5 text-white shadow-sm">
            <Activity size={22} />
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight text-slate-800">
              CarePoint
            </p>
            <p className="text-xs text-slate-500">Doctor Appointment System</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-800">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
