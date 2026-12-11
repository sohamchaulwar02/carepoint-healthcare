export function minutes(value) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}
export function clock(total) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
export function dateInIndia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
export function isPastSlot(date, time) {
  const now = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
  );
  const [y, m, d] = date.split("-").map(Number),
    [h, min] = time.split(":").map(Number);
  return new Date(y, m - 1, d, h, min) <= now;
}
