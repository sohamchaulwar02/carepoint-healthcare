import { useEffect, useState } from "react";
import {
  Users,
  Stethoscope,
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  Check,
} from "lucide-react";

import api from "../api/axios";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import Toast from "../components/Toast";
import {
  PageHeader,
  DataTable,
  LoadingState,
  EmptyState,
  ErrorBanner,
} from "../components/UI";

// ADMIN DASHBOARD

export function AdminHome() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const r = await api.get("/admin/dashboard");
        if (active) setStats(r.data.stats || {});
      } catch (e) {
        if (active) {
          setErr(e.response?.data?.message || "Unable to load dashboard");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="Admin overview"
        subtitle="Monitor the platform and manage healthcare operations."
      />
      <ErrorBanner value={err} />

      {loading ? (
        <LoadingState text="Loading platform overview..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total patients"
              value={stats.patients}
              icon={Users}
              color="teal"
            />
            <StatCard
              label="Total doctors"
              value={stats.doctors}
              icon={Stethoscope}
              color="purple"
            />
            <StatCard
              label="Appointments"
              value={stats.appointments}
              icon={CalendarDays}
              color="green"
            />
            <StatCard
              label="Pending approvals"
              value={stats.pendingApprovals}
              icon={Clock}
              color="orange"
            />
          </div>

          <h2 className="mb-4 mt-8 text-lg font-bold text-slate-800">
            Appointments by status
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Pending"
              value={stats.statuses?.Pending}
              icon={Clock}
              color="orange"
            />
            <StatCard
              label="Done"
              value={stats.statuses?.Done}
              icon={Check}
              color="green"
            />
            <StatCard
              label="No-show"
              value={stats.statuses?.["No-show"]}
              icon={Users}
              color="purple"
            />
            <StatCard
              label="Cancelled"
              value={stats.statuses?.Cancelled}
              icon={CalendarDays}
              color="red"
            />
          </div>
        </>
      )}
    </>
  );
}

// DOCTOR MANAGEMENT

