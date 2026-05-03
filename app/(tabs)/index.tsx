import { TaskCard } from "@/components/TaskCard";
import { useAuth } from "@/context/auth.context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Coffee, Leaf, Shirt, Zap } from "lucide-react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUserCity } from "../hooks/useUserCity";
import { lightService } from "../services/light.services";
import taskService from "../services/task.service";
import { weatherService } from "../services/weather.service";
export default function TabTwoScreen() {
  const { city, isLoading: isLocationLoading } = useUserCity();
  const { user } = useAuth();
  const router = useRouter();

  const { data: weather, isLoading: isWeatherLoading } = useQuery({
    queryKey: ["weatherToday", city],
    queryFn: () => weatherService.getToday(city!),
    enabled: !!city,
    refetchInterval: 1800000,
    staleTime: 900000,
  });

  const { data: lightPrice, isLoading: isLightLoading } = useQuery({
    queryKey: ["lightPrice", new Date().getHours()],
    queryFn: () => lightService.getPriceByHour(new Date().getHours()),
    refetchInterval: 3600000,
    staleTime: 1800000,
  });

  const { data: tasks, isLoading: isTasksLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => taskService.getAll(),
    refetchInterval: 300000,
    staleTime: 150000,
  });

  const tasksToday = tasks?.filter((task) => {
    const taskDate = new Date(task.date);
    const today = new Date();
    return (
      taskDate.getDate() === today.getDate() &&
      taskDate.getMonth() === today.getMonth() &&
      taskDate.getFullYear() === today.getFullYear()
    );
  });

  const { data: tasksCountToday, isLoading: isTasksCountLoading } = useQuery({
    queryKey: ["tasksCountToday"],
    queryFn: () => taskService.getToday(),
    refetchInterval: 300000,
    staleTime: 150000,
  });

  const getWeatherIcon = (desc: string = "") => {
    const d = desc.toLowerCase();
    if (d.includes("soleado") || d.includes("despejado")) return "☀️";
    if (d.includes("nube") || d.includes("nublado")) return "☁️";
    if (d.includes("lluvia") || d.includes("llovizna")) return "🌧️";
    if (d.includes("tormenta")) return "⛈️";
    return "🌡️";
  };

  const getRecommendation = () => {
    if (isWeatherLoading || isLightLoading || !weather || !lightPrice) {
      return {
        title: "Analizando entorno...",
        subtitle: "Calculando la mejor estrategia para tu hogar hoy.",
        icon: <Zap size={24} color="white" />,
        bgColor: "bg-slate-800",
        iconBg: "bg-slate-700",
      };
    }

    const isSunny =
      weather.descripcion.toLowerCase().includes("soleado") ||
      weather.descripcion.toLowerCase().includes("despejado");
    const isCheap = lightPrice.esBarata;

    if (isCheap && isSunny) {
      return {
        title: "¡El combo perfecto!",
        subtitle:
          "Luz barata y buen clima. Ideal para poner lavadoras y tender fuera rápido.",
        icon: <Shirt size={24} color="white" />,
        bgColor: "bg-emerald-500",
        iconBg: "bg-emerald-600",
      };
    } else if (isCheap && !isSunny) {
      return {
        title: "Energía económica",
        subtitle:
          "Aprovecha para planchar o usar el horno. Evita tender fuera, el clima no acompaña.",
        icon: <Zap size={24} color="white" />,
        bgColor: "bg-blue-500",
        iconBg: "bg-blue-600",
      };
    } else if (!isCheap && isSunny) {
      return {
        title: "Luz en hora pico",
        subtitle:
          "Evita grandes electrodomésticos. ¡Abre ventanas y aprovecha la luz natural!",
        icon: <Leaf size={24} color="white" />,
        bgColor: "bg-orange-500",
        iconBg: "bg-orange-600",
      };
    } else {
      return {
        title: "Modo ahorro activo",
        subtitle:
          "La luz está cara. Mejor relájate, lee un poco o haz tareas que no gasten electricidad.",
        icon: <Coffee size={24} color="white" />,
        bgColor: "bg-indigo-500",
        iconBg: "bg-indigo-600",
      };
    }
  };

  const recommendation = getRecommendation();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView>
        <View className="px-5 py-8 bg-blue-500 rounded-[40px] mb-6">
          <Text className="text-white/80 text-lg">
            Hola, {user?.name || "Usuario"} 👋
          </Text>
          <Text className="text-white text-3xl font-black">
            Tu hogar está bajo control
          </Text>
          <View className="flex-row items-center mt-4 bg-white/20 self-start px-4 py-2 rounded-full border border-white/20 shadow-sm">
            <Text className="text-white font-medium text-sm">
              {getWeatherIcon(weather?.descripcion)} {weather?.descripcion} •{" "}
              {weather?.temperatura}°C
            </Text>

            <View className="ml-2 pl-2 border-l border-white/30">
              <Text className="text-white/80 text-xs font-bold uppercase">
                {weather?.ciudad}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row px-5 gap-4 mb-6">
          <View className="flex-1 bg-yellow-50 p-4 rounded-3xl border border-yellow-100">
            {isLightLoading ? (
              <Text className="text-yellow-600 font-bold">Cargando...</Text>
            ) : (
              <View>
                <Text className="text-yellow-600 font-bold">Luz ahora</Text>
                <Text className="text-2xl font-black text-yellow-700">
                  {lightPrice!.hora ? "Barata" : "Cara"}
                </Text>
                <Text className="text-xs text-yellow-600">
                  {lightPrice!.precio} €/kWh
                </Text>
              </View>
            )}
          </View>

          <View className="flex-1 bg-purple-50 p-4 rounded-3xl border border-purple-100">
            <Text className="text-purple-600 font-bold">Pendientes</Text>
            <Text className="text-2xl font-black text-purple-700">
              {tasksCountToday?.count || 0}
            </Text>
            <Text className="text-xs text-purple-600">
              {tasksCountToday?.count === 0
                ? "¡Nada por hacer hoy!"
                : tasksCountToday?.count === 1
                  ? "¡Vamos con esa tarea!"
                  : `¡Que no se te acumulen!`}
            </Text>
          </View>
        </View>

        <View
          className={`mx-5 p-5 rounded-3xl flex-row items-center justify-between shadow-lg mb-6 ${recommendation.bgColor}`}
        >
          <View className="flex-1 pr-4">
            <Text className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1">
              Sugerencia Inteligente
            </Text>
            <Text className="text-white text-lg font-black mb-1">
              {recommendation.title}
            </Text>
            <Text className="text-white/90 text-xs leading-relaxed">
              {recommendation.subtitle}
            </Text>
          </View>

          <View className={`p-4 rounded-2xl ${recommendation.iconBg}`}>
            {recommendation.icon}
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

          {isTasksLoading ? (
            <Text className="text-slate-600 italic">Cargando tareas...</Text>
          ) : tasksToday && tasksToday.length > 0 ? (
            tasksToday
              .slice(0, 3)
              .map((task) => (
                <TaskCard
                  key={task.id}
                  title={task.title}
                  description={task.description}
                  date={task.date}
                  userName="Pedro"
                />
              ))
          ) : (
            <View className="py-4 items-center">
              <Text className="text-slate-400">No tienes tareas para hoy</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
