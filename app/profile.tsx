import { useAuth } from "@/context/auth.context";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import AuthService from "./services/auth.service";

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const router = useRouter();

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    Alert.alert("Cerrar sesión", "¿Estás seguro?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sí, salir",
        style: "destructive",
        onPress: () => {
          signOut();
          router.replace("/sign-in");
        },
      },
    ]);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert("Error", "Rellena ambos campos de contraseña");
      return;
    }

    setLoading(true);
    try {
      await AuthService.changePassword(currentPassword, newPassword);
      Alert.alert("¡Éxito!", "Contraseña actualizada correctamente");
      setCurrentPassword("");
      setNewPassword("");
      setShowPasswordForm(false);
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "Error al cambiar la contraseña";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-6">
        <View className="items-center my-8">
          <View className="bg-blue-100 p-6 rounded-full mb-4">
            <Text className="text-5xl">👤</Text>
          </View>
          <Text className="text-3xl font-bold text-gray-900">Mi Perfil</Text>
          <Text className="text-gray-500">Gestiona tu cuenta</Text>
        </View>

        <View className="space-y-4">
          <TouchableOpacity
            onPress={() => setShowPasswordForm(!showPasswordForm)}
            className="bg-gray-100 p-4 rounded-2xl flex-row justify-between items-center"
          >
            <Text className="text-lg font-semibold text-gray-800">
              Cambiar contraseña
            </Text>
            <Text className="text-blue-600 font-bold">
              {showPasswordForm ? "Cerrar" : "Abrir"}
            </Text>
          </TouchableOpacity>

          {showPasswordForm && (
            <View className="bg-gray-50 p-5 rounded-2xl border border-gray-200 mt-2">
              <Text className="text-gray-600 mb-2 font-medium">
                Contraseña actual
              </Text>
              <TextInput
                secureTextEntry
                className="bg-white p-3 rounded-xl border border-gray-300 mb-4"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="••••••••"
              />

              <Text className="text-gray-600 mb-2 font-medium">
                Nueva contraseña
              </Text>
              <TextInput
                secureTextEntry
                className="bg-white p-3 rounded-xl border border-gray-300 mb-4"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="••••••••"
              />

              <TouchableOpacity
                onPress={handleChangePassword}
                disabled={loading}
                className="bg-blue-600 p-4 rounded-xl items-center"
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-bold">
                    Actualizar Contraseña
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            onPress={handleLogout}
            className="bg-red-50 p-4 rounded-2xl border border-red-100 mt-10"
          >
            <Text className="text-red-600 text-center font-bold text-lg">
              Cerrar Sesión
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
