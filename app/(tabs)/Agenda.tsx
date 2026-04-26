import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import taskService from "../services/task.service";
import { CreateTaskDTO } from "../types/tasks.type";

// --- Lógica de generación de fechas ---
const generarDias = (fechaCentro: Date, rango: number = 30) => {
  const dias = [];
  for (let i = -rango; i <= rango; i++) {
    const fecha = new Date(fechaCentro);
    fecha.setDate(fecha.getDate() + i);
    const isoString = fecha.toISOString().split("T")[0];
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

export default function TabOneScreen() {
  const queryClient = useQueryClient();
  const scrollViewRef = useRef<ScrollView>(null); // <-- 1. Ref para controlar el scroll

  const hoyISO = new Date().toISOString().split("T")[0];

  const [diaSeleccionado, setDiaSeleccionado] = useState(hoyISO);
  const [showForm, setShowForm] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [fechaForm, setFechaForm] = useState(diaSeleccionado);

  const semana = useMemo(() => generarDias(new Date()), []);

  // --- OBTENER MES Y AÑO ACTUAL ---
  // Añadimos T12:00:00 para evitar que la zona horaria nos mueva el día/mes
  const fechaObjeto = new Date(diaSeleccionado + "T12:00:00");
  const mesActual = fechaObjeto.toLocaleDateString("es-ES", { month: "long" });
  const añoActual = fechaObjeto.getFullYear();
  const mesFormateado = mesActual.charAt(0).toUpperCase() + mesActual.slice(1);

  // --- QUERY: Obtener tareas ---
  const { data: tareas = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: taskService.getAll,
  });

  // --- MUTATION: Crear tarea ---
  const createTaskMutation = useMutation({
    mutationFn: (nuevaTarea: CreateTaskDTO) => taskService.create(nuevaTarea),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setShowForm(false);
      setTitulo("");
      Alert.alert("¡Éxito!", "Tarea guardada correctamente");
    },
    onError: () => {
      Alert.alert("Error", "No se pudo guardar la tarea");
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: string) => taskService.delete(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      Alert.alert(
        "¡Tarea eliminada!",
        "La tarea ha sido eliminada correctamente",
      );
    },
    onError: () => {
      Alert.alert("Error", "No se pudo eliminar la tarea");
    },
  });

  const handleCreateTask = () => {
    if (!titulo || !fechaForm) {
      Alert.alert("Error", "El título y la fecha son obligatorios");
      return;
    }
    console.log(titulo, new Date(fechaForm));
    createTaskMutation.mutate({
      title: titulo,
      date: new Date(fechaForm),
      description: "Prueba de descripción",
      recurrent: false,
      score: 1,
    });
  };

  // --- IR A HOY ---
  const irAHoy = () => {
    setDiaSeleccionado(hoyISO);
    setFechaForm(hoyISO);

    // Calculamos el scroll:
    // El ítem de hoy es el índice 30.
    // Ancho del ítem = w-16 (64px) + mr-3 (12px) = 76px.
    // 30 * 76 = 2280px (Ajustamos un poco para centrarlo visualmente)
    scrollViewRef.current?.scrollTo({ x: 2180, animated: true });
  };

  // --- FILTRADO DE TAREAS ---
  const tareasFiltradas = useMemo(() => {
    if (!tareas || !Array.isArray(tareas)) {
      return [];
    }

    return tareas.filter((t) => {
      const fechaTarea = new Date(t.date).toISOString().split("T")[0];
      return fechaTarea === diaSeleccionado;
    });
  }, [tareas, diaSeleccionado]);

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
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

            const tieneTarea = Array.isArray(tareas)
              ? tareas.some((t) => {
                  try {
                    return (
                      t?.date &&
                      new Date(t.date).toISOString().split("T")[0] === dia.fecha
                    );
                  } catch (e) {
                    return false;
                  }
                })
              : false;

            return (
              <TouchableOpacity
                key={dia.id}
                onPress={() => {
                  setDiaSeleccionado(dia.fecha);
                  setFechaForm(dia.fecha);
                }}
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

      <View className="flex-1 bg-white rounded-t-[50px] shadow-2xl p-6 border-t border-slate-100">
        <Text className="text-slate-400 mb-6 font-bold uppercase text-[10px] tracking-[2px] ml-2">
          Tareas para el {diaSeleccionado.split("-")[2]}/
          {diaSeleccionado.split("-")[1]}:
        </Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {isLoading ? (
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
              <View
                key={tarea.id}
                className="bg-slate-50 p-5 rounded-3xl mb-4 flex-row justify-between items-center border border-slate-100"
              >
                <View className="flex-1">
                  <Text className="text-slate-800 font-bold text-lg">
                    {tarea.title}
                  </Text>
                  <Text className="text-blue-600 text-[10px] font-bold uppercase mt-1">
                    Personal
                  </Text>
                </View>
                <View className="flex-row gap-2">
                  <TouchableOpacity className="w-10 h-10 bg-white rounded-2xl items-center justify-center shadow-sm">
                    <Text className="text-slate-300 font-bold">✓</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => deleteTaskMutation.mutate(tarea.id)}
                    className="w-10 h-10 bg-white rounded-2xl items-center justify-center shadow-sm"
                  >
                    <Text className="text-red-300 font-bold">X</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>

      {/* BOTÓN FLOTANTE */}
      {!showForm && (
        <TouchableOpacity
          onPress={() => setShowForm(true)}
          className="absolute bottom-10 right-8 bg-blue-600 w-16 h-16 rounded-3xl items-center justify-center shadow-2xl"
        >
          <Text className="text-white text-4xl font-light">+</Text>
        </TouchableOpacity>
      )}

      {/* MODAL FORMULARIO */}
      {showForm && (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="absolute bottom-0 w-full"
        >
          <View className="bg-white rounded-t-[40px] p-8 shadow-2xl border-t border-slate-200">
            <View className="w-10 h-1 bg-slate-200 rounded-full self-center mb-8" />
            <Text className="text-2xl font-black mb-8 text-slate-900">
              Nueva Tarea
            </Text>

            <View className="mb-6">
              <Text className="text-slate-400 mb-2 ml-1 text-[10px] font-bold uppercase tracking-widest">
                Título
              </Text>
              <TextInput
                className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-800 text-lg"
                placeholder="Ej. Ir al médico..."
                onChangeText={setTitulo}
                autoFocus
              />
            </View>

            <View className="mb-8">
              <Text className="text-slate-400 mb-2 ml-1 text-[10px] font-bold uppercase tracking-widest">
                Fecha (AAAA-MM-DD)
              </Text>
              <TextInput
                className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-800"
                value={fechaForm}
                onChangeText={setFechaForm}
              />
            </View>

            <View className="flex-row gap-4">
              <TouchableOpacity
                onPress={() => setShowForm(false)}
                className="flex-1 bg-slate-100 p-5 rounded-2xl items-center"
              >
                <Text className="text-slate-500 font-bold">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreateTask}
                disabled={createTaskMutation.isPending}
                className={`flex-[2] p-5 rounded-2xl items-center shadow-lg ${
                  createTaskMutation.isPending
                    ? "bg-blue-300"
                    : "bg-blue-600 shadow-blue-300"
                }`}
              >
                {createTaskMutation.isPending ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-bold text-lg">Guardar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}
