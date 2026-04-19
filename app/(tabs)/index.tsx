import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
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
  ]);
  const [days, setDays] = useState([
    { id: 1, name: "Lunes" },
    { id: 2, name: "Martes" },
    { id: 3, name: "Miércoles" },
  ]);
  const [weather, setWeather] = useState("soleado");
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex flex-row justify-between w-full px-5 items-center">
        <Text className="text-lg font-bold">Bienvenido @User</Text>
        <View className="p-5 bg-red-400 rounded-xl flex-row items-center">
          {weather === "soleado" ? (
            <Text className="text-yellow-500 text-xl font-bold">☀️</Text>
          ) : (
            <Text className="text-gray-500 text-xl font-bold">🌧️</Text>
          )}
          <Text>{weather}</Text>
        </View>
      </View>

      <View className="flex-row w-full items-center justify-between px-5 mt-5">
        <Text>Consultar calendario</Text>
        <View className="bg-red-500 w-48 h-32 flex-row gap-3">{days.map((day)=> (
          <Text key={day.id} className="bg-white h-8 p-2">{day.id}</Text>
        ))}</View>
      </View>

      <View className="flex-1" />
      <View>
        <Text className="text-lg pl-2">Tareas pendientes</Text>
        <View className="border-2 m-2 p-2 rounded">
          {tasks.map((task) => (
            <View
              key={task.id}
              className={`p-4 rounded-lg mb-2 ${task.completed ? "bg-green-200" : "bg-gray-200"} flex flex-row justify-between`}
            >
              <Text>{task.title}</Text>
              <Text className="text-sm text-gray-500">{task.when}</Text>
            </View>
          ))}
        </View>
      </View>
      {pressed && (
        <View className="w-full flex items-center">
          <Text className="text-green-500 text-xl font-bold">
            ¡Has presionado el botón!
          </Text>
        </View>
      )}
      <TouchableOpacity className="p-5" onPress={() => setPressed(!pressed)}>
        <View className="bg-blue-500 rounded-2xl p-5 items-center ">
          <Text className="text-white font-bold text-lg">Soy un botón</Text>
        </View>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
