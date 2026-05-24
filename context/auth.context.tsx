import api from "@/config/axios";
import { useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import React, { createContext, useContext, useEffect, useState } from "react";

interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
}

const AuthContext = createContext<{
  token: string | null;
  user: User | null;
  isLoading: boolean;
  signIn: (token: string) => void;
  signOut: () => void;
}>({
  token: null,
  user: null,
  isLoading: true,
  signIn: () => {},
  signOut: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();
  const loadToken = async () => {
    try {
      const storedToken = await SecureStore.getItemAsync("userToken");
      if (storedToken) {
        setToken(storedToken);
        const response = await api.get("/api/auth/get-session");

        if (response.data && response.data.user) {
          setUser(response.data.user);
          console.log("Usuario cargado desde sesión:", response.data.user);
        }
      }
    } catch (e) {
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadToken();
  }, []);

  const signIn = async (newToken: string) => {
    await SecureStore.setItemAsync("userToken", newToken);
    setToken(newToken);
    try {
      const response = await api.get("/api/auth/get-session");
      if (response.data?.user) {
        setUser(response.data.user);
      }
    } catch {
      setUser(null);
    }
  };

  const signOut = async () => {
    try {
      await api.post("/api/auth/sign-out");
    } catch (error) {
      console.error("Error en el logout del servidor", error);
    }
    await SecureStore.deleteItemAsync("userToken");
    queryClient.clear();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
