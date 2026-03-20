import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { io } from "socket.io-client";
import { useAuth } from "./AuthProvider";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {

  const { user } = useAuth();
  const [socket,setSocket]=useState(null);

  useEffect(()=>{

    if(!user) return;

    const userId =
      user._id ||
      user.id ||
      user.userId;

    const newSocket = io(
      "http://localhost:7000",
      {
        transports:["websocket"]
      }
    );

    newSocket.on("connect",()=>{

      console.log(
        "✅ Socket Connected:",
        newSocket.id
      );

      /* REGISTER USER */
      newSocket.emit("registerUser",userId);

    });

    setSocket(newSocket);

    return ()=>newSocket.disconnect();

  },[user]);

  return(
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket=()=>useContext(SocketContext);