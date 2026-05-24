import { COLORS } from "@/constants/Colors";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Checkbox from "expo-checkbox";
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  CloudRain,
  Info,
  Repeat,
  Thermometer,
  Zap,
} from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { useUserCity } from "../hooks/useUserCity";
import { lightService } from "../services/light.services";
import taskService from "../services/task.service";
import { weatherService } from "../services/weather.service";
import { CreateTaskDTO } from "../types/tasks.type";

const houseTasks = [
  {
    id: "1",
    name: "Lavadora",
    icon: "🧺",
    description:
      "Ponla en horas valle para ahorrar y vigila el cielo si vas a tender fuera.",
    energySensitive: true,
    rainSensitive: true,
    heatSensitive: false,
  },
  {
    id: "2",
    name: "Planchar",
    icon: "💨",
    description:
      "Alto consumo eléctrico. Evita acumular ropa en días de calor extremo.",
    energySensitive: true,
    rainSensitive: false,
    heatSensitive: true,
  },
  {
    id: "3",
    name: "Regar plantas",
    icon: "🌱",
    description:
      "Dales de beber, a menos que la madre naturaleza se encargue hoy.",
    energySensitive: false,
    rainSensitive: true,
    heatSensitive: false,
  },
  {
    id: "4",
    name: "Mascota",
    icon: "🐱",
    description:
      "Tu mejor amigo te necesita siempre, sin importar el tiempo ni la factura.",
    energySensitive: false,
    rainSensitive: false,
    heatSensitive: false,
  },
  {
    id: "5",
    name: "Lavavajillas",
    icon: "🍽️",
    description: "Llénalo al máximo y prográmalo cuando la luz sea más barata.",
    energySensitive: true,
    rainSensitive: false,
    heatSensitive: false,
  },
  {
    id: "6",
    name: "Cristales",
    icon: "🪟",
    description:
      "No te esfuerces en dejarlos relucientes si hay previsión de tormenta.",
    energySensitive: false,
    rainSensitive: true,
    heatSensitive: false,
  },
  {
    id: "7",
    name: "Pasear",
    icon: "🐕",
    description:
      "Un buen paseo viene bien, pero cuidado con el suelo ardiente o los chaparrones.",
    energySensitive: false,
    rainSensitive: true,
    heatSensitive: true,
  },
  {
    id: "8",
    name: "Barrer",
    icon: "🧹",
    description:
      "Rápido, analógico y eficaz. Ideal para mantener la casa al día en cualquier momento.",
    energySensitive: false,
    rainSensitive: false,
    heatSensitive: false,
  },
  {
    id: "9",
    name: "Fregar el suelo",
    icon: "🪣",
    description:
      "Suelo brillante. Si el día está muy húmedo o lluvioso, tardará una eternidad en secar.",
    energySensitive: false,
    rainSensitive: true,
    heatSensitive: false,
  },
  {
    id: "10",
    name: "Lavar platos",
    icon: "🧽",
    description:
      "Para lo que no entra en el lavavajillas. Un clásico que no depende del clima.",
    energySensitive: false,
    rainSensitive: false,
    heatSensitive: false,
  },
  {
    id: "11",
    name: "Hacer la comida",
    icon: "🍳",
    description:
      "¡A los fogones! Cocinar con horno o vitro consume bastante y da mucho calor en verano.",
    energySensitive: true,
    rainSensitive: false,
    heatSensitive: true,
  },
  {
    id: "12",
    name: "Detox tecnológico",
    icon: "📵",
    description:
      "Apaga las pantallas un rato para conectar con la familia y ahorrar energía real.",
    energySensitive: false,
    rainSensitive: false,
    heatSensitive: false,
  },
  {
    id: "13",
    name: "Ordenar",
    icon: "🧸",
    description:
      "Cada cosa a su sitio. Una casa organizada es sinónimo de una mente tranquila.",
    energySensitive: false,
    rainSensitive: false,
    heatSensitive: false,
  },
  {
    id: "14",
    name: "Sacar la basura",
    icon: "🗑️",
    description:
      "No lo dejes para mañana, especialmente si el calor aprieta y hay orgánico.",
    energySensitive: false,
    rainSensitive: false,
    heatSensitive: true,
  },
];

