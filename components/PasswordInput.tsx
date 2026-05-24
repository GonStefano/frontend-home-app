import { COLORS } from "@/constants/Colors";
import { Eye, EyeOff, LucideIcon } from "lucide-react-native";
import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface AuthInputProps {
  label: string;
  icon: LucideIcon;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  isPassword?: boolean;
  keyboardType?: "default" | "email-address";
  autoCapitalize?: "none" | "sentences" | "words";
}

export const AuthInput = ({
  label,
  icon: Icon,
  placeholder,
  value,
  onChangeText,
  isPassword = false,
  keyboardType = "default",
  autoCapitalize = "none",
}: AuthInputProps) => {
  const [show, setShow] = useState(false);

  return (
    <View className="mb-4">
      <Text className="text-slate-700 font-black text-xs uppercase tracking-widest mb-2 ml-1">
        {label}
      </Text>
      <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 py-4 shadow-sm shadow-slate-100">
        <Icon size={20} color={COLORS.primaryBlue} />
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          secureTextEntry={isPassword && !show}
          className="flex-1 ml-3 text-slate-800 font-medium"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          value={value}
          onChangeText={onChangeText}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShow(!show)} activeOpacity={0.7}>
            {show ? (
              <EyeOff size={20} color="#94a3b8" />
            ) : (
              <Eye size={20} color="#94a3b8" />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
