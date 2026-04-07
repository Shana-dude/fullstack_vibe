/**
 * Run once after MongoDB is configured: npm run seed
 * Creates sample admin and worker users (passwords are hashed).
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const users = [
  {
    name: "Admin User",
    email: "admin@gmail.com",
    password: "admin123",
    role: "admin",
  },
  {
    name: "Worker User",
    email: "user@gmail.com",
    password: "user123",
    role: "worker",
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Set MONGODB_URI in backend/.env");
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  for (const u of users) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      console.log(`Skip (exists): ${u.email}`);
      continue;
    }
    const hash = await bcrypt.hash(u.password, 10);
    await User.create({
      name: u.name,
      email: u.email,
      password: hash,
      role: u.role,
    });
    console.log(`Created: ${u.email} (${u.role})`);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
