function devErr(err) {
  if (!err) return "Server error";
  return process.env.NODE_ENV === "production" ? "Server error" : err.message || "Server error";
}

module.exports = { devErr };
