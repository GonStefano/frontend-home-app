import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, View, Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import AuthService from "./services/auth.service";
export default function SignUpScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert("Error", "Por favor, completa todos los campos");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      await AuthService.signUp(name, email, password);
      Alert.alert("¡Éxito!", "Cuenta creada correctamente.", [
        { text: "Ir al Login", onPress: () => router.replace("/sign-in") }
      ]);
    } catch (error: any) {
      const msg = error.response?.data?.message || "No se pudo crear la cuenta";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      className="flex-1 bg-white"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        
        <View className="flex-1 px-6 justify-center py-8">
          
          <View className="items-center mb-10">
            <Text className="text-4xl font-bold text-gray-900">Crear cuenta</Text>
            <Text className="text-gray-500 mt-2 text-center text-lg">
              Únete para empezar a organizar tus tareas
            </Text>
          </View>

          <View>
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Nombre</Text>
              <TextInput
                className="bg-gray-100 p-4 rounded-2xl border border-gray-200 text-gray-800"
                placeholder="Tu nombre completo"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Email</Text>
              <TextInput
                className="bg-gray-100 p-4 rounded-2xl border border-gray-200 text-gray-800"
                placeholder="ejemplo@correo.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Contraseña</Text>
              <TextInput
                className="bg-gray-100 p-4 rounded-2xl border border-gray-200 text-gray-800"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <View className="mb-6">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Confirmar Contraseña</Text>
              <TextInput
                className="bg-gray-100 p-4 rounded-2xl border border-gray-200 text-gray-800"
                placeholder="••••••••"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity 
              activeOpacity={0.7}
              onPress={handleRegister}
              disabled={loading}
              className={`py-4 rounded-2xl shadow-sm ${loading ? 'bg-blue-300' : 'bg-blue-600'}`}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-center font-bold text-lg">Registrarse</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => router.push("/sign-in")}
              className="mt-8 pb-4"
            >
              <Text className="text-center text-gray-600">
                ¿Ya tienes cuenta? <Text className="text-blue-600 font-bold">Inicia sesión</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}