export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}
export function errorHandler(err, req, res, next) {
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  if (err.statusCode) status = err.statusCode;
  if (err.code === 11000) {
    status = 409;
    err.message = "This time slot is already booked";
  }
  if (err.name === "ValidationError" || err.name === "CastError") status = 400;
  res.status(status).json({ message: err.message || "Server error" });
}
