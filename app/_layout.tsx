import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  DefaultTheme,
  ThemeProvider
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";

import { useColorScheme } from "@/components/useColorScheme";
import { AuthProvider, useAuth } from "@/context/auth.context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActivityIndicator } from "react-native";
export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);
  const queryClient = new QueryClient();
  if (!loaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </QueryClientProvider>
  );
}

function RootLayoutNav() {
 const { token, isLoading } = useAuth();

  if (isLoading) return <ActivityIndicator size="large" />;

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack
        screenOptions={{
          headerBackTitle: "Atrás",
          headerTintColor: "#1e293b",
          headerTitleStyle: { fontWeight: "bold" },
          headerShadowVisible: false,
        }}
      >
        {/* PANTALLAS DE AUTENTICACIÓN */}
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen 
          name="sign-up" 
          options={{ 
            headerShown: true, 
            title: "Registro",
            headerTitleAlign: "center" 
          }} 
        />

        {/* NAVEGACIÓN PRINCIPAL (TABS) */}
        {/* Forzamos headerShown: false siempre para que no salga el título "(tabs)" */}
        <Stack.Screen 
          name="(tabs)" 
          options={{ headerShown: false }} 
        />

        {/* PANTALLAS FUERA DE TABS */}
        <Stack.Screen
          name="profile"
          options={{
            title: "Mi Perfil",
            headerShown: true,
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
