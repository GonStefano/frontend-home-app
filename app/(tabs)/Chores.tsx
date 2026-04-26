import { useMutation, useQueryClient } from "@tanstack/react-query";
import Checkbox from "expo-checkbox";
import { CalendarPlus, Repeat, Thermometer, Zap } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import taskService from "../services/task.service";
import { CreateTaskDTO } from "../types/tasks.type";

const houseTasks = [
  { id: "1", name: "Lavadora", icon: "🧺", description: "Gasta mucha luz" },
  {
    id: "2",
    name: "Planchar",
    icon: "💨",
    description: "Evitar horas de calor",
  },
  { id: "3", name: "Fregar", icon: "🧼", description: "Mejor por la noche" },
  {
    id: "4",
    name: "Regar plantas",
    icon: "🌱",
    description: "Evitar horas de calor",
  },
];

export default function TabTwoScreen() {
  const queryClient = useQueryClient();
  const [selectedTask, setSelectedTask] = useState(houseTasks[0]);
  const [selectedHour, setSelectedHour] = useState(new Date().getHours());
  const [isChecked, setChecked] = useState(false);

  // Simulamos un score (esto vendría de tu lógica de clima/luz)
  const currentScore = 5;

  // --- MUTATION: Conexión real con el backend ---
  const createTaskMutation = useMutation({
    mutationFn: (nuevaTarea: CreateTaskDTO) => taskService.create(nuevaTarea),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      Alert.alert(
        "¡Programado!",
        `${selectedTask.name} se ha añadido a tu agenda.`,
      );
    },
    onError: (e) => {
      Alert.alert("Error", "No se pudo conectar con el servidor." +e.message);
    },
  });

  const handleScheduleTask = () => {
    // Construimos la fecha de hoy pero con la hora seleccionada
    const fechaProgramada = new Date();
    fechaProgramada.setHours(selectedHour, 0, 0, 0);
    console.log("Tarea a programar:", {
      title: `${selectedTask.icon} ${selectedTask.name}`,
      description: selectedTask.description,
      date: fechaProgramada,
      recurrent: isChecked,
      score: currentScore, 
    });
    createTaskMutation.mutate({
      title: `${selectedTask.icon} ${selectedTask.name}`,
      description: selectedTask.description,
      date: fechaProgramada,
      recurrent: isChecked,
      score: currentScore, 
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
        {/* Cabecera */}
        <View className="bg-white p-6 rounded-3xl shadow-sm mb-6 border border-slate-100">
          <Text className="text-3xl font-bold text-center text-slate-800">
            Tareas del Hogar
          </Text>
          <Text className="text-center text-slate-500 mt-2">
            Optimiza según temperatura y luz 💡
          </Text>
        </View>

        {/* 1. Selección de Tarea */}
        <Text className="text-lg font-bold mb-3 ml-1 text-slate-700">
          1. Selecciona Tarea
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row mb-6"
        >
          {houseTasks.map((task) => (
            <TouchableOpacity
              key={task.id}
              onPress={() => setSelectedTask(task)}
              className={`mr-3 p-4 rounded-2xl border-2 w-40 ${
                selectedTask.id === task.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-white bg-white"
              }`}
            >
              <Text className="text-3xl mb-2">{task.icon}</Text>
              <Text className="font-bold text-slate-800">{task.name}</Text>
              <Text className="text-xs text-slate-500" numberOfLines={1}>
                {task.description}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 2. Programar Hora y Score */}
        <View className="bg-white p-5 rounded-3xl shadow-sm mb-6 border border-slate-100">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold text-slate-700">
              2. Programar hora
            </Text>
            <View className="bg-blue-100 px-3 py-1 rounded-full">
              <Text className="text-blue-600 font-bold">{selectedHour}:00</Text>
            </View>
          </View>

          {/* Selector de horas */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-4"
          >
            {Array.from({ length: 24 }, (_, i) => i).map((h) => (
              <TouchableOpacity
                key={h}
                onPress={() => setSelectedHour(h)}
                className={`w-12 h-12 items-center justify-center rounded-xl mr-2 ${
                  selectedHour === h ? "bg-blue-500" : "bg-slate-100"
                }`}
              >
                <Text
                  className={
                    selectedHour === h
                      ? "text-white font-bold"
                      : "text-slate-600"
                  }
                >
                  {h}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Visualización del Score de Optimización */}
          <View className="bg-green-50 p-4 rounded-2xl border border-green-100 flex-row justify-between items-center">
            <View>
              <View className="flex-row items-center mb-1">
                <Thermometer size={16} color="#10b981" />
                <Text className="text-green-800 ml-1 text-xs">
                  Ideal para secado rápido
                </Text>
              </View>
              <View className="flex-row items-center">
                <Zap size={16} color="#10b981" />
                <Text className="text-green-800 ml-1 text-xs">
                  Franja de luz económica
                </Text>
              </View>
            </View>
            <View className="items-center">
              <Text className="text-3xl font-black text-green-600">
                {currentScore}
              </Text>
              <Text className="text-[8px] text-green-600 uppercase font-bold">
                Score
              </Text>
            </View>
          </View>

          {/* Checkbox Recurrencia */}
          <View className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex-row justify-between items-center mt-3">
            <View className="flex-row items-center">
              <Repeat size={18} color="#64748b" className="mr-2" />
              <Text className="text-slate-700">¿Tarea recurrente?</Text>
            </View>
            <Checkbox
              value={isChecked}
              onValueChange={setChecked}
              color={isChecked ? "#2563eb" : undefined}
            />
          </View>

          {/* Botón de Acción */}
          <TouchableOpacity
            onPress={handleScheduleTask}
            disabled={createTaskMutation.isPending}
            className={`mt-5 p-4 rounded-2xl flex-row justify-center items-center ${
              createTaskMutation.isPending ? "bg-blue-300" : "bg-blue-600"
            }`}
          >
            {createTaskMutation.isPending ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <CalendarPlus size={20} color="white" />
                <Text className="text-white font-bold ml-2 text-lg">
                  Confirmar y Guardar
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
