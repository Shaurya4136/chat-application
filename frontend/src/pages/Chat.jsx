import { useState, useEffect } from "react";

import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

import { useSocket }
from "../context/SocketContext";

export default function Chat() {

  const socket = useSocket();

  const [activeUser, setActiveUser] =
    useState(null);

  const [messages, setMessages] =
    useState([]);

  /* RECEIVE MESSAGE */
  useEffect(() => {

    if (!socket) return;

    socket.on("getMessage", (data) => {
      console.log("📩 New Message:", data);

      setMessages(prev => [
        ...prev,
        data
      ]);
    });

    /* CLEANUP */
    return () => {
      socket.off("getMessage");
    };

  }, [socket]);



  return (
    <div className="flex h-screen">

      <Sidebar
        activeUser={activeUser}
        setActiveUser={setActiveUser}
      />

      <ChatWindow
        activeUser={activeUser}
        messages={messages}
        setMessages={setMessages}
      />

    </div>
  );
}