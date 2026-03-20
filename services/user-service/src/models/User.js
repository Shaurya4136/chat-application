const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: String,

  avatar: {
    type: String,
    default: "https://i.pravatar.cc/150"
  }
},
{ timestamps: true }
);

module.exports = mongoose.model("User", userSchema);