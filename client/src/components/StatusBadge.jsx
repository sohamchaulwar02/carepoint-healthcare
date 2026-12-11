export default function StatusBadge({ status }) {
  const styles = {
    Pending: {
      badge: "bg-amber-100 text-amber-800",
      dot: "bg-amber-600",
    },
    Done: {
      badge: "bg-emerald-100 text-emerald-800",
      dot: "bg-emerald-600",
    },
    Cancelled: {
      badge: "bg-red-100 text-red-800",
      dot: "bg-red-600",
    },
    "No-show": {
      badge: "bg-slate-200/80 text-slate-700",
      dot: "bg-slate-500",
    },
    approved: {
      badge: "bg-emerald-100 text-emerald-800",
      dot: "bg-emerald-600",
    },
    pending: {
      badge: "bg-amber-100 text-amber-800",
      dot: "bg-amber-600",
    },
    rejected: {
      badge: "bg-red-100 text-red-800",
      dot: "bg-red-600",
    },
  };
  const current = styles[status] || {
    badge: "bg-slate-100 text-slate-700",
    dot: "bg-slate-500",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${current.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      {status}
    </span>
  );
}
