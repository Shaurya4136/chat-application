require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();

app.use(express.json());

/* ================= DATABASE ================= */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ Database Connected"))
.catch((err) => {
  console.error("❌ DB Connection Failed:", err.message);
  process.exit(1);
});


/* ================= HEALTH CHECK ================= */

app.get("/health", (req, res) => {
  res.send("Service Running ✅");
});


/* ================= PORT ================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Service running on port ${PORT}`);
});