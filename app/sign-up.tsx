import { AuthInput } from "@/components/PasswordInput";
import { COLORS } from "@/constants/Colors";
import { useRouter } from "expo-router";
import { Lock, Mail, User } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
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
      Toast.show({
        type: "warning",
        text1: "Campos incompletos",
        text2: "Por favor, rellena todos los campos para continuar.",
      });
      return;
    }

    if (password !== confirmPassword) {
      Toast.show({
        type: "warning",
        text1: "Contraseñas diferentes",
        text2: "Por favor, asegúrate de que las contraseñas coinciden.",
      });
      return;
    }

    setLoading(true);
    try {
      await AuthService.signUp(name, email, password);

      Toast.show({
        type: "success",
        text1: "¡Cuenta creada!",
        text2: "Tu registro se ha completado con éxito.",
        visibilityTime: 2500,
        onHide: () => {
          router.replace("/sign-in");
        },
      });
    } catch (error: any) {
      const msg = error.response?.data?.message || "No se pudo crear la cuenta";

      Toast.show({
        type: "error",
        text1: "Error de registro",
        text2: msg,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          className="px-8 py-10"
          showsVerticalScrollIndicator={false}
        >
          <View className="items-center mb-10">
            <Text className="text-4xl font-black text-slate-900 tracking-tighter">
              Crear cuenta
            </Text>
            <Text className="text-slate-500 mt-2 text-center font-medium">
              Únete para empezar a organizar tus tareas
            </Text>
          </View>

          <View>
            <AuthInput
              label="Nombre completo"
              icon={User}
              placeholder="Tu nombre"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />

            <AuthInput
              label="Email"
              icon={Mail}
              placeholder="ejemplo@correo.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />

            <AuthInput
              label="Contraseña"
              icon={Lock}
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              isPassword
            />

            <AuthInput
              label="Confirmar Contraseña"
              icon={Lock}
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              isPassword
            />

            <TouchableOpacity
              onPress={handleRegister}
              disabled={loading}
              style={{
                backgroundColor: loading ? "#cbd5e1" : COLORS.primaryBlue,
                shadowColor: COLORS.primaryBlue,
                shadowOpacity: 0.3,
                shadowRadius: 15,
                elevation: 6,
              }}
              className="rounded-[24px] py-5 mt-6 items-center"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-black text-lg">
                  Registrarse
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/sign-in")}
              className="mt-8 mb-4"
            >
              <Text className="text-center text-slate-500 font-medium">
                ¿Ya tienes cuenta?{" "}
                <Text
                  style={{ color: COLORS.primaryBlue }}
                  className="font-black"
                >
                  Inicia sesión
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
