import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CalendarDays,
  Users,
  Stethoscope,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Save,
  Pencil,
  GraduationCap,
  BriefcaseMedical,
  QrCode,
  Download,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";
import api from "../api/axios";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import Toast from "../components/Toast";
import {
  PageHeader,
  DataTable,
  Modal,
  LoadingState,
  EmptyState,
  ErrorBanner,
} from "../components/UI";
import { useAuth } from "../context/AuthContext";

function getInitials(name = "") {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function PatientHome() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [docRes, apptRes] = await Promise.all([
          api.get("/doctors"),
          api.get("/appointments/my"),
        ]);
        if (active) {
          setDoctors(docRes.data.doctors || []);
          setAppointments(apptRes.data.appointments || []);
        }
      } catch (e) {
        if (active) {
          setError(e.response?.data?.message || "Unable to load overview");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="Good day!"
        subtitle="Here is your healthcare overview."
      />
      <ErrorBanner value={error} />
      {loading ? (
        <LoadingState text="Loading your overview..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Available doctors"
              value={doctors.length}
              icon={Stethoscope}
              color="teal"
            />
            <StatCard
              label="Total appointments"
              value={appointments.length}
              icon={CalendarDays}
              color="purple"
            />
            <StatCard
              label="Upcoming"
              value={appointments.filter((a) => a.status === "Pending").length}
              icon={Clock}
              color="orange"
            />
            <StatCard
              label="Completed"
              value={appointments.filter((a) => a.status === "Done").length}
              icon={CheckCircle2}
              color="green"
            />
          </div>
          <div className="mt-8">
            <PageHeader
              title="Recent appointments"
              subtitle="Your latest bookings"
            />
            <AppointmentTable appointments={appointments.slice(0, 5)} />
          </div>
        </>
      )}
    </>
  );
}

