import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import { useEffect, useRef, useState } from "react";
import API from "../api/axios";
import { useSocket } from "../context/SocketContext";

export default function ChatWindow({ activeUser }) {

  const socket = useSocket();

  const user = JSON.parse(localStorage.getItem("user"));

  const senderId =
    user?._id || user?.id || user?.userId;

  const receiverId = activeUser?._id;

  const [messages,setMessages]=useState([]);
  const [chatId,setChatId]=useState(null);
  const [replyMessage,setReplyMessage]=useState(null);
  const [typingUser,setTypingUser]=useState(false);

  const [page,setPage]=useState(1);
  const [hasMore,setHasMore]=useState(true);

  const containerRef = useRef(null);
  const bottomRef = useRef(null);

  /* AUTO SCROLL */

  const scrollToBottom=()=>{
    bottomRef.current?.scrollIntoView({
      behavior:"smooth"
    });
  };

  /* NORMALIZE MESSAGE */

  const normalizeMessage=(m={})=>({

    _id:m._id,
    chatId:m.chatId,

    text:m.text||"",

    senderId:
      typeof m.senderId==="object"
        ? m.senderId._id
        : m.senderId,

    fileUrl:m.fileUrl||null,
    fileName:m.fileName||null,
    fileType:m.fileType||null,

    replyTo:m.replyTo||null,

    seenBy:m.seenBy||[],
    deliveredTo:m.deliveredTo||[],

    createdAt:m.createdAt||new Date(),

    isDeletedForEveryone:
      m.isDeletedForEveryone||false

  });

  /* TYPING INDICATOR */

  useEffect(()=>{

    if(!socket) return;

    const handleTyping=(data)=>{

      if(data.senderId===receiverId){

        setTypingUser(true);

        setTimeout(()=>{
          setTypingUser(false);
        },1500);

      }

    };

    socket.on("typing",handleTyping);

    return ()=>{
      socket.off("typing",handleTyping);
    };

  },[socket,receiverId]);

  /* INITIAL CHAT LOAD */

  useEffect(()=>{

    if(!receiverId || !senderId) return;

    const init=async()=>{

      const chatRes=await API.post("/chat",{
        senderId:String(senderId),
        receiverId:String(receiverId)
      });

      const chat=chatRes.data;

      setChatId(chat._id);

      loadMessages(chat._id,1);

    };

    init();

  },[receiverId]);

  /* LOAD MESSAGES */

  const loadMessages=async(chat,pageNum)=>{

    const prevHeight=
      containerRef.current?.scrollHeight;

    const res=await API.get(`/message/${chat}`,{
      params:{
        userId:senderId,
        page:pageNum,
        limit:20
      }
    });

    const newMsgs=
      (res.data||[]).map(normalizeMessage);

    if(pageNum===1){

      setMessages(newMsgs);

      setTimeout(scrollToBottom,100);

    }else{

      setMessages(prev=>[
        ...newMsgs,
        ...prev
      ]);

      setTimeout(()=>{

        const newHeight=
          containerRef.current?.scrollHeight;

        containerRef.current.scrollTop=
          newHeight-prevHeight;

      },0);

    }

    if(newMsgs.length<20)
      setHasMore(false);

  };

  /* INFINITE SCROLL */

  useEffect(()=>{

    const el=containerRef.current;

    if(!el) return;

    const handleScroll=()=>{

      if(el.scrollTop===0 && hasMore){

        const next=page+1;

        setPage(next);

        loadMessages(chatId,next);

      }

    };

    el.addEventListener("scroll",handleScroll);

    return()=>{
      el.removeEventListener("scroll",handleScroll);
    };

  },[page,chatId,hasMore]);

  /* SOCKET REALTIME */

  useEffect(()=>{

    if(!socket || !chatId) return;

    socket.emit("joinChat",String(chatId));

    const handleMessage=(data)=>{

      if(data.chatId!==chatId) return;

      const msg=normalizeMessage(data);

      setMessages(prev=>
        prev.some(m=>m._id===msg._id)
          ? prev
          : [...prev,msg]
      );

      scrollToBottom();

    };

    const handleDelete=(data)=>{

      setMessages(prev=>
        prev.map(m=>
          m._id===data.messageId
          ? {...m,isDeletedForEveryone:true,text:""}
          : m
        )
      );

    };

    socket.on("getMessage",handleMessage);
    socket.on("messageDeleted",handleDelete);

    return()=>{

      socket.off("getMessage",handleMessage);
      socket.off("messageDeleted",handleDelete);

    };

  },[socket,chatId]);

  /* SEND MESSAGE */

  const handleSendMessage=async(data)=>{

    if(!chatId) return;

    const formData=new FormData();

    formData.append("chatId",chatId);
    formData.append("senderId",senderId);
    formData.append("text",data.text||"");

    if(replyMessage)
      formData.append("replyTo",replyMessage._id);

    if(data.file)
      formData.append("file",data.file);

    await API.post("/message",formData);

    setReplyMessage(null);

    scrollToBottom();

  };

  const deleteForEveryone=async(id)=>{
    await API.put(`/message/delete/everyone/${id}`);
  };

  /* DATE LABEL */

  const formatDateLabel=(date)=>{

    const today=new Date();
    const msgDate=new Date(date);

    const diff=
      today.setHours(0,0,0,0)-
      msgDate.setHours(0,0,0,0);

    if(diff===0) return "Today";
    if(diff===86400000) return "Yesterday";

    return msgDate.toLocaleDateString();

  };

  const firstUnreadIndex=
    messages.findIndex(
      m=>!m.seenBy?.includes(senderId)
    );

  if(!activeUser?._id){
    return(
      <div className="flex flex-1 items-center justify-center text-zinc-400">
        Select user 💬
      </div>
    );
  }

  return(

<div className="flex flex-col flex-1 bg-[#0b0f19]">

{/* HEADER */}

<div className="h-16 flex flex-col justify-center px-6 border-b border-white/10">

<h2 className="text-white font-semibold">
{activeUser.name}
</h2>

{typingUser &&(
<p className="text-xs text-indigo-400">
typing...
</p>
)}

</div>

{/* CHAT AREA */}

<div
ref={containerRef}
className="flex-1 overflow-y-auto px-6 py-6 space-y-2"
>

{messages.map((msg,index)=>{

const prev=messages[index-1];
const next=messages[index+1];

const isFirst=
!prev || prev.senderId!==msg.senderId;

const isLast=
!next || next.senderId!==msg.senderId;

const showDate=
index===0 ||
formatDateLabel(messages[index-1].createdAt)
!==formatDateLabel(msg.createdAt);

return(

<div key={msg._id}>

{showDate &&(

<div className="text-center my-4 text-xs text-white/60">

<span className="bg-black/40 px-3 py-1 rounded-full">
{formatDateLabel(msg.createdAt)}
</span>

</div>

)}

{index===firstUnreadIndex &&(

<div className="text-center text-xs text-indigo-400 my-3">
Unread Messages
</div>

)}

<MessageBubble
message={msg}
own={String(msg.senderId)===String(senderId)}
isFirst={isFirst}
isLast={isLast}
onReply={()=>setReplyMessage(msg)}
onDeleteEveryone={()=>deleteForEveryone(msg._id)}
/>

</div>

);

})}

<div ref={bottomRef}/>

</div>

{/* INPUT */}

<div className="p-4 border-t border-white/10">

<MessageInput
onSend={handleSendMessage}
activeUser={activeUser}
/>

</div>

</div>

);

}