const router = require("express").Router();

const upload = require("../config/upload");

const {
  sendMessage,
  getMessages,
  markSeen,
  deleteForMe,
  deleteForEveryone,
  forwardMessage
} = require("../controllers/messageController");


/* ================= SEND MESSAGE ================= */
router.post(
  "/",
  upload.single("file"),
  sendMessage
);

/* ================= GET MESSAGES ================= */
router.get("/:chatId", getMessages);

/* ================= SEEN ================= */
router.put("/seen/:chatId", markSeen);

/* ================= DELETE ================= */
router.put("/delete/me/:messageId", deleteForMe);

router.put(
  "/delete/everyone/:messageId",
  deleteForEveryone
);

/* ================= FORWARD ================= */
router.post("/forward", forwardMessage);

module.exports = router;