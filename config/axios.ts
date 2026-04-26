import axios from "axios";
import { Platform } from "react-native";

// Si usas Android Emulator, 'localhost' no funciona, usa '10.0.2.2'
// Si usas dispositivo físico, usa tu IP local (ej: 192.168.1.50)
const baseURL = "http://192.168.1.135:3000";

const api = axios.create({
  baseURL,
  timeout: 10000, // 10 segundos
  headers: {
    "Content-Type": "application/json",
  },
});

// --- INTERCEPTORES (Opcional pero muy pro) ---

/* // 1. Antes de enviar la petición (por ejemplo, para añadir el Token)
api.interceptors.request.use(
  async (config) => {
    // Aquí podrías leer el token de AsyncStorage si ya tienes auth
    // const token = await AsyncStorage.getItem("userToken");
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Al recibir la respuesta (para manejar errores globales)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // El servidor respondió con un error (400, 401, 500)
      console.error("Error de API:", error.response.data.message || error.message);
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta (Server caído)
      console.error("Error de Red: No se pudo contactar con el servidor");
    }
    return Promise.reject(error);
  }
); */

export default api;