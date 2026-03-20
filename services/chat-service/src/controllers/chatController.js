const Chat = require("../models/Chat");
const mongoose = require("mongoose");

/* =========================================
   CREATE OR GET CHAT
========================================= */

const createChat = async (req, res) => {

  try {

    let { senderId, receiverId } = req.body;

    /* ✅ validation */
    if (!senderId || !receiverId) {
      return res.status(400).json({
        message: "senderId or receiverId missing"
      });
    }

    /* ✅ prevent self chat */
    if (senderId === receiverId) {
      return res.status(400).json({
        message: "Cannot chat with yourself"
      });
    }

    /* ✅ CONVERT TO OBJECTID */
    senderId =
      new mongoose.Types.ObjectId(senderId);

    receiverId =
      new mongoose.Types.ObjectId(receiverId);

    /* ✅ FIND EXISTING CHAT */
    let chat = await Chat.findOne({
      members: { $all: [senderId, receiverId] }
    });

    /* ✅ CREATE IF NOT EXISTS */
    if (!chat) {

      chat = await Chat.create({
        members: [senderId, receiverId]
      });

      console.log("✅ Chat Created:", chat._id);
    }

    res.status(200).json(chat);

  } catch (err) {

    console.error(
      "CREATE CHAT ERROR:",
      err
    );

    res.status(500).json({
      message: "Server error"
    });
  }
};


/* =========================================
   GET USER CHATS
========================================= */

const getUserChats = async (req, res) => {

  try {

    const userId =
      new mongoose.Types.ObjectId(
        req.params.userId
      );

    const chats = await Chat.find({
      members: userId
    });

    res.json(chats);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
  createChat,
  getUserChats
};