export default function TabTwoScreen() {
  const queryClient = useQueryClient();
  const { city } = useUserCity(); 
  const [selectedTask, setSelectedTask] = useState(houseTasks[0]);
  const [selectedHour, setSelectedHour] = useState(new Date().getHours());
  const [isChecked, setChecked] = useState(false);

  const { data: currentPrice, isLoading: priceLoading } = useQuery({
    queryKey: ["lightPrice", selectedHour],
    queryFn: () => lightService.getPriceByHour(selectedHour),
  });

  const { data: weather, isLoading: weatherLoading } = useQuery({
    queryKey: ["weatherHour", city, selectedHour],
    queryFn: () => weatherService.getByHour(city!, selectedHour),
    enabled: !!city,
  });

  const {
    score,
    statusColor,
    message,
    icon: StatusIcon,
  } = useMemo(() => {
    if (!currentPrice || !weather)
      return {
        score: 50,
        statusColor: "#64748b",
        message: "Cargando...",
        icon: Info,
      };

    let s = 100;
    let reasons = [];

    if (selectedTask.energySensitive && !currentPrice.esBarata) {
      s -= 30;
      reasons.push("Luz cara");
    }
    if (selectedTask.rainSensitive && weather.probabilidadLluvia > 40) {
      s -= 50;
      reasons.push("Riesgo lluvia");
    }
    if (selectedTask.heatSensitive && weather.temperatura > 30) {
      s -= 20;
      reasons.push("Mucho calor");
    }

    if (selectedTask.id === "4") s = 100;
    const finalScore = Math.max(0, s);

    if (finalScore >= 80)
      return {
        score: finalScore,
        statusColor: COLORS.teal,
        message: "¡Momento ideal!",
        icon: CheckCircle2,
      };
    if (finalScore >= 50)
      return {
        score: finalScore,
        statusColor: COLORS.warning,
        message: reasons.join(", "),
        icon: AlertTriangle,
      };
    return {
      score: finalScore,
      statusColor: COLORS.primaryBlue,
      message: "Mejor espera",
      icon: AlertTriangle,
    };
  }, [selectedTask, currentPrice, weather]);

  const createTaskMutation = useMutation({
    mutationFn: (nuevaTarea: CreateTaskDTO) => taskService.create(nuevaTarea),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["tasksCountToday"] });
      Toast.show({
        type: "success",
        text1: "Programada!",
        text2: "Tarea programada correctamente",
      });
    },
  });

  const handleScheduleTask = () => {
    const date = new Date();
    date.setHours(selectedHour, 0, 0, 0);
    createTaskMutation.mutate({
      title: `${selectedTask.icon} ${selectedTask.name}`,
      description: selectedTask.description,
      date,
      recurrent: isChecked,
      score,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="p-5" showsVerticalScrollIndicator={false}>
        <View className="mb-8 mt-2">
          <Text className="text-4xl font-black text-slate-900 tracking-tighter">
            Smart Home
          </Text>
          <Text className="text-slate-500 font-medium text-lg">
            Optimiza tus tareas diarias
          </Text>
        </View>

        {/* 1. SELECCIÓN DE TAREA */}
        <View className="mb-8">
          <Text className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 ml-1">
            1. ¿Qué quieres hacer?
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-row"
          >
            {houseTasks.map((task) => {
              const isSelected = selectedTask.id === task.id;
              return (
                <TouchableOpacity
                  key={task.id}
                  onPress={() => setSelectedTask(task)}
                  activeOpacity={0.7}
                  style={{
                    shadowColor: isSelected ? COLORS.primaryBlue : "#000",
                    shadowOpacity: isSelected ? 0.15 : 0.05,
                    shadowRadius: 8,
                    elevation: isSelected ? 4 : 2,
                    borderColor: isSelected
                      ? COLORS.primaryBlue
                      : "transparent",
                  }}
                  className={`mr-4 p-5 rounded-[32px] w-36 border-2 bg-white`}
                >
                  <View
                    style={{
                      backgroundColor: isSelected
                        ? `${COLORS.lightBlue}20`
                        : "#f1f5f9",
                    }}
                    className="w-12 h-12 rounded-2xl items-center justify-center mb-3"
                  >
                    <Text className="text-2xl">{task.icon}</Text>
                  </View>
                  <Text
                    style={{
                      color: isSelected ? COLORS.primaryBlue : "#1e293b",
                    }}
                    className="font-bold text-base"
                  >
                    {task.name}
                  </Text>
                  <Text
                    className="text-[10px] text-slate-400 mt-1"
                    numberOfLines={2}
                  >
                    {task.description}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View className="bg-white p-6 rounded-[40px] shadow-2xl shadow-slate-200 border border-slate-100">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-lg font-black text-slate-800">
              2. Programar
            </Text>
            <View
              style={{ backgroundColor: COLORS.primaryBlue }}
              className="px-4 py-2 rounded-2xl"
            >
              <Text className="text-white font-bold">{selectedHour}:00h</Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-8"
          >
            {Array.from({ length: 24 }, (_, i) => i).map((h) => {
              const isSelected = selectedHour === h;
              return (
                <TouchableOpacity
                  key={h}
                  onPress={() => setSelectedHour(h)}
                  style={{
                    backgroundColor: isSelected
                      ? COLORS.primaryBlue
                      : "#f8fafc",
                    shadowColor: isSelected
                      ? COLORS.primaryBlue
                      : "transparent",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: isSelected ? 0.3 : 0,
                    shadowRadius: 5,
                    elevation: isSelected ? 5 : 0,
                  }}
                  className="w-14 h-14 items-center justify-center rounded-full mr-3"
                >
                  <Text
                    className={`font-black ${isSelected ? "text-white" : "text-slate-400"}`}
                  >
                    {h}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View
            style={{
              backgroundColor: `${statusColor}10`,
              borderColor: `${statusColor}30`,
            }}
            className="p-6 rounded-[32px] border-2 flex-row items-center justify-between mb-6"
          >
            <View className="flex-1">
              <View className="flex-row items-center mb-1">
                <StatusIcon size={18} color={statusColor} />
                <Text
                  style={{ color: statusColor }}
                  className="font-black uppercase text-[10px] tracking-widest ml-2"
                >
                  {message}
                </Text>
              </View>
              <Text className="text-slate-800 text-[11px] font-medium leading-4">
                Puntuación basada en coste energético y previsión de clima.
              </Text>
            </View>
            <View className="items-center ml-4">
              <Text
                style={{ color: statusColor }}
                className="text-4xl font-black italic"
              >
                {score}
              </Text>
              <Text
                style={{ color: statusColor }}
                className="text-[8px] font-black uppercase"
              >
                puntos
              </Text>
            </View>
          </View>

          <View className="flex-row space-x-3 mb-6">
            <View className="flex-1 bg-slate-50 p-4 rounded-3xl border border-slate-100 items-center">
              <Zap
                size={18}
                color={currentPrice?.esBarata ? COLORS.teal : COLORS.warning}
              />
              <Text className="text-[9px] font-black text-slate-400 uppercase mt-2">
                Energía
              </Text>
              {priceLoading ? (
                <ActivityIndicator size="small" color={COLORS.teal} style={{ marginTop: 4 }} />
              ) : (
                <Text className="text-xs font-black text-slate-800 mt-1">
                  {currentPrice?.precio != null ? `${currentPrice.precio}€` : "—"}
                </Text>
              )}
            </View>
            <View className="flex-1 bg-slate-50 p-4 rounded-3xl border border-slate-100 items-center">
              <Thermometer size={18} color={COLORS.lightBlue} />
              <Text className="text-[9px] font-black text-slate-400 uppercase mt-2">
                Clima
              </Text>
              {weatherLoading ? (
                <ActivityIndicator size="small" color={COLORS.lightBlue} style={{ marginTop: 4 }} />
              ) : !city ? (
                <Text className="text-xs font-black text-slate-400 mt-1">Sin GPS</Text>
              ) : (
                <Text className="text-xs font-black text-slate-800 mt-1">
                  {weather?.temperatura != null ? `${weather.temperatura}°C` : "—"}
                </Text>
              )}
            </View>
            <View className="flex-1 bg-slate-50 p-4 rounded-3xl border border-slate-100 items-center">
              <CloudRain size={18} color={COLORS.primaryBlue} />
              <Text className="text-[9px] font-black text-slate-400 uppercase mt-2">
                Lluvia
              </Text>
              {weatherLoading ? (
                <ActivityIndicator size="small" color={COLORS.primaryBlue} style={{ marginTop: 4 }} />
              ) : !city ? (
                <Text className="text-xs font-black text-slate-400 mt-1">Sin GPS</Text>
              ) : (
                <Text className="text-xs font-black text-slate-800 mt-1">
                  {weather?.probabilidadLluvia != null ? `${weather.probabilidadLluvia}%` : "—"}
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setChecked(!isChecked)}
            activeOpacity={0.8}
            className="flex-row items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 mb-6"
          >
            <View className="flex-row items-center">
              <View className="bg-white p-2 rounded-xl mr-3 shadow-sm">
                <Repeat size={18} color={COLORS.primaryBlue} />
              </View>
              <Text className="text-slate-700 font-bold">
                ¿Tarea recurrente?
              </Text>
            </View>
            <Checkbox
              value={isChecked}
              onValueChange={setChecked}
              color={isChecked ? COLORS.primaryBlue : undefined}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleScheduleTask}
            disabled={createTaskMutation.isPending}
            style={{
              backgroundColor: createTaskMutation.isPending
                ? "#cbd5e1"
                : COLORS.primaryBlue,
              shadowColor: COLORS.primaryBlue,
              shadowOpacity: 0.3,
              shadowRadius: 15,
              shadowOffset: { width: 0, height: 8 },
              elevation: 6,
            }}
            className={`p-6 rounded-3xl flex-row justify-center items-center`}
          >
            {createTaskMutation.isPending ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <CalendarPlus size={22} color="white" />
                <Text className="text-white font-black ml-3 text-lg">
                  Añadir a mi Agenda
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

