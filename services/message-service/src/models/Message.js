const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({

  chatId:{
    type:String,
    required:true
  },

  senderId:{
    type:String,
    required:true
  },

  text:{
    type:String,
    default:""
  },

  fileUrl:String,
  fileName:String,
  fileType:String,

  messageType:{
    type:String,
    enum:["text","image","file"],
    default:"text"
  },

  /* ✅ REPLY SUPPORT */
  replyTo:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Message",
    default:null
  },

  /* ✅ WHATSAPP TICKS */
  deliveredTo:[String],
  seenBy:[String],

  /* ✅ DELETE SYSTEM */
  deletedFor:[String],

  isDeletedForEveryone:{
    type:Boolean,
    default:false
  },

  forwarded:{
    type:Boolean,
    default:false
  }

},{
  timestamps:true
});

module.exports =
mongoose.model("Message",messageSchema);