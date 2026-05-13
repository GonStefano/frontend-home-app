import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Trash2, CheckCircle2, User } from "lucide-react-native";

interface TaskCardProps {
  title: string;
  description: string | null;
  date: string | Date;
  userName?: string;
  onDelete?: () => void;
  onComplete?: () => void;
  color?: string
}

export const TaskCard = ({
  title,
  description,
  date,
  userName,
  onDelete,
  onComplete,
  color
}: TaskCardProps) => {
  const formattedTime = new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View className="bg-slate-50 p-5 rounded-3xl mb-4 flex-row justify-between items-center border border-slate-100 shadow-sm">
      <View className="flex-1 pr-2">
        <View className="flex-row items-center flex-wrap">
          <Text className="text-slate-800 font-bold text-lg">{title}</Text>
          <Text className="text-blue-500 font-bold mx-2">·</Text>
          <Text className="text-blue-600 text-xs font-black">{formattedTime}h</Text>
        </View>

        {description && (
          <Text className="text-slate-500 text-xs mt-1" numberOfLines={2}>
            {description}
          </Text>
        )}

        {userName && (
          <View className="flex-row items-center mt-2 opacity-60">
            <User size={12} color="#64748b" />
            <Text className="text-slate-500 text-[10px] font-bold uppercase ml-1">
              {userName}
            </Text>
          </View>
        )}
      </View>

      <View className="flex-row gap-2">
        {onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            className="w-11 h-11 bg-white rounded-2xl items-center justify-center shadow-sm border border-slate-50"
          >
            <Trash2 size={20} color="#fca5a5" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};