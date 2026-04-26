import api from "@/config/axios";

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  when: string; // "Mañana", "14:00", etc.
  energyPrice?: number;
}

const TaskService = {
  /**
   * Obtiene todas las tareas del backend
   */
  getAll: async (): Promise<Task[]> => {
    const { data } = await api.get<Task[]>("/tasks");
    return data;
  },

  /**
   * Crea una nueva tarea
   */
  create: async (task: Omit<Task, "id">): Promise<Task> => {
    const { data } = await api.post<Task>("/tasks", task);
    return data;
  },

  /**
   * Marca una tarea como completada o pendiente
   */
  toggleStatus: async (id: string, completed: boolean): Promise<Task> => {
    const { data } = await api.patch<Task>(`/tasks/${id}`, { completed });
    return data;
  },

  /**
   * Elimina una tarea
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};

export default TaskService;
