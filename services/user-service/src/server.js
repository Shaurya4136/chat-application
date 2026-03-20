require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const userRoutes = require("./routes/userRoutes"); // ✅ ADD

const app = express();

app.use(express.json());

/* ================= DATABASE ================= */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ Database Connected"))
.catch((err) => {
  console.error("❌ DB Connection Failed:", err.message);
  process.exit(1);
});

/* ================= ROUTES ================= */

app.use("/", userRoutes); // ✅ ADD THIS

/* ================= HEALTH CHECK ================= */

app.get("/health", (req, res) => {
  res.send("Service Running ✅");
});

/* ================= PORT ================= */

const PORT = process.env.PORT || 5006;

app.listen(PORT, () => {
  console.log(`🚀 User Service running on port ${PORT}`);
});