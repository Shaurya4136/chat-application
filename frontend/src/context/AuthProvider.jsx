import React, { useState, useEffect, useContext } from "react";
import AuthContext from "./AuthContext";
import API from "../api/axios";

export default function AuthProvider({ children }) {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const initAuth = () => {

      try {
        const storedUser =
          localStorage.getItem("user");

        const token =
          localStorage.getItem("token");

        if (storedUser && token) {

          setUser(JSON.parse(storedUser));

          API.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${token}`;
        }

      } catch (err) {
        console.error("Auth restore failed");
        localStorage.clear();
      }

      setLoading(false);
    };

    initAuth();

  }, []);

  const login = (data) => {

    localStorage.setItem("token", data.token);
    localStorage.setItem(
      "user",
      JSON.stringify(data.user)
    );

    API.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${data.token}`;

    setUser(data.user);
  };

  const logout = () => {

    localStorage.clear();

    delete API.defaults.headers.common[
      "Authorization"
    ];

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


/* ✅ ADD THIS PART */
export const useAuth = () => {
  return useContext(AuthContext);
};