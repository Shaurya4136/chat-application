require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const routes = require("./routes/chatRoutes");

const app = express();
/* ✅ VERY IMPORTANT */


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
/* ================= DB ================= */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Chat DB Connected"))
  .catch(err => console.log(err));

/* ================= ROUTES ================= */
/*
   IMPORTANT:
   Gateway already provides /chat
*/
app.use("/", routes);

/* ================= HEALTH ================= */

app.get("/health", (req, res) => {
  res.send("Chat Service Running ✅");
});

/* ================= START ================= */

app.listen(5002, "0.0.0.0", () =>
  console.log("🚀 Chat Service 5002")
);