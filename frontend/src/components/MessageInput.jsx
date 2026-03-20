import { useState, useRef } from "react";
import EmojiPicker from "emoji-picker-react";
import { Smile, Paperclip, Send } from "lucide-react";
import { motion } from "framer-motion";
import { useSocket } from "../context/SocketContext";

export default function MessageInput({ onSend, activeUser }) {

  const socket = useSocket();

  const user =
    JSON.parse(localStorage.getItem("user"));

  const senderId =
    user?._id || user?.id || user?.userId;

  const [message,setMessage]=useState("");
  const [showEmoji,setShowEmoji]=useState(false);
  const [file,setFile]=useState(null);

  const typingTimeout = useRef(null);

  /* ================= TYPING EVENT ================= */

  const handleTyping = (text) => {

    setMessage(text);

    if(!socket || !activeUser?._id) return;

    socket.emit("typing",{
      senderId,
      receiverId:activeUser._id
    });

    /* STOP TYPING AFTER DELAY */

    if(typingTimeout.current){
      clearTimeout(typingTimeout.current);
    }

    typingTimeout.current = setTimeout(()=>{
      socket.emit("stopTyping",{
        receiverId:activeUser._id
      });
    },1500);

  };

  /* ================= EMOJI ================= */

  const handleEmojiClick=(emojiData)=>{
    setMessage(prev=>prev+emojiData.emoji);
  };

  /* ================= FILE ================= */

  const handleFileChange=(e)=>{

    const selected=e.target.files[0];

    if(selected) setFile(selected);

  };

  /* ================= SEND ================= */

  const handleSend=()=>{

    if(!message && !file) return;

    onSend({
      text:message,
      file
    });

    setMessage("");
    setFile(null);
    setShowEmoji(false);

    socket?.emit("stopTyping",{
      receiverId:activeUser?._id
    });

  };

  /* ================= ENTER SEND ================= */

  const handleKeyDown=(e)=>{
    if(e.key==="Enter"){
      e.preventDefault();
      handleSend();
    }
  };

  /* ================= UI ================= */

  return(

<div className="relative flex items-center gap-2 p-3">

{/* EMOJI PICKER */}

{showEmoji && (

<div className="absolute bottom-14 left-0 z-50">

<EmojiPicker
onEmojiClick={handleEmojiClick}
height={350}
/>

</div>

)}

{/* EMOJI BUTTON */}

<button
onClick={()=>setShowEmoji(!showEmoji)}
className="text-white p-2 hover:bg-white/10 rounded"
>
<Smile size={20}/>
</button>


{/* FILE UPLOAD */}

<label className="cursor-pointer text-white p-2 hover:bg-white/10 rounded">

<Paperclip size={20}/>

<input
type="file"
hidden
onChange={handleFileChange}
/>

</label>


{/* MESSAGE INPUT */}

<input
value={message}
onChange={(e)=>handleTyping(e.target.value)}
onKeyDown={handleKeyDown}
placeholder="Type a message..."
className="flex-1 bg-zinc-800 text-white px-4 py-2 rounded-full outline-none"
/>


{/* SEND BUTTON */}

<motion.button
whileTap={{scale:0.9}}
onClick={handleSend}
className="bg-indigo-600 p-2 rounded-full text-white"
>

<Send size={18}/>

</motion.button>


{/* FILE PREVIEW */}

{file && (

<p className="absolute -top-5 left-3 text-xs text-gray-300">
📎 {file.name}
</p>

)}

</div>

);

}