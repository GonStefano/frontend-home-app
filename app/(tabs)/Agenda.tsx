import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function TabOneScreen() {
  const [tareas, setTareas] = useState([
    { id: "a", fecha: "2026-04-19", titulo: "Comprar pan" },
    { id: "b", fecha: "2026-04-20", titulo: "Gimnasio" },
  ]);

  const [semana, setSemana] = useState([
    { id: 1, nombre: "Lun", fecha: "2026-04-19" },
    { id: 2, nombre: "Mar", fecha: "2026-04-20" },
    { id: 3, nombre: "Mie", fecha: "2026-04-21" },
    { id: 4, nombre: "Jue", fecha: "2026-04-22" },
    { id: 5, nombre: "Vie", fecha: "2026-04-23" },
    { id: 6, nombre: "Sab", fecha: "2026-04-24" },
    { id: 7, nombre: "Dom", fecha: "2026-04-25" },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [diaSeleccionado, setDiaSeleccionado] = useState("2026-04-19");

  return (
    <SafeAreaView className="flex-1 bg-slate-50 p-4">
      <Text className="text-2xl font-bold mb-4">Mi Agenda</Text>

      <View className="flex-row justify-between mb-6">
        {semana.map((dia) => {
          const tieneTarea = tareas.some((t) => t.fecha === dia.fecha);
          const esSeleccionado = diaSeleccionado === dia.fecha;

          return (
            <TouchableOpacity
              key={dia.id}
              onPress={() => setDiaSeleccionado(dia.fecha)}
              className={`items-center p-3 rounded-2xl ${esSeleccionado ? "bg-blue-500" : "bg-white"}`}
            >
              <Text
                className={`${esSeleccionado ? "text-white" : "text-slate-400"} text-xs uppercase`}
              >
                {dia.nombre}
              </Text>
              <Text
                className={`${esSeleccionado ? "text-white" : "text-slate-900"} text-lg font-bold`}
              >
                {dia.fecha.split("-")[2]}
              </Text>

              {tieneTarea && !esSeleccionado && (
                <View className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1" />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <View className="flex-1 bg-slate-50 rounded-3xl p-5 shadow-sm">
        <Text className="text-slate-400 mb-4 font-medium uppercase text-xs tracking-widest">
          Tareas para hoy:
        </Text>

        {tareas.filter((t) => t.fecha === diaSeleccionado).length === 0 ? (
          <Text className="text-slate-400 text-center mt-10">
            No hay tareas para este día.
          </Text>
        ) : (
          tareas
            .filter((t) => t.fecha === diaSeleccionado)
            .map((tarea) => (
              <View
                key={tarea.id}
                className="bg-white p-4 rounded-2xl mb-3 shadow-sm flex-row justify-between items-center"
              >
                <Text className="text-slate-800 font-medium">
                  {tarea.titulo}
                </Text>
                <Text className="text-slate-400 text-sm">{tarea.fecha}</Text>
              </View>
            ))
        )}
      </View>

      {!showForm && (
        <TouchableOpacity
          onPress={() => setShowForm(true)}
          className="absolute bottom-10 right-6 bg-blue-600 w-16 h-16 rounded-full items-center justify-center shadow-xl"
        >
          <Text className="text-white text-3xl">+</Text>
        </TouchableOpacity>
      )}

      {showForm && (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="bottom-0 w-full"
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowForm(false)}
            className="h-full w-full absolute"
          />
          <View className="bg-white rounded-t-[40px] p-8 shadow-2xl border-t border-slate-100">
            <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-6" />
            <Text className="text-xl font-bold mb-6 text-slate-800">
              Nueva Tarea
            </Text>

            <View className="space-y-4">
              <View>
                <Text className="text-slate-500 mb-2 ml-1 text-xs font-bold uppercase">
                  Título
                </Text>
                <TextInput
                  className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-slate-800"
                  placeholder="¿Qué hay que hacer?"
                  onChangeText={(t) => setTitulo(t)}
                />
              </View>

              <View className="mt-4">
                <Text className="text-slate-500 mb-2 ml-1 text-xs font-bold uppercase">
                  Fecha
                </Text>
                <TextInput
                  className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-slate-800"
                  placeholder="AAAA-MM-DD"
                  onChangeText={(f) => setFecha(f)}
                />
              </View>
            </View>

            <View className="flex-row gap-3 mt-8">
              <TouchableOpacity
                onPress={() => setShowForm(false)}
                className="flex-1 bg-slate-100 p-4 rounded-2xl items-center"
              >
                <Text className="text-slate-600 font-bold">Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-2 bg-blue-600 p-4 rounded-2xl items-center shadow-lg shadow-blue-300"
                style={{ flex: 2 }}
                onPress={() => {
                  (setTareas([
                    ...tareas,
                    { id: "c", fecha: fecha, titulo: titulo },
                  ]),
                    setShowForm(false));
                }}
              >
                <Text className="text-white font-bold">Guardar Tarea</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}
