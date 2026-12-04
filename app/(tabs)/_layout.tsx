import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Link, Redirect, Tabs } from "expo-router";
import React from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";

import { useClientOnlyValue } from "@/components/useClientOnlyValue";
import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useAuth } from "@/context/auth.context";
import { useQuery } from "@tanstack/react-query";
import taskService from "@/services/task.service";

function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>["name"];
  color?: string;
}) {
  return <FontAwesome size={28} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { token, isLoading } = useAuth();

  const { data: tasksCountToday, isLoading: isTasksCountLoading } = useQuery({
    queryKey: ["tasksCountToday"],
    queryFn: () => taskService.getToday(),
    refetchInterval: 300000,
    staleTime: 150000,
  });

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!token) {
    return <Redirect href="/sign-in" />;
  }
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: useClientOnlyValue(false, true),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <TabBarIcon
              name="home"
              color={typeof color === "string" ? color : undefined}
            />
          ),
          headerRight: () => (
            <Link href="/profile" asChild>
              <TouchableOpacity activeOpacity={0.7}>
                <FontAwesome
                  name="user-circle"
                  size={25}
                  color={Colors[colorScheme ?? "light"].text}
                  style={{ marginRight: 15 }}
                />
              </TouchableOpacity>
            </Link>
          ),
        }}
      />
      <Tabs.Screen
        name="Agenda"
        options={{
          title: "Agenda",
          tabBarIcon: ({ color }) => (
            <TabBarIcon
              name="calendar"
              color={typeof color === "string" ? color : undefined}
            />
          ),
          headerShown: false,
          tabBarBadge:
            !isTasksCountLoading && tasksCountToday && tasksCountToday.count > 0
              ? tasksCountToday.count
              : undefined,
        }}
      />
      <Tabs.Screen
        name="Chores"
        options={{
          title: "Chores",
          tabBarIcon: ({ color }) => (
            <TabBarIcon
              name="list"
              color={typeof color === "string" ? color : undefined}
            />
          ),
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
