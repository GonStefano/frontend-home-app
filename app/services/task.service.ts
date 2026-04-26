import api from "@/config/axios";

const taskService = {
    getAll : async () => {
        const response = await api.get<>("/api/tasks");
        return response.data;
    }
}

export default taskService;