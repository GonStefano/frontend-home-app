import { TaskCard } from "@/components/TaskCard";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Clock } from "lucide-react-native";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import taskService from "../services/task.service";
import { CreateTaskDTO } from "../types/tasks.type";
import { useFocusEffect } from "expo-router";

// ==========================================
// 🛠️ FUNCIONES UTILITARIAS
// ==========================================

/**
 * Genera un array de días alrededor de una fecha dada.
 */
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
      fecha: isoString,
    });
  }
  return dias;
};

/**
 * Convierte cualquier fecha a un string YYYY-MM-DD usando la zona horaria LOCAL.
 * Esto evita el bug donde las tareas de hoy aparecen como "ayer" por culpa del UTC.
 */
const toLocalDateString = (date: Date | string) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// ==========================================
// 📱 COMPONENTE PRINCIPAL
// ==========================================

export default function TabOneScreen() {
  const queryClient = useQueryClient();
  const scrollViewRef = useRef<ScrollView>(null);

  // --- 1. ESTADOS PRINCIPALES ---
  const hoyISO = toLocalDateString(new Date());
  const [diaSeleccionado, setDiaSeleccionado] = useState(hoyISO);

  // --- 2. ESTADOS DEL FORMULARIO ---
  const [showForm, setShowForm] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fechaDate, setFechaDate] = useState(new Date());

  // --- 3. ESTADOS DEL DATEPICKER ---
  const [mode, setMode] = useState<"date" | "time">("date");
  const [showPicker, setShowPicker] = useState(false);

  // ==========================================
  // 📅 LÓGICA DEL CALENDARIO Y FECHAS
  // ==========================================

  const semana = useMemo(() => generarDias(new Date()), []);
  useFocusEffect(
  useCallback(() => {
    // Ejecutamos la lógica de ir a hoy al entrar en la pantalla
    irAHoy();
  }, [])
);

  // Textos para la cabecera (Ej: "Mayo 2026")
  const fechaObjeto = new Date(diaSeleccionado + "T12:00:00");
  const mesActual = fechaObjeto.toLocaleDateString("es-ES", { month: "long" });
  const añoActual = fechaObjeto.getFullYear();
  const mesFormateado = mesActual.charAt(0).toUpperCase() + mesActual.slice(1);

  const irAHoy = () => {
    setDiaSeleccionado(hoyISO);
    scrollViewRef.current?.scrollTo({ x: 2180, animated: true }); // Ajusta el offset según necesites
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || fechaDate;

    if (Platform.OS === "android") {
      setShowPicker(false);
      if (event.type === "set") {
        if (mode === "date") {
          setFechaDate(currentDate);
          setMode("time");
          // Pequeño delay en Android para abrir el selector de hora tras el de fecha
          setTimeout(() => setShowPicker(true), 150);
        } else {
          setFechaDate(currentDate);
          setMode("date");
        }
      } else {
        setMode("date"); // Si cancela, reiniciamos a modo fecha
      }
    } else {
      setFechaDate(currentDate); // iOS actualiza en tiempo real
    }
  };

  // ==========================================
  // 🗄️ LÓGICA DE DATOS (TANSTACK QUERY)
  // ==========================================

  // Obtener tareas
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

  // Filtrado robusto usando la fecha local
  const tareasFiltradas = useMemo(() => {
    if (!Array.isArray(tareas)) return [];

    return tareas.filter((t) => {
      return toLocalDateString(t.date) === diaSeleccionado;
    });
  }, [tareas, diaSeleccionado]);

  // Crear tarea
  const createTaskMutation = useMutation({
    mutationFn: (nuevaTarea: CreateTaskDTO) => taskService.create(nuevaTarea),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });

      // Limpiamos el formulario al tener éxito
      setShowForm(false);
      setTitulo("");
      setDescripcion("");
      setFechaDate(new Date());

      Alert.alert("¡Éxito!", "Tarea guardada correctamente");
    },
    onError: () => {
      Alert.alert("Error", "No se pudo guardar la tarea. Revisa tu conexión.");
    },
  });

  // Eliminar tarea
  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: string) => taskService.delete(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: () => {
      Alert.alert("Error", "No se pudo eliminar la tarea");
    },
  });

  // Validar y ejecutar creación
  const handleCreateTask = () => {
    if (!titulo.trim()) {
      Alert.alert("Error", "El título de la tarea es obligatorio");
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

  // ==========================================
  // 🎨 RENDERIZADO DE LA INTERFAZ
  // ==========================================

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      {/* --- CABECERA Y CALENDARIO HORIZONTAL --- */}
      <View className="p-4 pb-0">
        <View className="flex-row justify-between items-end mb-6">
          <View>
            <Text className="text-3xl font-extrabold text-slate-900">
              Mi Agenda
            </Text>
            <Text className="text-slate-500 font-bold text-sm uppercase tracking-widest mt-1">
              {mesFormateado} {añoActual}
            </Text>
          </View>

          {diaSeleccionado !== hoyISO && (
            <TouchableOpacity
              onPress={irAHoy}
              className="bg-blue-100 px-4 py-2 rounded-full"
            >
              <Text className="text-blue-700 font-bold text-xs uppercase tracking-wider">
                Ir a hoy
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row mb-6"
          contentContainerStyle={{ paddingRight: 20 }}
        >
          {semana.map((dia) => {
            const esSeleccionado = diaSeleccionado === dia.fecha;

            // Verificamos si hay tareas para pintar el puntito rojo
            const tieneTarea = Array.isArray(tareas)
              ? tareas.some(
                  (t) => t?.date && toLocalDateString(t.date) === dia.fecha,
                )
              : false;

            return (
              <TouchableOpacity
                key={dia.id}
                onPress={() => setDiaSeleccionado(dia.fecha)}
                className={`items-center justify-center w-16 h-20 mr-3 rounded-3xl ${
                  esSeleccionado
                    ? "bg-blue-600 shadow-blue-300 shadow-lg"
                    : "bg-white"
                }`}
              >
                <Text
                  className={`${
                    esSeleccionado ? "text-blue-100" : "text-slate-400"
                  } text-[10px] uppercase font-bold`}
                >
                  {dia.nombre}
                </Text>
                <Text
                  className={`${
                    esSeleccionado ? "text-white" : "text-slate-900"
                  } text-xl font-black`}
                >
                  {dia.fecha.split("-")[2]}
                </Text>
                {tieneTarea && !esSeleccionado && (
                  <View className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1" />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* --- LISTA VERTICAL DE TAREAS --- */}
      <View className="flex-1 bg-white rounded-t-[50px] shadow-2xl p-6 border-t border-slate-100">
        <Text className="text-slate-400 mb-6 font-bold uppercase text-[10px] tracking-[2px] ml-2">
          Tareas para el {diaSeleccionado.split("-")[2]}/
          {diaSeleccionado.split("-")[1]}:
        </Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              colors={["#2563eb"]}
              tintColor="#2563eb"
            />
          }
        >
          {isLoading && !isRefetching ? (
            <ActivityIndicator color="#2563eb" size="large" className="mt-20" />
          ) : tareasFiltradas.length === 0 ? (
            <View className="items-center justify-center mt-20">
              <Text className="text-4xl mb-4">🎉</Text>
              <Text className="text-slate-400 font-medium">
                Día libre, ¡disfruta!
              </Text>
            </View>
          ) : (
            tareasFiltradas.map((tarea) => (
              <TaskCard
                key={tarea.id}
                title={tarea.title}
                description={tarea.description}
                date={tarea.date}
                userName="Pedro" // TODO: Conectar con usuario real
                onDelete={() => deleteTaskMutation.mutate(tarea.id)}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* --- BOTÓN FLOTANTE (+) --- */}
      {!showForm && (
        <TouchableOpacity
          onPress={() => setShowForm(true)}
          className="absolute bottom-10 right-8 bg-blue-600 w-16 h-16 rounded-3xl items-center justify-center shadow-2xl"
        >
          <Text className="text-white text-4xl font-light">+</Text>
        </TouchableOpacity>
      )}

      {/* --- MODAL BLINDADO DE CREACIÓN DE TAREAS --- */}
      {showForm && (
        <Modal animationType="slide" transparent={true} visible={showForm}>
          {/* Al tocar el fondo oscuro, se cierra el teclado */}
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View className="flex-1 justify-end bg-black/50">
              <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
              >
                <View className="bg-white rounded-t-[40px] shadow-2xl max-h-[90%]">
                  {/* Scroll interno por si el teclado es muy alto */}
                  <ScrollView
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ padding: 40, paddingBottom: 60 }}
                  >
                    <View className="w-10 h-1 bg-slate-200 rounded-full self-center mb-6" />

                    <Text className="text-xl font-black mb-6 text-slate-900">
                      Nueva Tarea
                    </Text>

                    {/* Inputs */}
                    <View className="mb-4">
                      <TextInput
                        value={titulo}
                        onChangeText={setTitulo}
                        placeholder="Título de la tarea"
                        placeholderTextColor="#94a3b8"
                        className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-slate-800"
                      />
                    </View>

                    <View className="mb-4">
                      <TextInput
                        value={descripcion}
                        onChangeText={setDescripcion}
                        placeholder="Descripción (opcional)"
                        placeholderTextColor="#94a3b8"
                        multiline
                        numberOfLines={3}
                        className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-slate-800"
                        style={{ minHeight: 80, textAlignVertical: "top" }}
                      />
                    </View>

                    {/* Selector de Fecha */}
                    <View className="mb-8">
                      <Text className="text-slate-400 mb-2 ml-1 text-[10px] font-bold uppercase tracking-widest">
                        ¿Cuándo lo programamos?
                      </Text>

                      <TouchableOpacity
                        onPress={() => {
                          Keyboard.dismiss(); // Cierra el teclado si estaba abierto
                          if (Platform.OS === "android") {
                            setMode("date");
                            setShowPicker(true);
                          } else {
                            setShowPicker(!showPicker);
                          }
                        }}
                        className="flex-row items-center justify-between bg-blue-50 p-5 rounded-2xl border border-blue-100"
                      >
                        <View className="flex-row items-center">
                          <Calendar size={20} color="#2563eb" />
                          <Text className="ml-3 text-blue-700 font-bold text-lg">
                            {fechaDate.toLocaleDateString("es-ES", {
                              day: "2-digit",
                              month: "2-digit",
                            })}
                          </Text>
                        </View>

                        <View className="flex-row items-center border-l border-blue-200 pl-4">
                          <Clock size={20} color="#2563eb" />
                          <Text className="ml-3 text-blue-700 font-bold text-lg">
                            {fechaDate.toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Text>
                        </View>
                      </TouchableOpacity>

                      {/* Pickers nativos */}
                      {Platform.OS === "ios" && showPicker && (
                        <View className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-3">
                          <DateTimePicker
                            value={fechaDate}
                            mode="datetime"
                            display="spinner"
                            onChange={handleDateChange}
                            textColor="#0f172a"
                          />
                          <TouchableOpacity
                            onPress={() => setShowPicker(false)}
                            className="bg-blue-600 p-4 rounded-xl items-center mt-2 shadow-sm"
                          >
                            <Text className="text-white font-bold text-base">
                              Confirmar Selección
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      {Platform.OS === "android" && showPicker && (
                        <DateTimePicker
                          value={fechaDate}
                          mode={mode}
                          is24Hour={true}
                          display="default"
                          onChange={handleDateChange}
                        />
                      )}
                    </View>

                    {/* Botones de acción del Modal */}
                    <View className="flex-row gap-3">
                      <TouchableOpacity
                        onPress={() => {
                          setShowForm(false);
                          setTitulo("");
                          setDescripcion("");
                        }}
                        className="flex-1 bg-slate-100 p-4 rounded-2xl items-center"
                      >
                        <Text className="text-slate-500 font-bold">
                          Cancelar
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={handleCreateTask}
                        disabled={createTaskMutation.isPending}
                        className={`flex-[2] p-4 rounded-2xl items-center shadow-md ${
                          createTaskMutation.isPending
                            ? "bg-blue-300"
                            : "bg-blue-600"
                        }`}
                      >
                        {createTaskMutation.isPending ? (
                          <ActivityIndicator color="white" />
                        ) : (
                          <Text className="text-white font-bold text-lg">
                            Crear Tarea
                          </Text>
                        )}
                      </TouchableOpacity>
                    </View>
                  </ScrollView>
                </View>
              </KeyboardAvoidingView>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
    </SafeAreaView>
  );
}
