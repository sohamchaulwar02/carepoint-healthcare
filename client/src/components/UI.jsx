import { AlertCircle, ClipboardList, Loader2, X } from "lucide-react";

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  const variants = {
    primary: "btn-primary",
    light: "btn-light",
    danger: "btn-danger",
  };
  return (
    <button
      className={`${variants[variant] || "btn-primary"} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ className = "", children }) {
  return <div className={`panel ${className}`}>{children}</div>;
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-800">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function DataTable({ headers, children }) {
  return (
    <div className="panel table-wrap">
      <table className="w-full text-sm">
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="text-slate-700">{children}</tbody>
      </table>
    </div>
  );
}

export function Modal({ open, title, subtitle, onClose, children }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-800">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              <X size={18} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

export function LoadingState({ text = "Loading..." }) {
  return (
    <div className="panel flex items-center justify-center gap-3 py-14 text-sm font-medium text-slate-500">
      <Loader2 size={18} className="animate-spin text-teal-700" />
      <span>{text}</span>
    </div>
  );
}

export function EmptyState({ text = "Nothing to show yet" }) {
  return (
    <div className="panel py-14 text-center">
      <ClipboardList className="mx-auto mb-3 text-slate-300" size={34} />
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}

export function ErrorBanner({ value }) {
  if (!value) return null;
  return (
    <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
      <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-600" />
      <span>{value}</span>
    </div>
  );
}
