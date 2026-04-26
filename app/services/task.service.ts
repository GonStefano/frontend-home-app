import api from "@/config/axios";
import { Task } from "react-native";
import { CreateTaskDTO, manyTasks } from "../types/tasks.type";

const taskService = {
  getAll: async () => {
    const response = await api.get<manyTasks>("/api/tasks");
    return response.data;
  },

  create: async (taskData: CreateTaskDTO): Promise<Task> => {
    const response = await api.post("/api/tasks", taskData);
    console.log("Tarea creada:", response.data);
    return response.data;
  },

  delete: async (taskId: string) => {
    await api.delete(`/api/tasks/${taskId}`);
  },
};

export default taskService;
