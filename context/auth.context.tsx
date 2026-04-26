import api from "@/config/axios";
import * as SecureStore from "expo-secure-store";
import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext<{
  token: string | null;
  isLoading: boolean;
  signIn: (token: string) => void;
  signOut: () => void;
}>({
  token: null,
  isLoading: true,
  signIn: () => {},
  signOut: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadToken = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync("userToken");

        if (storedToken) {
          setToken(storedToken);

          try {
            const response = await api.get("/api/auth/get-session");

            if (!response.data || !response.data.user) {
              throw { response: { status: 401 } }; 
            }
          } catch (networkError: any) {
            if (
              networkError.response?.status === 401 ||
              networkError.response?.status === 403
            ) {
              console.log("Sesión expirada confirmada por el servidor");
              await SecureStore.deleteItemAsync("userToken");
              setToken(null);
            } else {
              console.log("Error de red o servidor, manteniendo sesión local");
            }
          }
        }
      } catch (e) {
        console.log("Error leyendo SecureStore");
      } finally {
        setIsLoading(false);
      }
    };
    loadToken();
  }, []);

  const signIn = async (newToken: string) => {
    await SecureStore.setItemAsync("userToken", newToken);
    setToken(newToken);
  };

  const signOut = async () => {
    try {
      await api.post("/api/auth/sign-out");
    } catch (error) {
      console.error("Error en el logout del servidor", error);
    }
    await SecureStore.deleteItemAsync("userToken");
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
