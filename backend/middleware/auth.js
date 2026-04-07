const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { devErr } = require("../utils/devErr");

function getTokenFromHeader(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  return auth.slice(7);
}

async function authMiddleware(req, res, next) {
  try {
    const token = getTokenFromHeader(req);
    if (!token) {
      return res.status(401).json({ message: "Missing or invalid token" });
    }
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing (check backend/.env).");
      return res.status(500).json({ message: devErr(new Error("JWT_SECRET not configured")) });
    }
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    if (!decoded.userId || !mongoose.Types.ObjectId.isValid(decoded.userId)) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    console.error("authMiddleware:", err);
    return res.status(500).json({ message: devErr(err) });
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

function requireWorker(req, res, next) {
  if (req.user.role !== "worker") {
    return res.status(403).json({ message: "Only workers can mark tasks complete" });
  }
  next();
}

module.exports = { authMiddleware, requireAdmin, requireWorker, getTokenFromHeader };
