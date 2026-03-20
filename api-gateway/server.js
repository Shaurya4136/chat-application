require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const { createProxyMiddleware } =
require("http-proxy-middleware");
const verifyJWT =
require("./middleware/authMiddleware");

const forward =
require("./utils/forward");

const app = express();
app.disable("etag");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
/* ================= CORS ================= */

app.use(cors({
  origin:"http://localhost:5173",
  credentials:true
}));

/* ================= LOGGER ================= */

app.use((req,res,next)=>{
  console.log(
    "Gateway Hit:",
    req.method,
    req.url
  );
  next();
});


// ✅ SERVE MEDIA FIRST (NO AUTH)
// ✅ MEDIA (NO AUTH)
app.use(
  "/media",
  createProxyMiddleware({
    target: "http://message-service:5008",
    changeOrigin: true,
    pathRewrite: {
      "^/media": "",
    },
  })
);


/* ================= AUTH ================= */

app.use(
  "/auth",
  express.json(),
  async (req,res)=>{

    try{

      const response = await axios({
        method:req.method,
        url:`http://auth-service:5001${req.originalUrl}`,
        data:req.body
      });

      res.status(response.status)
         .json(response.data);

    }catch(err){

      res.status(
        err.response?.status || 500
      ).json(
        err.response?.data ||
        {message:"Gateway error"}
      );
    }
});


/* ================= PROTECTED ================= */

app.use(
 "/users",
 verifyJWT,
 forward("http://user-service:5006")
);

app.use(
 "/chat",
 verifyJWT,
 forward("http://chat-service:5002")
);

app.use(
 "/message",
 verifyJWT,
 forward("http://message-service:5008")
);

app.use(
 "/media",
 verifyJWT,
 forward("http://media-service:5003")
);

app.use(
 "/notify",
 verifyJWT,
 forward("http://notification-service:5004")
);

app.use(
 "/presence",
 verifyJWT,
 forward("http://presence-service:5005")
);


/* ================= HEALTH ================= */

app.get("/health",(req,res)=>{
  res.send("API Gateway Running 🚀");
});


/* ================= START ================= */

const PORT =
process.env.PORT || 5007;

app.listen(PORT,"0.0.0.0",()=>{
  console.log(`🚀 Gateway running ${PORT}`);
});