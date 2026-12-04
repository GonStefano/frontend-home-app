import api from "@/config/axios";
import { CreateTaskDTO, manyTasks, Tasks } from "../types/tasks.type";

const taskService = {
  getAll: async () => {
    const response = await api.get<manyTasks>("/api/tasks");
    console.log(response.data)
    return response.data;
  },

  getToday: async () : Promise<{count: number}> => {
    const date = new Date().toISOString().split("T")[0]; 
    const response = await api.get<{count: number}>(`/api/tasks/date/${date}`);
    console.log("Tareas para hoy:", response.data);
    return response.data;
  },

  create: async (taskData: CreateTaskDTO): Promise<Tasks> => {
    const response = await api.post("/api/tasks", taskData);
    console.log("Tarea creada:", response.data);
    return response.data;
  },

  delete: async (taskId: string) => {
    await api.delete(`/api/tasks/${taskId}`);
  },
};

export default taskService;
