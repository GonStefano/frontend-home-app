import api from "@/config/axios";
import { WeatherHour, WeatherToday } from "../types/weather.types";

export const weatherService = {
  getToday: async (city: string): Promise<WeatherToday> => {
    const cleanCity = city.trim();
    const { data } = await api.get(`/api/weatherToday/${cleanCity}`);
    console.log("Clima para hoy en", cleanCity, ":", data);
    return data;
  },

  getByHour: async (city: string, hour: number): Promise<WeatherHour> => {
    const cleanCity = city.trim();
    const cleanHour = Math.floor(hour);
    const { data } = await api.get(`/api/weatherHour/${cleanCity}/${cleanHour}`);
    return data;
  },
};