import api from "@/config/axios";
import { CreateFamily, FamilyMember } from "../types/family.types";

export const FamilyService = {
  getFamily: async () => {
    const { data } = await api.get("/api/families");
    console.log(data)
    return data;
  },

  createFamily: async (name: string): Promise<CreateFamily> => {
    const { data } = await api.post("/api/families", {
      name: name,
    });
    return data;
  },

  addUserToFamily: async (email: string, id: string): Promise<CreateFamily> => {
    const { data } = await api.post(`/api/families/${id}/members`, {
      email: email,
    });
    return data;
  },

  getFamilyUsers: async (id: string): Promise<FamilyMember[]> => {
    const { data } = await api.get(`/api/families/${id}/members`);
    return data;
  },
};
