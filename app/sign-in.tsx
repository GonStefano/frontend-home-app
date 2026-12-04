import { AuthInput } from "@/components/PasswordInput";
import { COLORS } from "@/constants/Colors";
import { useAuth } from "@/context/auth.context";
import { useRouter } from "expo-router";
import { Lock, LogIn, Mail } from "lucide-react-native";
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
import AuthService from "@/services/auth.service";

const DEMO_EMAIL = "demo@demo.com";
const DEMO_PASSWORD = "Demo12345";

export default function SignInScreen() {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { signIn } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: "warning",
        text1: "Campos incompletos",
        text2: "Por favor, rellena todos los campos para continuar.",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await AuthService.login(email, password);
      await signIn(response.token);

      Toast.show({
        type: "success",
        text1: "¡Bienvenido de nuevo!",
        text2: "Sesión iniciada correctamente.",
      });

      router.replace("/(tabs)");
    } catch (error: any) {
      const mensaje =
        error.response?.data?.message || "Error al conectar con el servidor";

      Toast.show({
        type: "error",
        text1: "Error de inicio de sesión",
        text2: mensaje,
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
          showsVerticalScrollIndicator={false}
          className="px-8 py-6"
        >
        <View className="items-center mb-12">
          <View
            style={{ backgroundColor: `${COLORS.primaryBlue}15` }}
            className="p-6 rounded-[35px] mb-6"
          >
            <LogIn color={COLORS.primaryBlue} size={40} strokeWidth={2.5} />
          </View>
          <Text className="text-4xl font-black text-slate-900 tracking-tighter">
            Bienvenido
          </Text>
          <Text className="text-slate-500 mt-2 text-center font-medium px-4">
            Gestiona tu hogar de forma eficiente y ahorra en tu factura.
          </Text>
        </View>

        <View>
          <AuthInput
            label="Correo electrónico"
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

          <TouchableOpacity
            onPress={() => {
              setEmail(DEMO_EMAIL);
              setPassword(DEMO_PASSWORD);
            }}
            activeOpacity={0.7}
            style={{ backgroundColor: `${COLORS.primaryBlue}10` }}
            className="mt-2 py-2.5 px-4 rounded-2xl items-center"
          >
            <Text
              style={{ color: COLORS.primaryBlue }}
              className="text-xs font-bold text-center"
            >
              Cuenta demo: {DEMO_EMAIL} / {DEMO_PASSWORD}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            style={{
              backgroundColor: loading ? "#cbd5e1" : COLORS.primaryBlue,
              shadowColor: COLORS.primaryBlue,
              shadowOpacity: 0.3,
              shadowRadius: 15,
              elevation: 6,
            }}
            className="rounded-[24px] py-5 mt-8 items-center"
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-black text-lg">Entrar</Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="mt-10 flex-row justify-center">
          <Text className="text-slate-500 font-medium">
            ¿No tienes cuenta?{" "}
          </Text>
          <TouchableOpacity onPress={() => router.push("/sign-up")}>
            <Text style={{ color: COLORS.primaryBlue }} className="font-black">
              Regístrate
            </Text>
          </TouchableOpacity>
        </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
