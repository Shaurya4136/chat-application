import { useEffect, useState } from "react";
import API from "../api/axios";
import { useSocket } from "../context/SocketContext";

export default function Sidebar({ setActiveUser, activeUser }) {

  const socket = useSocket();

  const [users,setUsers]=useState([]);
  const [lastMessages,setLastMessages]=useState({});
  const [unreadCounts,setUnreadCounts]=useState({});
  const [pinnedChats,setPinnedChats]=useState([]);
  const [onlineUsers,setOnlineUsers]=useState([]);

  const currentUser =
    JSON.parse(localStorage.getItem("user"));

  const currentUserId =
    currentUser?._id ||
    currentUser?.id ||
    currentUser?.userId;

  /* LOAD USERS */

  useEffect(()=>{

    if(!currentUserId) return;

    const loadUsers=async()=>{

      const res=await API.get("/users");

      const filtered=res.data.filter(
        u=>String(u._id)!==String(currentUserId)
      );

      setUsers(filtered);
    };

    loadUsers();

  },[currentUserId]);


  /* ONLINE USERS */

  useEffect(()=>{

    if(!socket) return;

    socket.on("userOnline",(id)=>{
      setOnlineUsers(prev=>[...new Set([...prev,id])]);
    });

    socket.on("userOffline",(id)=>{
      setOnlineUsers(prev=>
        prev.filter(u=>u!==id)
      );
    });

  },[socket]);


  /* LAST MESSAGE LOAD */

  useEffect(()=>{

    if(!users.length || !currentUserId) return;

    const fetchLastMessages=async()=>{

      const temp={};

      for(const user of users){

        const chatRes=await API.post("/chat",{
          senderId:String(currentUserId),
          receiverId:String(user._id)
        });

        const chatId=chatRes.data._id;

        const msgRes=await API.get(`/message/${chatId}`,{
          params:{userId:currentUserId}
        });

        const msgs=msgRes.data;

        if(msgs?.length>0){

          const last=msgs[msgs.length-1];

          temp[user._id]=
            last.text ||
            (last.fileUrl?"📎 Media":"Start chatting");

        }

      }

      setLastMessages(temp);

    };

    fetchLastMessages();

  },[users,currentUserId]);


  /* REALTIME MESSAGE */

  useEffect(()=>{

    if(!socket) return;

    const handleMessage=(data)=>{

      if(!data?.senderId) return;

      setLastMessages(prev=>({
        ...prev,
        [data.senderId]:
          data.text || "📎 Media"
      }));

      if(activeUser?._id!==data.senderId){

        setUnreadCounts(prev=>({
          ...prev,
          [data.senderId]:
            (prev[data.senderId]||0)+1
        }));

      }

    };

    socket.on("getMessage",handleMessage);

    return()=>{
      socket.off("getMessage",handleMessage);
    };

  },[socket,activeUser]);


  /* PIN CHAT */

  const togglePin=(userId)=>{

    setPinnedChats(prev=>{

      if(prev.includes(userId))
        return prev.filter(id=>id!==userId);

      return [userId,...prev];

    });

  };


  const sortedUsers=[
    ...users.filter(u=>pinnedChats.includes(u._id)),
    ...users.filter(u=>!pinnedChats.includes(u._id))
  ];


  return(

<div className="w-80 h-full flex flex-col bg-[#0f0f11] border-r border-zinc-800">

<div className="p-5 border-b border-zinc-800">
<h2 className="text-xl font-semibold text-white">
Chats
</h2>
</div>

<div className="flex-1 overflow-y-auto">

{sortedUsers.map(user=>{

const isActive=
activeUser?._id===user._id;

return(

<div
key={user._id}
onClick={()=>{

setActiveUser(user);

setUnreadCounts(prev=>({
...prev,
[user._id]:0
}));

}}
className={`flex items-center gap-4 px-5 py-4 cursor-pointer ${
isActive?"bg-zinc-800":"hover:bg-zinc-800/40"
}`}
>

<div className="relative">

<div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white">
{user.name?.charAt(0).toUpperCase()}
</div>

{onlineUsers.includes(user._id)&&(
<span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full"/>
)}

</div>

<div className="flex-1">

<p className="text-white font-semibold">
{user.name}
</p>

<p className="text-xs text-zinc-400">
{lastMessages[user._id] || "Start chatting"}
</p>

</div>

<button
onClick={(e)=>{
e.stopPropagation();
togglePin(user._id);
}}
className="text-yellow-400"
>
{pinnedChats.includes(user._id)?"📌":"📍"}
</button>

{unreadCounts[user._id]>0&&(

<div className="bg-indigo-600 text-white text-xs px-2 py-1 rounded-full">
{unreadCounts[user._id]}
</div>

)}

</div>

);
})}

</div>

</div>

);

}