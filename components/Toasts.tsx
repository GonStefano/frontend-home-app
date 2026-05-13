import { COLORS } from "@/constants/Colors";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import { ToastConfig } from "react-native-toast-message";

export const toastConfig: ToastConfig = {
  success: ({ text1, text2 }) => (
    <View
      style={{ borderLeftColor: COLORS.teal }}
      className="w-[90%] bg-white p-4 rounded-2xl flex-row items-center border-l-4 shadow-lg shadow-slate-200"
    >
      <CheckCircle2 size={24} color={COLORS.teal} />
      <View className="ml-3 flex-1">
        <Text className="text-slate-900 font-black text-sm">{text1}</Text>
        {text2 && (
          <Text className="text-slate-500 font-medium text-xs mt-0.5">
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),

  error: ({ text1, text2 }) => (
    <View
      style={{ borderLeftColor: COLORS.primaryBlue }} // Usamos tu azul primario para errores sutiles o puedes usar un rojo
      className="w-[90%] bg-white p-4 rounded-2xl flex-row items-center border-l-4 shadow-lg shadow-slate-200"
    >
      <XCircle size={24} color={COLORS.primaryBlue} />
      <View className="ml-3 flex-1">
        <Text className="text-slate-900 font-black text-sm">{text1}</Text>
        {text2 && (
          <Text className="text-slate-500 font-medium text-xs mt-0.5">
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),

  warning: ({ text1, text2 }) => (
    <View
      style={{ borderLeftColor: COLORS.warning }}
      className="w-[90%] bg-white p-4 rounded-2xl flex-row items-center border-l-4 shadow-lg shadow-slate-200"
    >
      <AlertTriangle size={24} color={COLORS.warning} />
      <View className="ml-3 flex-1">
        <Text className="text-slate-900 font-black text-sm">{text1}</Text>
        {text2 && (
          <Text className="text-slate-500 font-medium text-xs mt-0.5">
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),
};
