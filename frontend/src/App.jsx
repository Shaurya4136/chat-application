import { BrowserRouter, Routes, Route }
from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";

import AuthProvider,
{ useAuth }
from "./context/AuthProvider";

import ProtectedRoute
from "./components/ProtectedRoute";

import {
  SocketProvider
} from "./context/SocketContext";


function AppRoutes(){

  const auth = useAuth();

  /* SAFE CHECK */
  if(!auth){
    return null;
  }

  const user = auth.user;

  return(
    <SocketProvider user={user}>

      <Routes>

        <Route path="/" element={<Login/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>

        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat/>
            </ProtectedRoute>
          }
        />

      </Routes>

    </SocketProvider>
  );
}


export default function App(){
  return(
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes/>
      </AuthProvider>
    </BrowserRouter>
  );
}