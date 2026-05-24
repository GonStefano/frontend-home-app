import api from "@/config/axios";
import { User } from "../types/auth.type";

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

const AuthService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>("/api/auth/sign-in/email", {
      email,
      password,
    });
    return data;
  },

  signUp: async (name: string, email: string, password: string): Promise<User> => {
    try {
      const response = await api.post("/api/users", {
        name,
        email,
        password,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.post("/api/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

export default AuthService;
