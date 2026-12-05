import { AppModal } from "@/components/AppModal";
import { TaskCard } from "@/components/TaskCard";
import { COLORS } from "@/constants/Colors";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { CalendarIcon, Clock, Plus, X } from "lucide-react-native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import taskService from "@/services/task.service";
import { CreateTaskDTO } from "@/types/tasks.type";

const ITEM_WIDTH = 64;
const ITEM_MARGIN = 12;
const FULL_ITEM_WIDTH = ITEM_WIDTH + ITEM_MARGIN;

const toLocalDateString = (date: Date | string) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toLocalDateTimeInput = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const generarDias = (fechaCentro: Date, rango: number = 30) => {
  const dias = [];
  for (let i = -rango; i <= rango; i++) {
    const fecha = new Date(fechaCentro);
    fecha.setDate(fecha.getDate() + i);
    const isoString = toLocalDateString(fecha);
    dias.push({
      id: isoString,
      nombre: fecha
        .toLocaleDateString("es-ES", { weekday: "short" })
        .replace(".", ""),
      mes: fecha
        .toLocaleDateString("es-ES", { month: "short" })
        .replace(".", ""),
      fecha: isoString,
    });
  }
  return dias;
};

export default function TabOneScreen() {
  const queryClient = useQueryClient();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const now = new Date();
    const manana = new Date(now);
    manana.setDate(manana.getDate() + 1);
    manana.setHours(0, 0, 0, 0);
    const msHastaManana = manana.getTime() - now.getTime();
    const timer = setTimeout(() => setAhora(new Date()), msHastaManana);
    return () => clearTimeout(timer);
  }, [ahora]);

  const hoyISO = useMemo(() => toLocalDateString(ahora), [ahora]);
  const [diaSeleccionado, setDiaSeleccionado] = useState(hoyISO);

  const [showForm, setShowForm] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fechaDate, setFechaDate] = useState(new Date());

  const [mode, setMode] = useState<"date" | "time">("date");
  const [showPicker, setShowPicker] = useState(false);

  const semana = useMemo(() => generarDias(new Date()), []);

  const { width: windowWidth } = useWindowDimensions();
  const screenWidth =
    Platform.OS === "web" && windowWidth >= 600 ? 412 : windowWidth;

  const irAHoy = useCallback(() => {
    setDiaSeleccionado(hoyISO);

    const indexHoy = semana.findIndex((d) => d.fecha === hoyISO);

    if (indexHoy !== -1) {
      const scrollToX = indexHoy * FULL_ITEM_WIDTH;

      setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          x: scrollToX,
          animated: true,
        });
      }, 100);
    }
  }, [hoyISO, semana]);

  useFocusEffect(
    useCallback(() => {
      irAHoy();
    }, [irAHoy]),
  );

  const handleDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || fechaDate;

    if (Platform.OS === "android") {
      setShowPicker(false);
      if (event.type === "set") {
        if (mode === "date") {
          setFechaDate(currentDate);
          setMode("time");
          setTimeout(() => setShowPicker(true), 150);
        } else {
          setFechaDate(currentDate);
          setMode("date");
        }
      } else {
        setMode("date");
      }
    } else {
      setFechaDate(currentDate);
    }
  };

  const {
    data: tareas = [],
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ["tasks"],
    queryFn: taskService.getAll,
  });

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const tareasFiltradas = useMemo(() => {
    if (!Array.isArray(tareas)) return [];

    return tareas.filter((t) => {
      return toLocalDateString(t.date) === diaSeleccionado || t.recurrent;
    });
  }, [tareas, diaSeleccionado]);

  const createTaskMutation = useMutation({
    mutationFn: (nuevaTarea: CreateTaskDTO) => taskService.create(nuevaTarea),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["tasksCountToday"] });

      setShowForm(false);
      setTitulo("");
      setDescripcion("");
      setFechaDate(new Date());

      Toast.show({
        type: "success",
        text1: "Exito!",
        text2: "Tarea programada correctamente",
      });
    },
    onError: () => {
      Toast.show({
        type: "warning",
        text1: "Error al guardar",
        text2: "Por favor, verifica la conectividad a internet",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: string) => taskService.delete(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["tasksCountToday"] });
    },
    onError: () => {
      Toast.show({
        type: "warning",
        text1: "No se pudo borrar",
        text2: "Por favor, verifica la conectividad a internet",
      });
    },
  });

  const handleCreateTask = () => {
    if (!titulo.trim()) {
      Toast.show({
        type: "warning",
        text1: "Titulo obligatorio",
        text2: "Por favor, introduce un titulo",
      });
      return;
    }

    createTaskMutation.mutate({
      title: titulo.trim(),
      date: fechaDate,
      description: descripcion.trim(),
      recurrent: false,
      score: null,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="px-6 pt-4 pb-2">
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-3xl font-black text-slate-900 tracking-tight">
              Mi Agenda
            </Text>
            <Text
              style={{ color: COLORS.primaryBlue }}
              className="font-black text-xs uppercase tracking-[2px] mt-1"
            >
              {semana.find((d) => d.fecha === diaSeleccionado)?.mes}{" "}
              {new Date(diaSeleccionado).getFullYear()}
            </Text>
          </View>

          {diaSeleccionado !== hoyISO && (
            <TouchableOpacity
              onPress={irAHoy}
              style={{ backgroundColor: `${COLORS.primaryBlue}15` }}
              className="px-4 py-2 rounded-2xl"
            >
              <Text
                style={{ color: COLORS.primaryBlue }}
                className="font-bold text-xs uppercase"
              >
                Hoy
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row mb-6"
          decelerationRate="fast"
          snapToInterval={FULL_ITEM_WIDTH}
          contentContainerStyle={{
            paddingHorizontal: screenWidth / 2 - FULL_ITEM_WIDTH / 2,
          }}
        >
          {semana.map((dia) => {
            const esSeleccionado = diaSeleccionado === dia.fecha;
            const tieneTarea =
              Array.isArray(tareas) &&
              tareas.some((t) => toLocalDateString(t.date) === dia.fecha);

            return (
              <TouchableOpacity
                key={dia.id}
                onPress={() => setDiaSeleccionado(dia.fecha)}
                style={{
                  width: ITEM_WIDTH,
                  height: 100,
                  marginRight: ITEM_MARGIN,
                  backgroundColor: esSeleccionado
                    ? COLORS.primaryBlue
                    : "white",
                  shadowColor: esSeleccionado ? COLORS.primaryBlue : "#000",
                  shadowOpacity: esSeleccionado ? 0.3 : 0.05,
                  shadowRadius: 10,
                  elevation: esSeleccionado ? 8 : 2,
                }}
                className="items-center justify-center rounded-[24px]"
              >
                <Text
                  className={`${esSeleccionado ? "text-white/60" : "text-slate-300"} text-[8px] uppercase font-black`}
                >
                  {dia.mes}
                </Text>

                <Text
                  className={`${esSeleccionado ? "text-white/80" : "text-slate-400"} text-[10px] uppercase font-black`}
                >
                  {dia.nombre}
                </Text>

                <Text
                  className={`${esSeleccionado ? "text-white" : "text-slate-900"} text-xl font-black`}
                >
                  {dia.fecha.split("-")[2]}
                </Text>

                {tieneTarea && (
                  <View
                    style={{
                      backgroundColor: esSeleccionado ? "white" : COLORS.teal,
                    }}
                    className="w-1.5 h-1.5 rounded-full mt-1"
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View className="flex-1 bg-white rounded-t-[50px] shadow-2xl p-6 border-t border-slate-100">
        <View className="flex-row items-center mb-6 ml-2">
          <View
            style={{ backgroundColor: COLORS.teal }}
            className="w-2 h-2 rounded-full mr-2"
          />
          <Text className="text-slate-400 font-black uppercase text-[10px] tracking-[2px]">
            Tareas: {diaSeleccionado.split("-")[2]} /{" "}
            {diaSeleccionado.split("-")[1]}
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              colors={[COLORS.primaryBlue]}
              tintColor={COLORS.primaryBlue}
            />
          }
        >
          {isLoading && !isRefetching ? (
            <ActivityIndicator
              color={COLORS.primaryBlue}
              size="large"
              className="mt-20"
            />
          ) : tareasFiltradas.length === 0 ? (
            <View className="items-center justify-center mt-20">
              <View
                style={{ backgroundColor: "#f1f5f9" }}
                className="p-6 rounded-full mb-4"
              >
                <Text className="text-4xl">🎉</Text>
              </View>
              <Text className="text-slate-800 font-bold text-lg">
                Día libre
              </Text>
              <Text className="text-slate-400 font-medium text-center px-10 mt-1">
                No hay tareas programadas. ¡Tómate un respiro!
              </Text>
            </View>
          ) : (
            tareasFiltradas.map((tarea) => (
              <TaskCard
                key={tarea.id}
                title={tarea.title}
                description={tarea.description}
                date={tarea.date}
                userName={tarea.user?.name ?? "Usuario"}
                onDelete={() => deleteTaskMutation.mutate(tarea.id)}
              />
            ))
          )}
        </ScrollView>
      </View>

      {!showForm && (
        <TouchableOpacity
          onPress={() => setShowForm(true)}
          style={{
            backgroundColor: COLORS.primaryBlue,
            shadowColor: COLORS.primaryBlue,
            shadowOpacity: 0.4,
            shadowRadius: 15,
            elevation: 10,
          }}
          className="absolute bottom-10 right-8 w-16 h-16 rounded-[24px] items-center justify-center"
        >
          <Plus size={32} color="white" />
        </TouchableOpacity>
      )}

      <AppModal
        animationType="slide"
        transparent={true}
        visible={showForm}
        onRequestClose={() => setShowForm(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="flex-1 justify-end bg-black/60">
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={
                Platform.OS === "web"
                  ? { width: "100%", maxWidth: 412, alignSelf: "center" }
                  : undefined
              }
            >
              <View className="bg-white rounded-t-[40px] shadow-2xl">
                <View className="p-8 pb-10">
                  <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-8" />

                  <View className="flex-row justify-between items-center mb-6">
                    <Text className="text-2xl font-black text-slate-900">
                      Nueva Tarea
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowForm(false)}
                      className="bg-slate-100 p-2 rounded-full"
                    >
                      <X size={20} color="#64748b" />
                    </TouchableOpacity>
                  </View>

                  <View className="space-y-4">
                    <TextInput
                      value={titulo}
                      onChangeText={setTitulo}
                      placeholder="¿Qué hay que hacer?"
                      placeholderTextColor="#94a3b8"
                      className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-800 font-semibold text-lg"
                    />

                    <TextInput
                      value={descripcion}
                      onChangeText={setDescripcion}
                      placeholder="Añade una nota rápida..."
                      placeholderTextColor="#94a3b8"
                      multiline
                      numberOfLines={3}
                      className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-800 text-base"
                      style={{ minHeight: 100, textAlignVertical: "top" }}
                    />
                  </View>

                  <View className="mt-6 mb-8">
                    <Text className="text-slate-400 mb-3 ml-1 text-[10px] font-black uppercase tracking-widest">
                      Programación
                    </Text>

                    <TouchableOpacity
                      onPress={() => {
                        Keyboard.dismiss();
                        if (Platform.OS === "android") {
                          setMode("date");
                          setShowPicker(true);
                        } else {
                          setShowPicker(!showPicker);
                        }
                      }}
                      style={{
                        backgroundColor: `${COLORS.primaryBlue}10`,
                        borderColor: `${COLORS.primaryBlue}20`,
                      }}
                      className="flex-row items-center justify-between p-5 rounded-2xl border"
                    >
                      <View className="flex-row items-center">
                        <CalendarIcon size={20} color={COLORS.primaryBlue} />
                        <Text
                          style={{ color: COLORS.primaryBlue }}
                          className="ml-3 font-black text-lg"
                        >
                          {fechaDate.toLocaleDateString("es-ES", {
                            day: "2-digit",
                            month: "2-digit",
                          })}
                        </Text>
                      </View>

                      <View className="w-[1px] h-8 bg-slate-200" />

                      <View className="flex-row items-center">
                        <Clock size={20} color={COLORS.primaryBlue} />
                        <Text
                          style={{ color: COLORS.primaryBlue }}
                          className="ml-3 font-black text-lg"
                        >
                          {fechaDate.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    {showPicker && (
                      <View className="mt-4 bg-slate-50 rounded-3xl overflow-hidden border border-slate-100">
                        {Platform.OS === "web" ? (
                          <View className="p-4">
                            <input
                              type="datetime-local"
                              value={toLocalDateTimeInput(fechaDate)}
                              onChange={(e) => {
                                if (!e.target.value) return;
                                const parsed = new Date(e.target.value);
                                if (!Number.isNaN(parsed.getTime())) {
                                  setFechaDate(parsed);
                                }
                              }}
                              style={{
                                width: "100%",
                                padding: 12,
                                fontSize: 16,
                                borderRadius: 12,
                                border: "1px solid #e2e8f0",
                                backgroundColor: "#ffffff",
                                color: "#0f172a",
                                boxSizing: "border-box",
                              }}
                            />
                          </View>
                        ) : (
                          <>
                            <DateTimePicker
                              value={fechaDate}
                              mode={Platform.OS === "ios" ? "datetime" : mode}
                              display={
                                Platform.OS === "ios" ? "spinner" : "default"
                              }
                              onChange={handleDateChange}
                              textColor="#0f172a"
                            />
                            {Platform.OS === "ios" && (
                              <TouchableOpacity
                                onPress={() => setShowPicker(false)}
                                style={{ backgroundColor: COLORS.primaryBlue }}
                                className="m-4 p-4 rounded-2xl items-center"
                              >
                                <Text className="text-white font-black">
                                  Confirmar Fecha
                                </Text>
                              </TouchableOpacity>
                            )}
                          </>
                        )}
                      </View>
                    )}
                  </View>

                  <TouchableOpacity
                    onPress={handleCreateTask}
                    disabled={createTaskMutation.isPending}
                    style={{
                      backgroundColor: createTaskMutation.isPending
                        ? "#cbd5e1"
                        : COLORS.primaryBlue,
                      shadowColor: COLORS.primaryBlue,
                      shadowOpacity: 0.3,
                      shadowRadius: 10,
                    }}
                    className="p-5 rounded-2xl items-center"
                  >
                    {createTaskMutation.isPending ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text className="text-white font-black text-lg">
                        Crear Tarea
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </View>
        </TouchableWithoutFeedback>
      </AppModal>
    </SafeAreaView>
  );
}
