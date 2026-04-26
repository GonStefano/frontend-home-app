import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AuthService from "./services/auth.service";
import { useAuth } from "@/context/auth.context";

export default function SignInScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const {signIn} = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Por favor, rellena todos los campos");
      return;
    }

    setLoading(true);
    try {
      const response = await AuthService.login(email, password);

      console.log("Token recibido:", response.token);
      await signIn(response.token);
      router.replace("/(tabs)");
    } catch (error: any) {
      const mensaje =
        error.response?.data?.message || "Error al conectar con el servidor";
      Alert.alert("Error de inicio de sesión", mensaje);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 px-8 justify-center"
      >
        <View className="items-center mb-10">
          <View className="bg-blue-500 p-4 rounded-3xl mb-4 shadow-lg shadow-blue-200">
            <LogIn color="white" size={32} />
          </View>
          <Text className="text-3xl font-black text-slate-800">Bienvenido</Text>
          <Text className="text-slate-500 mt-2 text-center">
            Gestiona tu hogar de forma eficiente y ahorra en tu factura.
          </Text>
        </View>

        <View className="gap-y-4">
          <View>
            <Text className="text-slate-700 font-bold mb-2 ml-1">
              Correo electrónico
            </Text>
            <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm shadow-slate-100">
              <Mail size={20} color="#64748b" />
              <TextInput
                placeholder="ejemplo@correo.com"
                placeholderTextColor="#94a3b8"
                className="flex-1 ml-3 text-slate-800"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>
          </View>

          <View>
            <Text className="text-slate-700 font-bold mb-2 ml-1">
              Contraseña
            </Text>
            <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm shadow-slate-100">
              <Lock size={20} color="#64748b" />

              <TextInput
                placeholder="••••••••"
                placeholderTextColor="#94a3b8"
                // Si showPassword es true, secureTextEntry es false
                secureTextEntry={!showPassword}
                className="flex-1 ml-3 text-slate-800"
                value={password}
                onChangeText={setPassword}
              />

              {/* Botón para alternar visibilidad */}
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                {showPassword ? (
                  <EyeOff size={20} color="#64748b" />
                ) : (
                  <Eye size={20} color="#64748b" />
                )}
              </TouchableOpacity>
            </View>
            <TouchableOpacity className="mt-2 self-end">
              <Text className="text-blue-500 font-semibold text-xs">
                ¿Olvidaste tu contraseña?
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            className="bg-blue-600 rounded-2xl py-4 mt-4 items-center"
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-lg">Entrar</Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="mt-10 flex-row justify-center">
          <Text className="text-slate-500">¿No tienes cuenta? </Text>
          <TouchableOpacity onPress={() => router.push("/sign-up")}>
            <Text className="text-blue-600 font-bold">Regístrate</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
