require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Database Connected"));

// ✅ IMPORTANT FIX
app.use("/auth", authRoutes);

app.get("/health", (req, res) => {
  res.send("Auth Service Running ✅");
});

app.listen(5001, "0.0.0.0" , () => {
  console.log("🚀 Service running on port 5001");
});