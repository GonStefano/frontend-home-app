import { COLORS } from "@/constants/Colors";
import { useAuth } from "@/context/auth.context";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import AuthService from "@/services/auth.service";
import { FamilyService } from "@/services/family.service";

export default function ProfileScreen() {
  const { signOut, user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [familyName, setFamilyName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: families = [], isLoading: familyLoading } = useQuery({
    queryKey: ["family"],
    queryFn: FamilyService.getFamily,
  });

  const currentFamily = families.length > 0 ? families[0] : null;
  const hasFamily = !!currentFamily;

  const { data: members, isLoading: membersLoading } = useQuery({
    queryKey: ["members", currentFamily?.id],
    queryFn: () => FamilyService.getFamilyUsers(currentFamily!.id),
    enabled: !!currentFamily?.id,
  });

  const addMember = useMutation({
    mutationFn: (email: string) => {
      if (!currentFamily?.id)
        throw new Error("No hay una familia seleccionada");
      return FamilyService.addUserToFamily(email, currentFamily.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      setMemberEmail("");
      Toast.show({
        type: "success",
        text1: "¡Éxito!",
        text2: "Miembro invitado correctamente",
      });
    },
    onError: (e: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: e.response?.data?.message || "No se pudo agregar al miembro",
      });
    },
  });

  const createFamily = useMutation({
    mutationFn: (name: string) => FamilyService.createFamily(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["family"] });
      setFamilyName("");
      Toast.show({
        type: "success",
        text1: "¡Familia creada!",
        text2: "Ya puedes empezar a gestionar tus tareas.",
      });
    },
    onError: (e: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo crear la familia",
      });
    },
  });

  const performLogout = () => {
    signOut();
    Toast.show({
      type: "success",
      text1: "Sesión cerrada",
      text2: "Vuelve pronto",
    });
    router.replace("/sign-in");
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      if (window.confirm("¿Estás seguro de que deseas salir?")) {
        performLogout();
      }
      return;
    }

    // La confirmación se mantiene como Alert por seguridad (es una acción crítica)
    Alert.alert("Cerrar sesión", "¿Estás seguro de que deseas salir?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sí, salir",
        style: "destructive",
        onPress: performLogout,
      },
    ]);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Toast.show({
        type: "warning",
        text1: "Campos incompletos",
        text2: "Por favor, rellena ambos campos de contraseña",
      });
      return;
    }

    setLoading(true);
    try {
      await AuthService.changePassword(currentPassword, newPassword);
      Toast.show({
        type: "success",
        text1: "¡Éxito!",
        text2: "Contraseña actualizada correctamente",
      });
      setCurrentPassword("");
      setNewPassword("");
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "Error al cambiar la contraseña";
      Toast.show({
        type: "error",
        text1: "Error",
        text2: msg,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="items-center pt-10 pb-8 bg-white rounded-b-[40px] shadow-sm mb-6">
        <View
          style={{ backgroundColor: COLORS.lightBlue }}
          className="w-24 h-24 rounded-full items-center justify-center mb-4 shadow-md border-4 border-white"
        >
          <Ionicons name="person" size={40} color="white" />
        </View>
        <Text className="text-3xl font-black text-slate-800 tracking-tight">
          {user?.name || "Mi Perfil"}
        </Text>
        <Text className="text-slate-500 font-medium mt-1">
          Gestiona tu cuenta y familia
        </Text>
      </View>

      <View className="px-6 space-y-6">
        <View>
          <Text className="text-xl font-bold text-slate-800 mb-4 ml-2">
            Familia
          </Text>

          {familyLoading ? (
            <ActivityIndicator size="large" color={COLORS.primaryBlue} />
          ) : hasFamily ? (
            <View className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <View className="flex-row items-center mb-4">
                <View
                  style={{ backgroundColor: `${COLORS.teal}20` }}
                  className="p-2 rounded-xl mr-3"
                >
                  <Ionicons name="home" size={24} color={COLORS.teal} />
                </View>
                <Text className="text-xl font-bold text-slate-800">
                  {currentFamily?.name}
                </Text>
              </View>

              <Text className="text-slate-500 font-medium mb-3">
                Agregar nuevo miembro
              </Text>

              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 py-1 mb-4">
                <Ionicons name="mail-outline" size={20} color="#94a3b8" />
                <TextInput
                  placeholder="Email del usuario"
                  value={memberEmail}
                  onChangeText={setMemberEmail}
                  className="flex-1 ml-3 h-12 text-slate-800"
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              <TouchableOpacity
                onPress={() => addMember.mutate(memberEmail)}
                disabled={!memberEmail || addMember.isPending}
                style={{
                  backgroundColor:
                    !memberEmail || addMember.isPending
                      ? "#cbd5e1"
                      : COLORS.primaryBlue,
                }}
                className="py-4 rounded-2xl items-center flex-row justify-center shadow-sm"
              >
                <Ionicons
                  name="person-add"
                  size={20}
                  color="white"
                  className="mr-2"
                />
                <Text className="text-white font-bold text-base ml-2">
                  {addMember.isPending ? "Agregando..." : "Agregar miembro"}
                </Text>
              </TouchableOpacity>
              <View className="mt-6 border-t border-slate-100 pt-6">
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-slate-800 font-bold text-lg">
                    Miembros de la familia
                  </Text>
                  <View className="bg-slate-100 px-3 py-1 rounded-full">
                    <Text className="text-slate-500 text-xs font-bold">
                      {members?.length || 0}{" "}
                      {members?.length === 1 ? "miembro" : "miembros"}
                    </Text>
                  </View>
                </View>

                {membersLoading ? (
                  <ActivityIndicator color={COLORS.primaryBlue} />
                ) : (
                  <View className="gap-y-3">
                    {members?.map(
                      (
                        item: { name: string; email: string },
                        index: number,
                      ) => (
                        <View
                          key={index}
                          className="flex-row items-center bg-slate-50 p-3 rounded-2xl border border-slate-100"
                        >
                          <View
                            style={{ backgroundColor: COLORS.primaryBlue }}
                            className="w-10 h-10 rounded-full items-center justify-center"
                          >
                            <Text className="text-white font-bold text-lg">
                              {item.name
                                ? item.name.charAt(0).toUpperCase()
                                : "?"}
                            </Text>
                          </View>

                          <View className="ml-3 flex-1">
                            <Text className="text-slate-800 font-bold text-sm">
                              {item.name || "Usuario sin nombre"}
                              {item.email === user?.email && (
                                <Text className="text-blue-500 font-medium">
                                  {" "}
                                  (tú)
                                </Text>
                              )}
                            </Text>
                            <Text className="text-slate-500 text-xs">
                              {item.email}
                            </Text>
                          </View>

                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color={COLORS.teal}
                          />
                        </View>
                      ),
                    )}
                  </View>
                )}
              </View>
            </View>
          ) : (
            <View className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <View className="items-center mb-4">
                <View
                  style={{ backgroundColor: `${COLORS.teal}20` }}
                  className="w-16 h-16 rounded-full items-center justify-center mb-3"
                >
                  <Ionicons name="people" size={32} color={COLORS.teal} />
                </View>
                <Text className="text-lg font-bold text-slate-800 text-center">
                  Crear una familia
                </Text>
                <Text className="text-slate-500 text-center mt-1">
                  Introduce un nombre para comenzar a gestionar tareas juntos
                </Text>
              </View>

              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 py-1 mb-4">
                <Ionicons name="text-outline" size={20} color="#94a3b8" />
                <TextInput
                  placeholder="Ej: Familia García"
                  value={familyName}
                  onChangeText={setFamilyName}
                  className="flex-1 ml-3 h-12 text-slate-800"
                />
              </View>

              <TouchableOpacity
                onPress={() => createFamily.mutate(familyName)}
                disabled={!familyName || createFamily.isPending}
                style={{
                  backgroundColor:
                    !familyName || createFamily.isPending
                      ? "#cbd5e1"
                      : COLORS.teal,
                }}
                className="py-4 rounded-2xl items-center shadow-sm"
              >
                <Text className="text-white font-bold text-base">
                  {createFamily.isPending ? "Creando..." : "Crear Familia"}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View className="mt-4">
          <Text className="text-xl font-bold text-slate-800 mb-4 ml-2">
            Seguridad
          </Text>

          <View className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <Text className="text-slate-500 font-medium mb-2">
              Contraseña actual
            </Text>
            <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 py-1 mb-4">
              <Ionicons name="lock-closed-outline" size={20} color="#94a3b8" />
              <TextInput
                secureTextEntry
                className="flex-1 ml-3 h-12 text-slate-800"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="••••••••"
              />
            </View>

            <Text className="text-slate-500 font-medium mb-2">
              Nueva contraseña
            </Text>
            <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 py-1 mb-6">
              <Ionicons name="lock-open-outline" size={20} color="#94a3b8" />
              <TextInput
                secureTextEntry
                className="flex-1 ml-3 h-12 text-slate-800"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="••••••••"
              />
            </View>

            <TouchableOpacity
              onPress={handleChangePassword}
              disabled={loading}
              style={{ backgroundColor: COLORS.primaryBlue }}
              className="py-4 rounded-2xl items-center shadow-sm"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-base">
                  Actualizar Contraseña
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          className="mt-8 py-4 rounded-2xl items-center bg-red-50 border border-red-100 flex-row justify-center"
        >
          <Ionicons
            name="log-out-outline"
            size={22}
            color="#ef4444"
            className="mr-2"
          />
          <Text className="text-red-500 font-bold text-lg ml-2">
            Cerrar Sesión
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
