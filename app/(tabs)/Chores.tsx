import Checkbox from "expo-checkbox";
import {
  CalendarPlus,
  Repeat,
  Thermometer,
  Trash2,
  Zap,
} from "lucide-react-native";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
  const [selectedTask, setSelectedTask] = useState(houseTasks[0]);
  const [selectedHour, setSelectedHour] = useState(new Date().getHours());
  const [scheduledTasks, setScheduledTasks] = useState<any>([]);
  const [isChecked, setChecked] = useState(false);
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  const handleScheduleTask = () => {
    const newTask = {
      id: Date.now().toString(),
      task: selectedTask,
      scheduledHour: selectedHour,
      completed: false,
    };
    setScheduledTasks([...scheduledTasks, newTask]);
    alert(`Programado: ${selectedTask.name} a las ${selectedHour}:00`);
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="p-4">
        <View className="bg-white p-6 rounded-3xl shadow-sm mb-6 border border-slate-100">
          <Text className="text-3xl font-bold text-center text-slate-800">
            Tareas del Hogar
          </Text>
          <Text className="text-center text-slate-500 mt-2">
            Optimiza según temperatura y luz 💡
          </Text>
        </View>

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

        <View className="bg-white p-5 rounded-3xl shadow-sm mb-6 border border-slate-100">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold text-slate-700">
              2. Programar hora
            </Text>
            <View className="bg-blue-100 px-3 py-1 rounded-full">
              <Text className="text-blue-600 font-bold">{selectedHour}:00</Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-4"
          >
            {Array.from({ length: 24 }, (_, i) => i).map((h) => (
              <TouchableOpacity
                key={h}
                onPress={() => setSelectedHour(h)}
                className={`w-12 h-12 items-center justify-center rounded-xl mr-2 ${selectedHour === h ? "bg-blue-500" : "bg-slate-100"}`}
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

          <View className="bg-green-50 p-4 rounded-2xl border border-green-100 flex-row justify-between items-center">
            <View>
              <View className="flex-row items-center mb-1">
                <Thermometer size={16} color="#10b981" />
                <Text className="text-green-800 ml-1">Bueno para secar</Text>
              </View>
              <View className="flex-row items-center">
                <Zap size={16} color="#10b981" />
                <Text className="text-green-800 ml-1">Luz barata</Text>
              </View>
            </View>
            <Text className="text-3xl font-black text-green-600">85</Text>
          </View>
          <View className="bg-red-50 p-2 rounded-2xl border border-green-100 flex-row justify-between items-center mt-3">
            <View className="flex-row justify-between items-center gap-2 p-4 w-full">
              <View className="flex-row">
                <Repeat size={16} color="#ef4444" className="mr-3"/>
                <Text>Tarea recurrente</Text>
              </View>
              <Checkbox
                value={isChecked}
                onValueChange={setChecked}
                color={isChecked ? "#4630EB" : undefined}
              />
            </View>
          </View>

          <View className="flex-row gap-3 mt-3">
            <View className="flex-1 bg-yellow-50 p-4 rounded-3xl border border-yellow-100 items-center justify-center">
              <Zap size={20} color="#eab308" />
              <Text className="text-yellow-600 text-xs font-bold uppercase mt-1">
                Luz
              </Text>
              <Text className="text-xl font-black text-yellow-700">0.14€</Text>
              <Text className="text-[10px] text-yellow-600/70">kWh</Text>
            </View>

            <View className="flex-1 bg-blue-50 p-4 rounded-3xl border border-blue-100 items-center justify-center">
              <Thermometer size={20} color="#3b82f6" />
              <Text className="text-blue-600 text-xs font-bold uppercase mt-1">
                Clima
              </Text>
              <Text className="text-xl font-black text-blue-700">22°C</Text>
              <Text className="text-[10px] text-blue-600/70">Despejado</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleScheduleTask}
            className="bg-blue-600 mt-5 p-4 rounded-2xl flex-row justify-center items-center"
          >
            <CalendarPlus size={20} color="white" />
            <Text className="text-white font-bold ml-2 text-lg">
              Programar Tarea
            </Text>
          </TouchableOpacity>
        </View>

        <Text className="text-lg font-bold mb-3 ml-1 text-slate-700">
          Tareas Programadas
        </Text>
        {scheduledTasks.length === 0 ? (
          <Text className="text-center text-slate-400 py-10">
            No hay tareas hoy
          </Text>
        ) : (
          scheduledTasks.map((item) => (
            <View
              key={item.id}
              className="bg-white p-4 rounded-2xl mb-3 flex-row items-center shadow-sm border border-slate-50"
            >
              <Text className="text-2xl mr-3">{item.task.icon}</Text>
              <View className="flex-1">
                <Text className="font-bold text-slate-800">
                  {item.task.name}
                </Text>
                <Text className="text-slate-500 text-sm">
                  {item.scheduledHour}:00h
                </Text>
              </View>
              <TouchableOpacity className="p-2">
                <Trash2 size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          ))
        )}

        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
