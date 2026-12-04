import api from "@/config/axios";
import { EnergyPrice } from "../types/light.types";

export const lightService = {

  getCheapestHour: async (): Promise<EnergyPrice> => {
    const { data } = await api.get(`/api/cheapest-hour`);
    return data;
  },

  getPricesToday: async (): Promise<EnergyPrice[]> => {
    const { data } = await api.get(`/api/prices-today`);
    return data;
  },

  getPriceByHour: async (hour: number): Promise<EnergyPrice> => {
    const cleanHour = Math.floor(hour);
    const { data } = await api.get(`/api/prices-hour/${cleanHour}`);
    console.log("Precio para la hora", cleanHour, ":", data.datos);
    return data.datos;
  },
};