export function AdminDoctors() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/admin/doctors");
      setItems(r.data.doctors || []);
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

  const act = async (id, action, body = {}, msg = "Updated successfully") => {
    try {
      await api[action.method](action.url(id), body);
      setToast({ type: "success", message: msg });
      load();
    } catch (e) {
      setErr(e.response?.data?.message || "Action failed");
    }
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="Doctor management"
        subtitle="Review applications and manage doctor accounts."
      />

      <ErrorBanner value={err} />

      {loading ? (
        <LoadingState text="Loading doctors..." />
      ) : items.length === 0 ? (
        <EmptyState text="No doctor records found." />
      ) : (
        <DataTable
          headers={[
            "Doctor",
            "Specialty",
            "Experience",
            "Fees",
            "Approval",
            "Actions",
          ]}
        >
          {items.map((d) => (
            <tr key={d._id}>
              <td>
                <p className="font-semibold text-slate-800">{d.user?.name}</p>
                <p className="text-xs text-slate-500">{d.user?.email}</p>
              </td>
              <td>{d.specialty?.name}</td>
              <td>{d.experience} yrs</td>
              <td>₹{d.fees}</td>
              <td>
                <StatusBadge status={d.approvalStatus} />
              </td>
              <td>
                <div className="flex flex-wrap gap-2">
                  {d.approvalStatus !== "approved" && (
                    <button
                      className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 transition hover:bg-emerald-200"
                      onClick={() =>
                        act(
                          d._id,
                          {
                            method: "put",
                            url: (id) => `/admin/doctors/${id}/approve`,
                          },
                          {},
                          "Doctor approved",
                        )
                      }
                    >
                      Approve
                    </button>
                  )}

                  {d.approvalStatus === "pending" && (
                    <button
                      className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800 transition hover:bg-red-200"
                      onClick={() =>
                        act(
                          d._id,
                          {
                            method: "put",
                            url: (id) => `/admin/doctors/${id}/reject`,
                          },
                          {
                            reason: "Does not meet approval requirements",
                          },
                          "Doctor rejected",
                        )
                      }
                    >
                      Reject
                    </button>
                  )}

                  <button
                    className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 transition hover:bg-amber-200"
                    onClick={() =>
                      act(
                        d._id,
                        {
                          method: "put",
                          url: (id) => `/admin/doctors/${id}/block`,
                        },
                        { blocked: !d.user?.isBlocked },
                        d.user?.isBlocked
                          ? "Doctor unblocked"
                          : "Doctor blocked",
                      )
                    }
                  >
                    {d.user?.isBlocked ? "Unblock" : "Block"}
                  </button>

                  <button
                    className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800 transition hover:bg-red-200"
                    onClick={() =>
                      confirm("Delete doctor and appointments?") &&
                      act(
                        d._id,
                        {
                          method: "delete",
                          url: (id) => `/admin/doctors/${id}`,
                        },
                        {},
                        "Doctor deleted",
                      )
                    }
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}

// PATIENT MANAGEMENT

export function AdminPatients() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/admin/patients");
      setItems(r.data.patients || []);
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

  const block = async (p) => {
    try {
      await api.put(`/admin/patients/${p._id}/block`, {
        blocked: !p.isBlocked,
      });
      setToast({
        type: "success",
        message: p.isBlocked ? "Patient unblocked" : "Patient blocked",
      });
      load();
    } catch (e) {
      setErr(e.response?.data?.message || "Action failed");
    }
  };

  const del = async (p) => {
    if (!confirm("Delete this patient and their appointments?")) return;
    try {
      await api.delete(`/admin/patients/${p._id}`);
      setToast({ type: "success", message: "Patient deleted" });
      load();
    } catch (e) {
      setErr(e.response?.data?.message || "Delete failed");
    }
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="Patient management"
        subtitle="View, block or remove patient accounts."
      />

      <ErrorBanner value={err} />

      {loading ? (
        <LoadingState text="Loading patients..." />
      ) : items.length === 0 ? (
        <EmptyState text="No patient records found." />
      ) : (
        <DataTable
          headers={["Patient", "Phone", "Joined", "Account", "Actions"]}
        >
          {items.map((p) => (
            <tr key={p._id}>
              <td>
                <p className="font-semibold text-slate-800">{p.name}</p>
                <p className="text-xs text-slate-500">{p.email}</p>
              </td>
              <td>{p.phone || "—"}</td>
              <td>{new Date(p.createdAt).toLocaleDateString()}</td>
              <td>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    p.isBlocked
                      ? "bg-red-100 text-red-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {p.isBlocked ? "Blocked" : "Active"}
                </span>
              </td>
              <td>
                <div className="flex gap-2">
                  <button
                    className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 transition hover:bg-amber-200"
                    onClick={() => block(p)}
                  >
                    {p.isBlocked ? "Unblock" : "Block"}
                  </button>
                  <button
                    className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800 transition hover:bg-red-200"
                    onClick={() => del(p)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}

// APPOINTMENT MANAGEMENT

export function AdminAppointments() {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/appointments");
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

  const change = async (a, status) => {
    if (!confirm("This cannot be changed later. Continue?")) return;
    try {
      await api.put(`/appointments/${a._id}/status`, { status });
      setToast({
        type: "success",
        message: `Appointment marked as ${status}`,
      });
      load();
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to update status");
    }
  };

  const filtered =
    statusFilter === "all"
      ? items
      : items.filter((a) => a.status === statusFilter);

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="All appointments"
        subtitle="Review and manage every appointment on the platform."
      />
      <div className="mb-5 flex flex-wrap gap-2">
        {["all", "Pending", "Done", "No-show", "Cancelled"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition focus:outline-none focus:ring-2 focus:ring-teal-700/20 ${
              statusFilter === s
                ? "bg-teal-700 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <ErrorBanner value={err} />

      {loading ? (
        <LoadingState text="Loading appointments..." />
      ) : filtered.length === 0 ? (
        <EmptyState text="No appointments found." />
      ) : (
        <DataTable
          headers={[
            "Patient",
            "Doctor",
            "Date",
            "Time",
            "Reason",
            "Status",
            "Action",
          ]}
        >
          {filtered.map((a) => (
            <tr key={a._id}>
              <td className="font-semibold text-slate-800">
                {a.patient?.name}
              </td>
              <td>{a.doctor?.user?.name}</td>
              <td>{a.appointmentDate}</td>
              <td>{a.startTime}</td>
              <td className="max-w-48 truncate text-slate-500">
                {a.reason || "—"}
              </td>
              <td>
                <StatusBadge status={a.status} />
              </td>
              <td>
                {a.status === "Pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 transition hover:bg-emerald-200"
                      onClick={() => change(a, "Done")}
                    >
                      Done
                    </button>
                    <button
                      className="rounded-lg bg-slate-200/80 px-2.5 py-1 text-xs font-bold text-slate-700 transition hover:bg-slate-300/80"
                      onClick={() => change(a, "No-show")}
                    >
                      No-show
                    </button>
                    <button
                      className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800 transition hover:bg-red-200"
                      onClick={() => change(a, "Cancelled")}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-slate-400">
                    Final
                  </span>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}

// SPECIALTY MANAGEMENT

export function AdminSpecialties() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [err, setErr] = useState("");
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/admin/specialties");
      setItems(r.data.specialties || []);
      setErr("");
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to load specialties");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/specialties", {
        name,
        description,
      });
      setName("");
      setDescription("");
      setToast({ type: "success", message: "Specialty added" });
      load();
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to add specialty");
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/admin/specialties/${id}`);
      setToast({ type: "success", message: "Specialty removed" });
      load();
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to delete");
    }
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="Specialties"
        subtitle="Maintain the list of clinical specialties."
      />

      <form onSubmit={add} className="panel mb-5 flex flex-wrap gap-3 p-4">
        <input
          className="field min-w-48 flex-1"
          placeholder="Specialty name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="field min-w-48 flex-1"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button className="btn-primary">
          <Plus size={17} />
          Add specialty
        </button>
      </form>

      <ErrorBanner value={err} />

      {loading ? (
        <LoadingState text="Loading specialties..." />
      ) : items.length === 0 ? (
        <EmptyState text="No specialties found." />
      ) : (
        <DataTable headers={["Name", "Description", "Actions"]}>
          {items.map((s) => (
            <tr key={s._id}>
              <td className="font-semibold text-slate-800">{s.name}</td>
              <td className="text-slate-500">{s.description || "—"}</td>
              <td>
                <button
                  onClick={() => remove(s._id)}
                  aria-label={`Delete ${s.name}`}
                  className="rounded-lg p-1.5 text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={17} />
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}
