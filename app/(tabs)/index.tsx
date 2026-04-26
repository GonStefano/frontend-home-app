import { useAuth } from "@/context/auth.context";
import { useRouter } from "expo-router";
import { CheckCircle2, Zap } from "lucide-react-native";
import { use, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function TabTwoScreen() {
  const [pressed, setPressed] = useState(false);
  const [tasks, setTasks] = useState([
    { id: 1, title: "Comprar leche", completed: false, when: "15:00 - 17:00" },
    { id: 2, title: "Llamar a mamá", completed: true, when: "10:00 - 11:00" },
    {
      id: 3,
      title: "Hacer ejercicio",
      completed: false,
      when: "18:00 - 19:00",
    },
    {
      id: 4,
      title: "Hacer ejercicio",
      completed: false,
      when: "18:00 - 19:00",
    }
  ]);
  const [days, setDays] = useState([
    { id: 1, name: "Lunes" },
    { id: 2, name: "Martes" },
    { id: 3, name: "Miércoles" },
  ]);
  const [weather, setWeather] = useState("soleado");
  const {user} = useAuth();
  const router = useRouter();
  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView>
        <View className="px-5 py-8 bg-blue-500 rounded-[40px] mb-6">
          <Text className="text-white/80 text-lg">Hola, {user?.name || "Usuario"} 👋</Text>
          <Text className="text-white text-3xl font-black">
            Tu hogar está bajo control
          </Text>
          <View className="flex-row items-center mt-4 bg-white/20 self-start px-4 py-2 rounded-full">
            <Text className="text-white font-medium">
              ☀️ Día soleado • 22°C
            </Text>
          </View>
        </View>

        <View className="flex-row px-5 gap-4 mb-6">
          <View className="flex-1 bg-yellow-50 p-4 rounded-3xl border border-yellow-100">
            <Text className="text-yellow-600 font-bold">Luz ahora</Text>
            <Text className="text-2xl font-black text-yellow-700">Barata</Text>
            <Text className="text-xs text-yellow-600">0.12 €/kWh</Text>
          </View>

          <View className="flex-1 bg-purple-50 p-4 rounded-3xl border border-purple-100">
            <Text className="text-purple-600 font-bold">Pendientes</Text>
            <Text className="text-2xl font-black text-purple-700">
              {tasks.length}
            </Text>
            <Text className="text-xs text-purple-600">3 para esta tarde</Text>
          </View>
        </View>

        <View className="mx-5 p-5 bg-slate-900 rounded-3xl flex-row items-center justify-between shadow-lg mb-6">
          <View className="flex-1">
            <Text className="text-slate-400 text-xs font-bold uppercase">
              Recomendación
            </Text>
            <Text className="text-white text-lg font-bold">
              Pon la lavadora ahora
            </Text>
            <Text className="text-slate-400 text-xs">
              Ahorrarás un 15% comparado con las 18:00
            </Text>
          </View>
          <View className="bg-green-500 p-3 rounded-2xl">
            <Zap size={24} color="white" />
          </View>
        </View>
        <View className="px-5 mb-10">
          <View className="flex-row justify-between items-end mb-4">
            <Text className="text-xl font-bold text-slate-800">
              Próximas Tareas
            </Text>
            <TouchableOpacity onPress={() => router.push("/Agenda")}>
              <Text className="text-blue-500 font-bold">Ver todas</Text>
            </TouchableOpacity>
          </View>

          {tasks.slice(0, 3).map((task) => (
            <View
              key={task.id}
              className="bg-white p-4 rounded-2xl mb-3 flex-row items-center shadow-sm border border-slate-100"
            >
              <View
                className={`w-2 h-10 rounded-full ${task.completed ? "bg-green-400" : "bg-blue-400"} mr-4`}
              />
              <View className="flex-1">
                <Text className="font-bold text-slate-800">{task.title}</Text>
                <Text className="text-slate-500 text-xs">{task.when}</Text>
              </View>
              <CheckCircle2
                size={20}
                color={task.completed ? "#10b981" : "#cbd5e1"}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
