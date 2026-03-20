const Message = require("../models/Message");
const mongoose = require("mongoose");
// const { getIO } = require("../../../socket-gateway/server");
const axios = require("axios");

// =================================================
// SEND MESSAGE
// =================================================
const sendMessage = async (req, res) => {
  try {

    const { chatId, senderId, text, replyTo } =
req.body;

    if (!chatId || !senderId) {
      return res.status(400).json({
        message: "chatId or senderId missing"
      });
    }

    let fileData = {};

    // ✅ FILE UPLOAD
    if (req.file) {

      const isImage =
        req.file.mimetype.startsWith("image");

      fileData = {
        fileUrl:
          `/media/uploads/${req.file.filename}`, // ✅ SAVE PATH ONLY

        fileName:
          req.file.originalname,

        fileType:
          req.file.mimetype,

        messageType:
          isImage ? "image" : "file",
      };
    }

    const message = await Message.create({
  chatId,
  senderId,
  text:text || "",
  replyTo: replyTo || null,
  deliveredTo:[senderId],
  ...fileData
});

await axios.post(
  "http://socket-gateway:7000/emit-message",
  {
    chatId,
    message,
    senderId
  }
);

res.json(message);

  } catch (err) {
    console.error("SEND MESSAGE ERROR:", err);
    res.status(500).json({
      message: "Server Error"
    });
  }
};



// =================================================
// GET MESSAGES
// =================================================
// =================================================
// GET MESSAGES
// =================================================


/* ================= GET CHAT MESSAGES ================= */

const getMessages = async (req,res)=>{

try{

const { chatId } = req.params;
const { userId } = req.query;

console.log("Fetching messages for:",chatId);

const messages = await Message
.find({
chatId,
deletedFor:{
$ne:userId
}
})
.sort({createdAt:1})
.populate("replyTo");

res.status(200).json(messages);

}catch(err){

console.error("GET MESSAGE ERROR:",err);

res.status(500).json({
message:"Failed to fetch messages"
});
}
};



const deleteForMe = async (req,res)=>{
  try{

    const { messageId } = req.params;
    const { userId } = req.body;

    await Message.findByIdAndUpdate(
      messageId,
      {
        $addToSet:{
          deletedFor:userId
        }
      }
    );

    res.json({message:"Deleted for me"});

  }catch(err){
    console.error(err);
    res.status(500).json(err);
  }
};

const deleteForEveryone = async (req,res)=>{
  try{

    const { messageId } = req.params;

    const message =
      await Message.findByIdAndUpdate(
        messageId,
        {
          isDeletedForEveryone:true,
          text:"",
          fileUrl:null,
          fileName:null,
          fileType:null
        },
        { new:true }
      );

    /* ✅ REALTIME DELETE EVENT */
    await axios.post(
      "http://socket-gateway:7000/delete-message",
      {
        chatId: message.chatId,
        messageId
      }
    );

    res.json({
      message:"Deleted for everyone"
    });

  }catch(err){
    console.error(err);
    res.status(500).json(err);
  }
};



const forwardMessage = async (req,res)=>{
  try{

    const {
      messageId,
      chatId,
      senderId
    } = req.body;

    const oldMessage =
      await Message.findById(messageId);

    if(!oldMessage)
      return res.status(404)
      .json({message:"Message not found"});

    const newMessage =
      await Message.create({

        chatId,
        senderId,

        text:oldMessage.text,
        fileUrl:oldMessage.fileUrl,
        fileName:oldMessage.fileName,
        fileType:oldMessage.fileType,
        messageType:oldMessage.messageType,

        forwarded:true
      });

    res.json(newMessage);

  }catch(err){
    res.status(500).json(err);
  }
};

const markSeen = async(req,res)=>{

  try{

    const { chatId } = req.params;
    const { userId } = req.body;

    await Message.updateMany(
      {
        chatId,
        seenBy:{ $ne:userId }
      },
      {
        $addToSet:{
          seenBy:userId
        }
      }
    );

    res.json({message:"Seen updated"});

  }catch(err){
    res.status(500).json(err);
  }
};

module.exports = {
  sendMessage,
  getMessages,
  deleteForMe,
  deleteForEveryone,
  markSeen,
  forwardMessage
};