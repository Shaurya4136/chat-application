const User = require("../models/User");

// ✅ GET ALL USERS FOR SIDEBAR
exports.getAllUsers = async (req, res) => {
  try {

    const users = await User
      .find()
      .select("-password");

    res.status(200).json(users);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch users",
    });
  }
};