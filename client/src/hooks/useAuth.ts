import { useState, useEffect } from "react";
import { api } from "../api/client.ts";
import type { User } from "../api/types.ts";

export function useAuth() {
  const [user, setUser] = useState<User | null | undefined>(undefined); // undefined = loading

  useEffect(() => {
    api.get<{ user: User | null }>("/auth/me")
      .then((res) => setUser(res.user))
      .catch(() => setUser(null));
  }, []);

  const logout = async () => {
    await api.post("/auth/logout", {});
    setUser(null);
  };

  return { user, logout, loading: user === undefined };
}
