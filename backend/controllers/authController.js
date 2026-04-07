const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { devErr } = require("../utils/devErr");

function signToken(userId) {
  return jwt.sign({ userId: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!user.password || typeof user.password !== "string") {
      console.error("User has no password hash; re-run seed or reset user.");
      return res.status(401).json({ message: "Invalid email or password" });
    }
    let ok = false;
    try {
      ok = await bcrypt.compare(password, user.password);
    } catch (cmpErr) {
      console.error("bcrypt.compare failed:", cmpErr);
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!ok) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing (check backend/.env path and variables).");
      return res.status(500).json({ message: devErr(new Error("JWT_SECRET not configured")) });
    }
    let token;
    try {
      token = signToken(user._id);
    } catch (jwtErr) {
      console.error("jwt.sign failed:", jwtErr);
      return res.status(500).json({ message: devErr(jwtErr) });
    }
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: devErr(err) });
  }
}

module.exports = { login };
