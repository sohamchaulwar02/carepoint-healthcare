import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CameraOff,
  CheckCircle2,
  Download,
  FileText,
  QrCode,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import api from "../api/axios";
import Toast from "../components/Toast";
import {
  PageHeader,
  LoadingState,
  EmptyState,
  ErrorBanner,
} from "../components/UI";

// FEATURE 1: SYMPTOM CHECKER (Patient)

export function SymptomChecker() {
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const { data } = await api.post("/symptoms/suggest", { symptoms });
      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to process symptoms right now",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Symptom checker"
        subtitle="Get general health information and find the right medical specialty."
      />

      <div className="max-w-3xl space-y-6">
        <form onSubmit={submit} className="panel space-y-4 p-6">
          <label className="block">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label mb-0">Describe your symptoms</span>
              <span className="text-xs text-slate-400">
                {symptoms.length}/500
              </span>
            </div>
            <textarea
              className="field"
              rows="4"
              maxLength={500}
              required
              placeholder="Example: Headache and fever since yesterday..."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
            />
          </label>

          <ErrorBanner value={error} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Only your symptom text is used—never your personal details.
            </p>
            <button type="submit" disabled={loading} className="btn-primary">
              <Sparkles size={16} />
              {loading ? "Checking…" : "Check symptoms"}
            </button>
          </div>
        </form>

        {loading && <LoadingState text="Analyzing your symptoms..." />}

        {result?.emergency && (
          <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-6 text-red-900 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 shrink-0 text-red-600" size={24} />
              <div>
                <h2 className="text-base font-bold text-red-900">
                  Emergency Warning
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-red-800">
                  {result.warning}
                </p>
              </div>
            </div>
          </div>
        )}

        {result && !result.emergency && (
          <div className="space-y-4">
            {/* Top disclaimer */}
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
              {result.disclaimer}
            </div>

            {/* 1. Possible common causes */}
            <div className="panel p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wide text-teal-700">
                  Possible common causes
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  These are possibilities, not a diagnosis.
                </span>
              </div>
              <div className="space-y-2.5">
                {result.possibleCauses?.map((cause, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                  >
                    <p className="text-sm font-semibold text-slate-800">
                      {cause.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {cause.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Tests & 3. Precautions */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="panel p-5">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-teal-700">
                  Tests a doctor may suggest
                </h2>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                  {result.suggestedTests?.map((test, idx) => (
                    <li key={idx}>{test}</li>
                  ))}
                </ul>
              </div>

              <div className="panel p-5">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-teal-700">
                  General precautions
                </h2>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                  {result.precautions?.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 4. See a doctor urgently if */}
            <div className="rounded-2xl border border-red-300 bg-red-50/70 p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle className="shrink-0 text-red-600" size={18} />
                <h2 className="text-sm font-bold uppercase tracking-wide text-red-800">
                  See a doctor urgently if
                </h2>
              </div>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-red-900">
                {result.urgentRedFlags?.map((flag, idx) => (
                  <li key={idx}>{flag}</li>
                ))}
              </ul>
            </div>

            {/* 5. Suggested specialist */}
            <div className="panel p-5">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-teal-700">
                Suggested specialist
              </h2>
              {result.suggestions?.length === 0 ? (
                <EmptyState text="No matching specialties found." />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.suggestions.map((spec) => (
                    <div
                      key={spec._id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div>
                        <div className="mb-2 inline-flex rounded-xl bg-teal-50 p-2 text-teal-700">
                          <Stethoscope size={18} />
                        </div>
                        <h3 className="text-base font-bold text-slate-800">
                          {spec.name}
                        </h3>
                        {spec.description && (
                          <p className="mt-1 text-xs text-slate-500">
                            {spec.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/patient/doctors?specialty=${spec._id}`)
                        }
                        className="btn-primary mt-4 w-full"
                      >
                        View doctors <ArrowRight size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom disclaimer */}
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
              {result.disclaimer}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// FEATURE 3: DIGITAL PRESCRIPTIONS (Patient & Admin)

async function downloadPdf(id, setError) {
  try {
    const res = await api.get(`/prescriptions/${id}/pdf`, {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `prescription-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    setError(err.response?.data?.message || "Unable to download PDF");
  }
}

export function PatientPrescriptions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data } = await api.get("/prescriptions/my");
        if (active) setItems(data.prescriptions || []);
      } catch (e) {
        if (active) {
          setErr(e.response?.data?.message || "Unable to load prescriptions");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="My prescriptions"
        subtitle="View your digital prescriptions and download PDF copies."
      />
      <ErrorBanner value={err} />

      {loading ? (
        <LoadingState text="Loading prescriptions..." />
      ) : items.length === 0 ? (
        <EmptyState text="You have no prescriptions yet." />
      ) : (
        <div className="space-y-4">
          {items.map((p) => (
            <div key={p._id} className="panel space-y-4 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">
                      {p.doctor?.user?.name || "Doctor"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {p.doctor?.specialty?.name || "Specialist"} ·{" "}
                      {p.appointment?.appointmentDate || "—"} at{" "}
                      {p.appointment?.startTime || "—"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadPdf(p._id, setErr)}
                  className="btn-primary"
                >
                  <Download size={16} />
                  Download PDF
                </button>
              </div>

              <div>
                <span className="label">Diagnosis</span>
                <p className="text-sm text-slate-800">{p.diagnosis}</p>
              </div>

              <div className="table-wrap rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Dosage</th>
                      <th>Frequency</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.medicines.map((m, idx) => (
                      <tr key={idx}>
                        <td className="font-semibold text-slate-800">
                          {m.name}
                        </td>
                        <td>{m.dosage}</td>
                        <td>{m.frequency}</td>
                        <td>{m.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(p.advice || p.followUpDate) && (
                <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                  {p.advice && (
                    <div>
                      <span className="label">Advice</span>
                      <p className="text-slate-700">{p.advice}</p>
                    </div>
                  )}
                  {p.followUpDate && (
                    <div>
                      <span className="label">Follow-up date</span>
                      <p className="font-semibold text-slate-800">
                        {p.followUpDate}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export function AdminPrescriptions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data } = await api.get("/prescriptions");
        if (active) setItems(data.prescriptions || []);
      } catch (e) {
        if (active) {
          setErr(e.response?.data?.message || "Unable to load prescriptions");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="All prescriptions"
        subtitle="Review digital prescriptions issued across the platform."
      />
      <ErrorBanner value={err} />
      {loading ? (
        <LoadingState text="Loading prescriptions..." />
      ) : items.length === 0 ? (
        <EmptyState text="No prescriptions issued yet." />
      ) : (
        <div className="panel table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Diagnosis</th>
                <th>Medicines</th>
                <th>PDF</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id}>
                  <td className="font-semibold text-slate-800">
                    {p.patient?.name}
                  </td>
                  <td>{p.doctor?.user?.name}</td>
                  <td>{p.appointment?.appointmentDate || "—"}</td>
                  <td className="max-w-56 truncate text-slate-600">
                    {p.diagnosis}
                  </td>
                  <td>{p.medicines?.length || 0}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => downloadPdf(p._id, setErr)}
                      className="btn-light px-3 py-1.5 text-xs"
                    >
                      <Download size={14} />
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

// FEATURE 4: QR CHECK-IN PAGE (Doctor & Admin)

export function CheckInPage() {
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [checkedInAppt, setCheckedInAppt] = useState(null);
  const [toast, setToast] = useState(null);
  const scannerRef = useRef(null);

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const submitCheckIn = async (tokenValue) => {
    const trimmed = String(tokenValue || "").trim();
    if (!trimmed) {
      setError("Please enter or scan a check-in code.");
      return;
    }
    setBusy(true);
    setError("");
    setCheckedInAppt(null);
    try {
      const { data } = await api.post("/appointments/check-in", {
        token: trimmed,
      });
      setCheckedInAppt(data.appointment);
      setCode("");
      setToast({ type: "success", message: data.message });
    } catch (err) {
      setError(err.response?.data?.message || "Check-in failed");
    } finally {
      setBusy(false);
    }
  };

  const startScanner = async () => {
    setError("");
    setCheckedInAppt(null);
    try {
      setScanning(true);
      // Wait a tick for #qr-reader container to mount
      await new Promise((r) => setTimeout(r, 80));
      const html5Qr = new Html5Qrcode("qr-reader");
      scannerRef.current = html5Qr;
      await html5Qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          await stopScanner();
          submitCheckIn(decodedText);
        },
        () => {},
      );
    } catch (err) {
      setScanning(false);
      setError(
        err?.message ||
          "Unable to access camera. You can enter the check-in code manually below.",
      );
    }
  };

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader
        title="Patient check-in"
        subtitle="Scan a patient's appointment QR code or enter their check-in token."
      />

      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <div className="panel space-y-4 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-teal-50 p-2 text-teal-700">
                <QrCode size={20} />
              </div>
              <h2 className="font-bold text-slate-800">QR Camera Scanner</h2>
            </div>
            {!scanning ? (
              <button
                type="button"
                onClick={startScanner}
                className="btn-primary"
              >
                <Camera size={16} />
                Start camera
              </button>
            ) : (
              <button
                type="button"
                onClick={stopScanner}
                className="btn-light"
              >
                <CameraOff size={16} />
                Stop camera
              </button>
            )}
          </div>

          {scanning ? (
            <div
              id="qr-reader"
              className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900"
            />
          ) : (
            <div className="grid h-52 place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-sm text-slate-500">
              <div>
                <QrCode className="mx-auto mb-2 text-slate-400" size={32} />
                <p>Click &ldquo;Start camera&rdquo; to scan a patient QR</p>
              </div>
            </div>
          )}
        </div>

        <div className="panel space-y-5 p-6">
          <h2 className="font-bold text-slate-800">Manual check-in</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCheckIn(code);
            }}
            className="space-y-4"
          >
            <label className="block">
              <span className="label">Check-in code</span>
              <input
                className="field font-mono"
                placeholder="Paste or type check-in token"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            <ErrorBanner value={error} />
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? "Checking in…" : "Mark Checked-in"}
            </button>
          </form>

          {checkedInAppt && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 font-bold text-emerald-800">
                <CheckCircle2 size={18} />
                Checked-in
              </div>
              <div className="mt-3 space-y-1 text-sm text-emerald-900">
                <p>
                  <span className="font-medium">Patient:</span>{" "}
                  <b>{checkedInAppt.patientName}</b>
                </p>
                <p>
                  <span className="font-medium">Doctor:</span>{" "}
                  <b>{checkedInAppt.doctorName}</b>
                </p>
                <p>
                  <span className="font-medium">Time:</span>{" "}
                  {checkedInAppt.appointmentDate} · {checkedInAppt.startTime} –{" "}
                  {checkedInAppt.endTime}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
