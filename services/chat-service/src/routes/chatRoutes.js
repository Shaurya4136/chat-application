const router = require("express").Router();

const {
  createChat,
  getUserChats
} = require("../controllers/chatController");

/* CREATE CHAT */
router.post("/", createChat);

/* GET USER CHATS */
router.get("/:userId", getUserChats);

module.exports = router;