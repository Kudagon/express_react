// resources/contexts/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";
import { fetchMe } from "../utils/helpers";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // hydrate user on app start
  useEffect(() => {
    (async () => {
      const me = await fetchMe();
      setUser(me);
      setLoading(false);
    })();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