export function FindDoctors() {
  const [searchParams] = useSearchParams();
  const initialSpecialty = searchParams.get("specialty") || "";
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [bookingDate, setBookingDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [chosen, setChosen] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const today = new Date().toLocaleDateString("en-CA");

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const r = await api.get("/doctors", {
        params: { search, specialty },
      });
      setDoctors(r.data.doctors || []);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const loadSpecialties = async () => {
      try {
        const { data } = await api.get("/specialties");
        if (active) setSpecialties(data.specialties || []);
      } catch (e) {
        if (active) {
          setError(e.response?.data?.message || "Unable to load specialties");
        }
      }
    };
    loadSpecialties();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [specialty]);

  const fetchSlots = async (doctorId, targetDate) => {
    if (!doctorId || !targetDate) {
      setSlots([]);
      return;
    }
    setSlotsLoading(true);
    setError("");
    try {
      const r = await api.get(`/doctors/${doctorId}/slots`, {
        params: { date: targetDate },
      });
      setSlots(r.data.slots || []);
    } catch (e) {
      setSlots([]);
      setError(e.response?.data?.message || "Unable to load slots");
    } finally {
      setSlotsLoading(false);
    }
  };

  const openBooking = (d) => {
    setBooking(d);
    setBookingDate(today);
    setChosen("");
    setReason("");
    setSlots([]);
    setError("");
    fetchSlots(d._id, today);
  };

  const handleBookingDateChange = (newDate) => {
    setBookingDate(newDate);
    setChosen("");
    if (booking) {
      fetchSlots(booking._id, newDate);
    }
  };

  const book = async () => {
    setBusy(true);
    setError("");
    try {
      await api.post("/appointments", {
        doctorId: booking._id,
        appointmentDate: bookingDate,
        startTime: chosen,
        reason,
      });
      setToast({ type: "success", message: "Appointment booked successfully" });
      setBooking(null);
      loadDoctors();
    } catch (e) {
      setError(e.response?.data?.message || "Booking failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="Find your doctor"
        subtitle="Browse approved specialists and book a convenient time."
      />
      <div className="panel mb-6 grid gap-3 p-4 md:grid-cols-3">
        <div className="relative">
          <Search
            className="absolute left-3.5 top-3 text-slate-400"
            size={17}
          />
          <input
            className="field pl-10"
            placeholder="Search doctor"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="field"
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
        >
          <option value="">All specialties</option>
          {specialties.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <button className="btn-primary" onClick={loadDoctors}>
          Search doctors
        </button>
      </div>

      <ErrorBanner value={error} />

      {loading ? (
        <LoadingState text="Finding approved doctors..." />
      ) : doctors.length === 0 ? (
        <EmptyState text="No approved doctors found. Try another search." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {doctors.map((d) => (
            <div
              className="panel flex flex-col justify-between overflow-hidden p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
              key={d._id}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-teal-700 text-sm font-bold text-white shadow-sm">
                      {getInitials(d.user?.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-slate-800">
                        {d.user?.name}
                      </h3>
                      <span className="mt-1 inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/60">
                        {d.specialty?.name}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-xs font-medium text-slate-400">
                      Fee
                    </span>
                    <p className="text-base font-extrabold text-slate-800 tabular-nums">
                      ₹{d.fees}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  <div className="flex items-center gap-2.5">
                    <BriefcaseMedical
                      size={15}
                      className="shrink-0 text-teal-700"
                    />
                    <span>
                      <strong className="font-semibold text-slate-800">
                        {d.experience} years
                      </strong>{" "}
                      experience
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <GraduationCap
                      size={15}
                      className="shrink-0 text-teal-700"
                    />
                    <span className="truncate font-medium text-slate-700">
                      {d.qualification}
                    </span>
                  </div>
                </div>

                {d.bio && (
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {d.bio}
                  </p>
                )}
              </div>

              <button
                className="btn-primary mt-5 w-full"
                onClick={() => openBooking(d)}
              >
                Book appointment
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!booking}
        title={booking ? `Book with ${booking.user?.name}` : ""}
        subtitle={
          booking ? `${booking.specialty?.name} · ₹${booking.fees}` : ""
        }
        onClose={() => setBooking(null)}
      >
        <label className="mb-4 block">
          <span className="label">Appointment date</span>
          <input
            className="field"
            type="date"
            value={bookingDate}
            min={today}
            onChange={(e) => handleBookingDateChange(e.target.value)}
          />
        </label>

        {!bookingDate ? (
          <p className="rounded-xl bg-amber-100 px-4 py-3 text-sm font-medium text-amber-800">
            Select an appointment date above to view available slots.
          </p>
        ) : slotsLoading ? (
          <LoadingState text="Loading available slots..." />
        ) : (
          <>
            <p className="mb-3 text-sm font-semibold text-slate-800">
              Available time slots ({bookingDate})
            </p>
            <div className="grid grid-cols-3 gap-2">
              {slots.map((s) => (
                <button
                  type="button"
                  key={s.startTime}
                  onClick={() => setChosen(s.startTime)}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-teal-700/20 ${
                    chosen === s.startTime
                      ? "border-teal-700 bg-teal-700 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                  }`}
                >
                  {s.startTime}
                </button>
              ))}
            </div>
            {slots.length === 0 && (
              <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                No available slots for this date.
              </p>
            )}
            <textarea
              className="field mt-4"
              rows="3"
              placeholder="Reason for visit (optional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </>
        )}
        <div className="mt-4">
          <ErrorBanner value={error} />
        </div>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            className="btn-light flex-1"
            onClick={() => setBooking(null)}
          >
            Close
          </button>
          <button
            type="button"
            disabled={!chosen || busy}
            className="btn-primary flex-1"
            onClick={book}
          >
            {busy ? "Booking…" : "Confirm booking"}
          </button>
        </div>
      </Modal>
    </>
  );
}

export function PatientAppointments() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState(null);
  const [qrModal, setQrModal] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/appointments/my");
      setItems(r.data.appointments || []);
      setErr("");
    } catch (e) {
      setErr(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!confirm("Cancel this appointment?")) return;
    try {
      await api.put(`/appointments/${id}/cancel`);
      setToast({ type: "success", message: "Appointment cancelled" });
      load();
    } catch (e) {
      setErr(e.response?.data?.message || e.message);
    }
  };

  const openQr = async (appt) => {
    setQrLoading(true);
    setQrModal({ appt, qrDataUrl: "", checkInToken: "", checkedIn: false });
    try {
      const { data } = await api.get(`/appointments/${appt._id}/qr`);
      setQrModal({ appt, ...data });
    } catch (e) {
      setQrModal(null);
      setErr(e.response?.data?.message || "Unable to load QR code");
    } finally {
      setQrLoading(false);
    }
  };

  const downloadQr = () => {
    if (!qrModal?.qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrModal.qrDataUrl;
    link.download = `checkin-qr-${qrModal.appt._id}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="My appointments"
        subtitle="Review and manage your bookings."
      />
      <ErrorBanner value={err} />
      {loading ? (
        <LoadingState text="Loading appointments..." />
      ) : (
        <AppointmentTable
          appointments={items}
          action={(a) =>
            a.status !== "Cancelled" ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100"
                  onClick={() => openQr(a)}
                >
                  <QrCode size={14} />
                  QR
                </button>
                {a.status === "Pending" && (
                  <button
                    type="button"
                    className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                    onClick={() => cancel(a._id)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            ) : null
          }
        />
      )}

      <Modal
        open={!!qrModal}
        title="Appointment Check-in QR"
        subtitle={
          qrModal
            ? `${qrModal.appt.doctor?.user?.name || "Doctor"} · ${qrModal.appt.appointmentDate} at ${qrModal.appt.startTime}`
            : ""
        }
        onClose={() => setQrModal(null)}
      >
        {qrLoading ? (
          <LoadingState text="Generating QR code..." />
        ) : (
          <div className="space-y-4 text-center">
            {qrModal?.qrDataUrl && (
              <img
                src={qrModal.qrDataUrl}
                alt="Check-in QR Code"
                className="mx-auto rounded-xl border border-slate-200 p-2"
              />
            )}
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-semibold text-slate-700">Check-in code</p>
              <p className="mt-1 break-all font-mono text-slate-800">
                {qrModal?.checkInToken}
              </p>
            </div>
            <p className="text-xs text-slate-500">
              Status:{" "}
              <b
                className={
                  qrModal?.checkedIn ? "text-emerald-700" : "text-slate-700"
                }
              >
                {qrModal?.checkedIn ? "Checked-in" : "Not checked in yet"}
              </b>
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                className="btn-light flex-1"
                onClick={() => setQrModal(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={downloadQr}
              >
                <Download size={16} />
                Download QR
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export function AppointmentTable({ appointments = [], action }) {
  return appointments.length === 0 ? (
    <EmptyState text="No appointments found." />
  ) : (
    <DataTable
      headers={["Doctor", "Date", "Time", "Reason", "Status", "Action"]}
    >
      {appointments.map((a) => (
        <tr key={a._id}>
          <td className="font-semibold text-slate-800">
            {a.doctor?.user?.name || "Doctor"}
          </td>
          <td>{a.appointmentDate}</td>
          <td>{a.startTime}</td>
          <td className="max-w-48 truncate text-slate-500">
            {a.reason || "—"}
          </td>
          <td>
            <StatusBadge status={a.status} />
          </td>
          <td>{action?.(a) || "—"}</td>
        </tr>
      ))}
    </DataTable>
  );
}

export function DoctorHome() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const r = await api.get("/appointments/doctor");
      setItems(r.data.appointments || []);
      setErr("");
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const today = new Date().toLocaleDateString("en-CA");
  const unique = new Set(items.map((a) => String(a.patient?._id))).size;

  return (
    <>
      <PageHeader
        title="Doctor dashboard"
        subtitle="Your appointment activity at a glance."
      />
      <ErrorBanner value={err} />
      {loading ? (
        <LoadingState text="Loading dashboard..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <StatCard
              label="Total patients"
              value={unique}
              icon={Users}
              color="teal"
            />
            <StatCard
              label="Today's appointments"
              value={items.filter((a) => a.appointmentDate === today).length}
              icon={CalendarDays}
              color="teal"
            />
            <StatCard
              label="Checked-in today"
              value={
                items.filter((a) => a.appointmentDate === today && a.checkedIn)
                  .length
              }
              icon={QrCode}
              color="green"
            />
            <StatCard
              label="Pending"
              value={items.filter((a) => a.status === "Pending").length}
              icon={Clock}
              color="orange"
            />
            <StatCard
              label="Done"
              value={items.filter((a) => a.status === "Done").length}
              icon={CheckCircle2}
              color="green"
            />
            <StatCard
              label="No-show"
              value={items.filter((a) => a.status === "No-show").length}
              icon={Users}
              color="purple"
            />
            <StatCard
              label="Cancelled"
              value={items.filter((a) => a.status === "Cancelled").length}
              icon={XCircle}
              color="red"
            />
          </div>
          <div className="mt-8">
            <PageHeader
              title="Latest appointments"
              subtitle="Your upcoming patient schedule"
            />
            <DoctorAppointmentTable items={items.slice(0, 6)} reload={load} />
          </div>
        </>
      )}
    </>
  );
}

export function DoctorAppointments() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/appointments/doctor", { params: { filter } });
      setItems(r.data.appointments || []);
      setErr("");
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  return (
    <>
      <PageHeader
        title="Patient appointments"
        subtitle="Review visits and update appointment outcomes."
      />
      <div className="mb-5 flex flex-wrap gap-2">
        {["all", "today", "upcoming", "past"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition focus:outline-none focus:ring-2 focus:ring-teal-700/20 ${
              filter === f
                ? "bg-teal-700 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <ErrorBanner value={err} />
      {loading ? (
        <LoadingState text="Loading patient appointments..." />
      ) : (
        <DoctorAppointmentTable items={items} reload={load} />
      )}
    </>
  );
}

function DoctorAppointmentTable({ items, reload }) {
  const [err, setErr] = useState("");
  const [toast, setToast] = useState(null);
  const [rxAppt, setRxAppt] = useState(null);
  const [rxLoading, setRxLoading] = useState(false);
  const [rxBusy, setRxBusy] = useState(false);
  const [rxErr, setRxErr] = useState("");
  const [rxForm, setRxForm] = useState({
    diagnosis: "",
    medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
    advice: "",
    followUpDate: "",
  });

  const update = async (id, status) => {
    if (!confirm("This cannot be changed later. Continue?")) return;
    try {
      await api.put(`/appointments/${id}/status`, { status });
      setErr("");
      setToast({
        type: "success",
        message: `Appointment marked as ${status}`,
      });
      reload();
    } catch (e) {
      setErr(e.response?.data?.message || "Update failed");
    }
  };

  const openPrescription = async (appt) => {
    setRxAppt(appt);
    setRxErr("");
    setRxLoading(true);
    try {
      const { data } = await api.get(`/prescriptions/appointment/${appt._id}`);
      const p = data.prescription;
      setRxForm({
        diagnosis: p.diagnosis || "",
        medicines:
          p.medicines?.length > 0
            ? p.medicines
            : [{ name: "", dosage: "", frequency: "", duration: "" }],
        advice: p.advice || "",
        followUpDate: p.followUpDate || "",
      });
    } catch {
      setRxForm({
        diagnosis: "",
        medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
        advice: "",
        followUpDate: "",
      });
    } finally {
      setRxLoading(false);
    }
  };

  const updateMed = (idx, key, val) => {
    const next = [...rxForm.medicines];
    next[idx] = { ...next[idx], [key]: val };
    setRxForm({ ...rxForm, medicines: next });
  };

  const savePrescription = async (e) => {
    e.preventDefault();
    setRxErr("");
    setRxBusy(true);
    try {
      await api.post(`/prescriptions/${rxAppt._id}`, rxForm);
      setToast({ type: "success", message: "Prescription saved" });
      setRxAppt(null);
    } catch (e) {
      setRxErr(e.response?.data?.message || "Unable to save prescription");
    } finally {
      setRxBusy(false);
    }
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <ErrorBanner value={err} />
      {items.length === 0 ? (
        <EmptyState text="No patient appointments found." />
      ) : (
        <DataTable
          headers={[
            "Patient",
            "Date",
            "Time",
            "Reason",
            "Status",
            "Update",
          ]}
        >
          {items.map((a) => (
            <tr key={a._id}>
              <td>
                <p className="font-semibold text-slate-800">
                  {a.patient?.name}
                </p>
                <p className="text-xs text-slate-500">
                  {a.patient?.phone}
                  {a.checkedIn ? " · Checked-in" : ""}
                </p>
              </td>
              <td>{a.appointmentDate}</td>
              <td>
                {a.startTime} – {a.endTime}
              </td>
              <td className="max-w-48 truncate text-slate-500">
                {a.reason || "—"}
              </td>
              <td>
                <StatusBadge status={a.status} />
              </td>
              <td>
                <div className="flex flex-wrap items-center gap-2">
                  {a.status === "Pending" ? (
                    <>
                      <button
                        className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-200"
                        onClick={() => update(a._id, "Done")}
                      >
                        Done
                      </button>
                      <button
                        className="rounded-lg bg-slate-200/80 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-300/80"
                        onClick={() => update(a._id, "No-show")}
                      >
                        No-show
                      </button>
                      <button
                        className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-bold text-red-800 transition hover:bg-red-200"
                        onClick={() => update(a._id, "Cancelled")}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-medium text-slate-400">
                      Final
                    </span>
                  )}
                  {a.status !== "Cancelled" && (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 transition hover:bg-teal-100"
                      onClick={() => openPrescription(a)}
                    >
                      <FileText size={13} />
                      Prescription
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}

      <Modal
        open={!!rxAppt}
        title="Digital Prescription"
        subtitle={
          rxAppt
            ? `${rxAppt.patient?.name || "Patient"} · ${rxAppt.appointmentDate}`
            : ""
        }
        onClose={() => setRxAppt(null)}
      >
        {rxLoading ? (
          <LoadingState text="Loading prescription..." />
        ) : (
          <form onSubmit={savePrescription} className="space-y-4">
            <label className="block">
              <span className="label">Diagnosis notes</span>
              <textarea
                className="field"
                rows="2"
                required
                value={rxForm.diagnosis}
                onChange={(e) =>
                  setRxForm({ ...rxForm, diagnosis: e.target.value })
                }
              />
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="label mb-0">Medicines</span>
                <button
                  type="button"
                  onClick={() =>
                    setRxForm({
                      ...rxForm,
                      medicines: [
                        ...rxForm.medicines,
                        { name: "", dosage: "", frequency: "", duration: "" },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  <Plus size={14} /> Add medicine
                </button>
              </div>
              <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                {rxForm.medicines.map((m, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                  >
                    <input
                      className="field col-span-2"
                      placeholder="Medicine name"
                      required
                      value={m.name}
                      onChange={(e) => updateMed(idx, "name", e.target.value)}
                    />
                    <input
                      className="field"
                      placeholder="Dosage (e.g. 500mg)"
                      required
                      value={m.dosage}
                      onChange={(e) => updateMed(idx, "dosage", e.target.value)}
                    />
                    <input
                      className="field"
                      placeholder="Frequency (e.g. 2x/day)"
                      required
                      value={m.frequency}
                      onChange={(e) =>
                        updateMed(idx, "frequency", e.target.value)
                      }
                    />
                    <input
                      className="field"
                      placeholder="Duration (e.g. 5 days)"
                      required
                      value={m.duration}
                      onChange={(e) =>
                        updateMed(idx, "duration", e.target.value)
                      }
                    />
                    {rxForm.medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRxForm({
                            ...rxForm,
                            medicines: rxForm.medicines.filter(
                              (_, i) => i !== idx,
                            ),
                          })
                        }
                        className="btn-danger px-2 py-1 text-xs"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="label">Advice (optional)</span>
              <input
                className="field"
                value={rxForm.advice}
                onChange={(e) =>
                  setRxForm({ ...rxForm, advice: e.target.value })
                }
              />
            </label>

            <label className="block">
              <span className="label">Follow-up date (optional)</span>
              <input
                className="field"
                type="date"
                value={rxForm.followUpDate}
                onChange={(e) =>
                  setRxForm({ ...rxForm, followUpDate: e.target.value })
                }
              />
            </label>

            <ErrorBanner value={rxErr} />

            <div className="flex gap-3">
              <button
                type="button"
                className="btn-light flex-1"
                onClick={() => setRxAppt(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rxBusy}
                className="btn-primary flex-1"
              >
                {rxBusy ? "Saving…" : "Save prescription"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}

export function DoctorAvailability() {
  const [form, setForm] = useState({
    workingDays: [1, 2, 3, 4, 5],
    startTime: "09:00",
    endTime: "17:00",
    slotDuration: 30,
    leaveDays: [],
  });
  const [leave, setLeave] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let active = true;
    const loadAvailability = async () => {
      try {
        const profileRes = await api.get("/doctors/me/profile");
        const availRes = await api.get(
          `/doctors/${profileRes.data.doctor._id}/availability`,
        );
        if (active && availRes.data.availability) {
          setForm((f) => ({ ...f, ...availRes.data.availability }));
        }
      } catch (e) {
        if (active) {
          setErr(e.response?.data?.message || "Unable to load availability");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAvailability();
    return () => {
      active = false;
    };
  }, []);

  const toggle = (d) =>
    setForm({
      ...form,
      workingDays: form.workingDays.includes(d)
        ? form.workingDays.filter((x) => x !== d)
        : [...form.workingDays, d],
    });

  const save = async () => {
    setErr("");
    setBusy(true);
    try {
      await api.put("/availability/me", form);
      setToast({
        type: "success",
        message: "Availability saved successfully",
      });
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to save");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="Manage availability"
        subtitle="Set your weekly schedule, slot length and leave dates."
      />
      {loading ? (
        <LoadingState text="Loading availability..." />
      ) : (
        <div className="panel max-w-2xl space-y-6 p-6">
          <div>
            <p className="label">Working days</p>
            <div className="flex flex-wrap gap-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => toggle(i)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-teal-700/20 ${
                    form.workingDays.includes(i)
                      ? "bg-teal-700 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label>
              <span className="label">Start time</span>
              <input
                className="field"
                type="time"
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
              />
            </label>
            <label>
              <span className="label">End time</span>
              <input
                className="field"
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </label>
            <label>
              <span className="label">Slot duration</span>
              <select
                className="field"
                value={form.slotDuration}
                onChange={(e) =>
                  setForm({ ...form, slotDuration: Number(e.target.value) })
                }
              >
                {[15, 20, 30, 45, 60].map((m) => (
                  <option key={m} value={m}>
                    {m} minutes
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <span className="label">Leave dates</span>
            <div className="flex gap-2">
              <input
                className="field"
                type="date"
                value={leave}
                onChange={(e) => setLeave(e.target.value)}
              />
              <button
                type="button"
                className="btn-light"
                onClick={() => {
                  if (leave && !form.leaveDays.includes(leave)) {
                    setForm({ ...form, leaveDays: [...form.leaveDays, leave] });
                    setLeave("");
                  }
                }}
              >
                Add leave
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {form.leaveDays.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() =>
                    setForm({
                      ...form,
                      leaveDays: form.leaveDays.filter((x) => x !== d),
                    })
                  }
                  className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-red-100 hover:text-red-800"
                >
                  {d} ×
                </button>
              ))}
            </div>
          </div>

          <ErrorBanner value={err} />
          <button
            type="button"
            disabled={busy}
            className="btn-primary"
            onClick={save}
          >
            <Save size={16} />
            {busy ? "Saving…" : "Save schedule"}
          </button>
        </div>
      )}
    </>
  );
}

export function DoctorProfile() {
  const { user, refresh } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    qualification: "",
    experience: 0,
    fees: 0,
    bio: "",
  });
  const [toast, setToast] = useState(null);
  const [err, setErr] = useState("");

  const syncForm = (userData, docData) => {
    setForm({
      name: userData?.name || "",
      phone: userData?.phone || "",
      qualification: docData?.qualification || "",
      experience: docData?.experience ?? 0,
      fees: docData?.fees ?? 0,
      bio: docData?.bio || "",
    });
  };

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const r = await api.get("/doctors/me/profile");
        if (active) {
          setDoctor(r.data.doctor);
          syncForm(user, r.data.doctor);
        }
      } catch (e) {
        if (active) {
          setErr(e.response?.data?.message || "Unable to load profile");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!editing && user) {
      setForm((prev) => ({
        ...prev,
        name: user.name || "",
        phone: user.phone || "",
      }));
    }
  }, [user, editing]);

  const save = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await api.put("/auth/profile", {
        name: form.name,
        phone: form.phone,
      });
      const res = await api.put("/doctors/me/profile", {
        qualification: form.qualification,
        experience: Number(form.experience),
        fees: Number(form.fees),
        bio: form.bio,
      });
      setDoctor((prev) => ({ ...prev, ...res.data.doctor }));
      await refresh();
      setEditing(false);
      setToast({ type: "success", message: "Profile updated" });
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to update profile");
    }
  };

  const cancelEdit = () => {
    syncForm(user, doctor);
    setErr("");
    setEditing(false);
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="My profile"
        subtitle="Your login and professional details."
        action={
          !editing &&
          !loading && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                syncForm(user, doctor);
                setErr("");
                setEditing(true);
              }}
            >
              <Pencil size={16} />
              Edit profile
            </button>
          )
        }
      />

      {loading ? (
        <LoadingState text="Loading profile..." />
      ) : !editing ? (
        <div className="panel max-w-2xl space-y-6 p-6">
          <ErrorBanner value={err} />
          <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-teal-700 text-lg font-bold text-white shadow-sm">
              {getInitials(user?.name)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-slate-800">
                {user?.name || "Doctor"}
              </h2>
              <p className="truncate text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {[
              ["Full name", user?.name || "Not provided"],
              ["Email", user?.email || "Not provided"],
              ["Phone", user?.phone || "Not provided"],
              ["Specialty", doctor?.specialty?.name || "Not provided"],
              ["Qualification", doctor?.qualification || "Not provided"],
              ["Experience", `${doctor?.experience ?? 0} years`],
              ["Consultation fees", `₹${doctor?.fees ?? 0}`],
            ].map(([label, val, cap]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3"
              >
                <span className="label">{label}</span>
                <p
                  className={`break-words font-semibold text-slate-800 ${cap ? "capitalize" : ""}`}
                >
                  {val}
                </p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3">
            <span className="label">About you</span>
            <p className="text-sm leading-relaxed text-slate-700">
              {doctor?.bio || "No bio added yet."}
            </p>
          </div>
        </div>
      ) : (
        <form className="panel max-w-2xl space-y-4 p-6" onSubmit={save}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Full name</span>
              <input
                className="field"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="label">Phone</span>
              <input
                className="field"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            {[
              ["qualification", "Qualification", "text"],
              ["experience", "Experience (years)", "number"],
              ["fees", "Consultation fees (₹)", "number"],
            ].map(([k, l, t]) => (
              <label key={k} className="block">
                <span className="label">{l}</span>
                <input
                  className="field"
                  type={t}
                  required
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
            <div>
              <span className="label">Email</span>
              <p className="field bg-slate-50 text-slate-500">{user?.email}</p>
            </div>
          </div>
          <label className="block">
            <span className="label">About you</span>
            <textarea
              className="field"
              rows="4"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </label>
          <ErrorBanner value={err} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-primary">
              <Save size={16} />
              Save changes
            </button>
            <button type="button" className="btn-light" onClick={cancelEdit}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );
}

export function Profile() {
  const { user, refresh } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });
  const [toast, setToast] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!editing && user) {
      setForm({
        name: user.name || "",
        phone: user.phone || "",
      });
    }
  }, [user, editing]);

  const save = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await api.put("/auth/profile", form);
      await refresh();
      setEditing(false);
      setToast({ type: "success", message: "Profile updated" });
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to update profile");
    }
  };

  const cancelEdit = () => {
    setForm({
      name: user?.name || "",
      phone: user?.phone || "",
    });
    setErr("");
    setEditing(false);
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="My profile"
        subtitle="Your account details from login."
        action={
          !editing && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setForm({
                  name: user?.name || "",
                  phone: user?.phone || "",
                });
                setErr("");
                setEditing(true);
              }}
            >
              <Pencil size={16} />
              Edit profile
            </button>
          )
        }
      />

      {!editing ? (
        <div className="panel max-w-xl space-y-6 p-6">
          <ErrorBanner value={err} />
          <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-teal-700 text-xl font-bold text-white shadow-sm">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-slate-800">
                {user?.name || "User"}
              </h2>
              <p className="truncate text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {[
              ["Full name", user?.name || "Not provided"],
              ["Email", user?.email || "Not provided"],
              ["Phone", user?.phone || "Not provided"],
            ].map(([label, val, cap]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3"
              >
                <span className="label">{label}</span>
                <p
                  className={`break-words font-semibold text-slate-800 ${cap ? "capitalize" : ""}`}
                >
                  {val}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <form className="panel max-w-xl space-y-4 p-6" onSubmit={save}>
          <label className="block">
            <span className="label">Full name</span>
            <input
              className="field"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="label">Phone</span>
            <input
              className="field"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>
          <div>
            <span className="label">Email</span>
            <p className="field bg-slate-50 text-slate-500">{user?.email}</p>
          </div>
          <ErrorBanner value={err} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-primary">
              <Save size={16} />
              Save changes
            </button>
            <button type="button" className="btn-light" onClick={cancelEdit}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );
}

export function DoctorPending() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-5">
      <div className="panel mx-auto max-w-xl p-10 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-amber-100 text-amber-800">
          <Clock size={28} />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">
          Application under review
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Your doctor account is registered. An administrator must approve your
          professional profile before you can access the doctor dashboard.
        </p>
      </div>
    </div>
  );
}
