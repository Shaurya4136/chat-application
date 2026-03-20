require("dotenv").config();
const express=require("express");
const mongoose=require("mongoose");
const cors=require("cors");

const routes=
require("./routes/messageRoutes");

const app=express();

app.use(cors());
app.use(express.json());
app.use((req,res,next)=>{
  console.log("MESSAGE HIT:", req.url);
  next();
});
mongoose.connect(process.env.MONGO_URI)
.then(()=>console.log("Message DB Connected"));

app.use("/",routes);



const path = require("path");

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "../uploads"),
    {
      setHeaders: (res, filePath) => {

        if (filePath.endsWith(".png")) {
          res.setHeader("Content-Type", "image/png");
        }

        if (filePath.endsWith(".jpg") || filePath.endsWith(".jpeg")) {
          res.setHeader("Content-Type", "image/jpeg");
        }

        if (filePath.endsWith(".gif")) {
          res.setHeader("Content-Type", "image/gif");
        }
      }
    }
  )
);

app.listen(5008,"0.0.0.0",
()=>console.log("Message Service 5008"));