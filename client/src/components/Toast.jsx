import { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (toast) {
      const t = setTimeout(onClose, 3500);
      return () => clearTimeout(t);
    }
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      role="status"
      className="fixed right-5 top-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg"
    >
      <span className={isError ? "text-red-600" : "text-teal-700"}>
        {isError ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
      </span>
      <p className="flex-1 text-sm font-medium text-slate-800">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      >
        <X size={16} />
      </button>
    </div>
  );
}
