export default function StatCard({ label, value, icon: Icon, color = "teal" }) {
  const colors = {
    teal: "bg-teal-50 text-teal-700 ring-1 ring-teal-100",
    blue: "bg-teal-50 text-teal-700 ring-1 ring-teal-100",
    green: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/70",
    orange: "bg-amber-100 text-amber-800 ring-1 ring-amber-200/70",
    purple: "bg-slate-100 text-slate-800 ring-1 ring-slate-200",
    red: "bg-red-100 text-red-800 ring-1 ring-red-200/70",
  };
  return (
    <div className="panel p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <span className="muted font-medium">{label}</span>
        <span className={`rounded-xl p-2.5 ${colors[color] || colors.teal}`}>
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800 tabular-nums">
        {value ?? 0}
      </p>
    </div>
  );
}
