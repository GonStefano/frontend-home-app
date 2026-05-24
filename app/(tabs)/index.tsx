import { TaskCard } from "@/components/TaskCard";
import { COLORS } from "@/constants/Colors";
import { useAuth } from "@/context/auth.context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import {
  Cloud,
  CloudLightning,
  CloudRain,
  Coffee,
  Leaf,
  ListTodo,
  Shirt,
  Sun,
  Thermometer,
  Zap,
} from "lucide-react-native";
import { useMemo } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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

  const tasksToday = useMemo(() => {
    if (!tasks) return [];
    const today = new Date();
    return tasks.filter((task) => {
      const taskDate = new Date(task.date);
      return (
        taskDate.getDate() === today.getDate() &&
        taskDate.getMonth() === today.getMonth() &&
        taskDate.getFullYear() === today.getFullYear()
      );
    });
  }, [tasks]);

  const { data: tasksCountToday, isLoading: isTasksCountLoading } = useQuery({
    queryKey: ["tasksCountToday"],
    queryFn: () => taskService.getToday(),
    refetchInterval: 300000,
    staleTime: 150000,
  });

  const getWeatherIcon = (desc: string = "", size = 20, color = "white") => {
    const d = desc.toLowerCase();
    if (d.includes("soleado") || d.includes("despejado"))
      return <Sun size={size} color={color} />;
    if (d.includes("nube") || d.includes("nublado"))
      return <Cloud size={size} color={color} />;
    if (d.includes("lluvia") || d.includes("llovizna"))
      return <CloudRain size={size} color={color} />;
    if (d.includes("tormenta"))
      return <CloudLightning size={size} color={color} />;
    return <Thermometer size={size} color={color} />;
  };

  const getRecommendation = () => {
    if (isWeatherLoading || isLightLoading || !weather || !lightPrice) {
      return {
        title: "Analizando entorno...",
        subtitle: "Calculando la mejor estrategia para tu hogar hoy.",
        icon: <ActivityIndicator color={COLORS.primaryBlue} />,
        bgColor: "#f8fafc",
        textColor: "#334155",
        subtitleColor: "#64748b",
        iconBg: "#e2e8f0",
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
        bgColor: COLORS.teal,
        textColor: "white",
        subtitleColor: "rgba(255,255,255,0.9)",
        iconBg: "rgba(255,255,255,0.2)",
      };
    } else if (isCheap && !isSunny) {
      return {
        title: "Energía económica",
        subtitle:
          "Aprovecha para planchar o usar el horno. Evita tender fuera, el clima no acompaña.",
        icon: <Zap size={24} color="white" />,
        bgColor: COLORS.lightBlue,
        textColor: "white",
        subtitleColor: "rgba(255,255,255,0.9)",
        iconBg: "rgba(255,255,255,0.2)",
      };
    } else if (!isCheap && isSunny) {
      return {
        title: "Luz en hora pico",
        subtitle:
          "Evita grandes electrodomésticos. ¡Abre ventanas y aprovecha la luz natural!",
        icon: <Leaf size={24} color="white" />,
        bgColor: COLORS.warning,
        textColor: "white",
        subtitleColor: "rgba(255,255,255,0.9)",
        iconBg: "rgba(255,255,255,0.2)",
      };
    } else {
      return {
        title: "Modo ahorro activo",
        subtitle:
          "La luz está cara. Mejor relájate, lee un poco o haz tareas que no gasten electricidad.",
        icon: <Coffee size={24} color="white" />,
        bgColor: COLORS.primaryBlue,
        textColor: "white",
        subtitleColor: "rgba(255,255,255,0.9)",
        iconBg: "rgba(255,255,255,0.2)",
      };
    }
  };

  const recommendation = getRecommendation();

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View
          style={{ backgroundColor: COLORS.primaryBlue }}
          className="mx-5 mt-4 p-6 rounded-[32px] shadow-sm mb-6"
        >
          <Text className="text-white/80 text-lg font-medium mb-1">
            Hola, {user?.name || "Usuario"} 👋
          </Text>
          <Text className="text-white text-3xl font-black tracking-tight leading-tight">
            Tu hogar bajo control
          </Text>

          <View className="flex-col mt-6 bg-white/10 self-start pr-4 pl-3 py-2.5 rounded-2xl border border-white/20 w-full">
            <View className="flex-row">
              {getWeatherIcon(weather?.descripcion, 20, "white")}
              <Text className="text-white font-semibold text-sm ml-2 capitalize">
                {weather?.descripcion} • {weather?.temperatura}°C
              </Text>
            </View>
            <View className="ml-1 border-white/30">
              <Text className="text-white/90 text-xs font-black uppercase tracking-wider">
                {weather?.ciudad || "Ubicación"}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row px-5 gap-4 mb-6">
          <View
            style={{
              backgroundColor: `${COLORS.teal}15`,
              borderColor: `${COLORS.teal}30`,
            }}
            className="flex-1 p-5 rounded-[24px] border"
          >
            <View className="flex-row items-center mb-2">
              <Zap size={16} color={COLORS.teal} />
              <Text
                style={{ color: COLORS.teal }}
                className="font-bold ml-1 uppercase text-xs tracking-wider"
              >
                Luz ahora
              </Text>
            </View>

            {isLightLoading ? (
              <ActivityIndicator
                size="small"
                color={COLORS.teal}
                style={{ alignSelf: "flex-start", marginTop: 8 }}
              />
            ) : (
              <View>
                <Text
                  style={{ color: COLORS.teal }}
                  className="text-2xl font-black"
                >
                  {lightPrice?.esBarata ? "Barata" : "Cara"}
                </Text>
                <Text
                  style={{ color: COLORS.teal }}
                  className="text-sm font-medium opacity-80 mt-1"
                >
                  {lightPrice?.precio} €/kWh
                </Text>
              </View>
            )}
          </View>

          <View
            style={{
              backgroundColor: `${COLORS.lightBlue}15`,
              borderColor: `${COLORS.lightBlue}30`,
            }}
            className="flex-1 p-5 rounded-[24px] border"
          >
            <View className="flex-row items-center mb-2">
              <ListTodo size={16} color={COLORS.lightBlue} />
              <Text
                style={{ color: COLORS.lightBlue }}
                className="font-bold ml-1 uppercase text-xs tracking-wider"
              >
                Pendientes
              </Text>
            </View>

            {isTasksCountLoading ? (
              <ActivityIndicator
                size="small"
                color={COLORS.lightBlue}
                style={{ alignSelf: "flex-start", marginTop: 8 }}
              />
            ) : (
              <View>
                <Text
                  style={{ color: COLORS.lightBlue }}
                  className="text-2xl font-black"
                >
                  {tasksCountToday?.count || 0}
                </Text>
                <Text
                  style={{ color: COLORS.lightBlue }}
                  className="text-sm font-medium opacity-80 mt-1 leading-tight"
                >
                  {tasksCountToday?.count === 0
                    ? "¡Todo listo!"
                    : tasksCountToday?.count === 1
                      ? "A por ella"
                      : `No las acumules`}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View
          style={{ backgroundColor: recommendation.bgColor }}
          className="mx-5 p-6 rounded-[32px] flex-row items-center justify-between shadow-sm mb-8"
        >
          <View className="flex-1 pr-4">
            <Text
              style={{ color: recommendation.subtitleColor }}
              className="text-xs font-black uppercase tracking-widest mb-2"
            >
              Sugerencia Smart
            </Text>
            <Text
              style={{ color: recommendation.textColor }}
              className="text-xl font-black mb-2 leading-tight"
            >
              {recommendation.title}
            </Text>
            <Text
              style={{ color: recommendation.subtitleColor }}
              className="text-sm leading-relaxed font-medium"
            >
              {recommendation.subtitle}
            </Text>
          </View>

          <View
            style={{ backgroundColor: recommendation.iconBg }}
            className="p-4 rounded-2xl"
          >
            {recommendation.icon}
          </View>
        </View>

        <View className="px-5">
          <View className="flex-row justify-between items-end mb-5">
            <Text className="text-xl font-black text-slate-800">
              Próximas Tareas
            </Text>
            <TouchableOpacity onPress={() => router.push("/Agenda")}>
              <Text
                style={{ color: COLORS.primaryBlue }}
                className="font-bold text-sm"
              >
                Ver todas
              </Text>
            </TouchableOpacity>
          </View>

          {isTasksLoading ? (
            <ActivityIndicator
              size="large"
              color={COLORS.primaryBlue}
              style={{ marginTop: 20 }}
            />
          ) : tasksToday && tasksToday.length > 0 ? (
            <View className="space-y-3">
              {tasksToday.slice(0, 3).map((task) => (
                <TaskCard
                  key={task.id}
                  title={task.title}
                  description={task.description}
                  date={task.date}
                  userName={task.user?.name ?? user?.name ?? "Usuario"}
                  color={COLORS.primaryBlue}
                />
              ))}
            </View>
          ) : (
            <View className="py-10 items-center justify-center bg-white rounded-3xl border border-slate-100 shadow-sm">
              <View
                style={{ backgroundColor: `${COLORS.teal}15` }}
                className="p-4 rounded-full mb-3"
              >
                <ListTodo size={32} color={COLORS.teal} />
              </View>
              <Text className="text-slate-800 font-bold text-lg">
                Día libre
              </Text>
              <Text className="text-slate-400 font-medium mt-1">
                No tienes tareas para hoy
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
