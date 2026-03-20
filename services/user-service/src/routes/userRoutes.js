const router = require("express").Router();
const { getAllUsers } = require("../controllers/userController");

// GET USERS
router.get("/", getAllUsers);

module.exports = router;