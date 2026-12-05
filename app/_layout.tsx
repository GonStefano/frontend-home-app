import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { NativeWindStyleSheet } from "nativewind";
import { useEffect, useState } from "react";
import "react-native-reanimated";

NativeWindStyleSheet.setOutput({
  default: "native",
});

import { toastConfig } from "@/components/Toasts";
import { AuthProvider, useAuth } from "@/context/auth.context";
import { WebPhoneFrameContext } from "@/context/webPhoneFrame.context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient();
export default function RootLayout() {
  const [loaded, error] = useFonts({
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

  if (!loaded) return null;

  return (
    <WebPhoneFrame>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RootLayoutNav />
        </AuthProvider>
      </QueryClientProvider>
    </WebPhoneFrame>
  );
}

/** Center the app inside a mobile-sized frame on desktop browsers for portfolio demos. */
function WebPhoneFrame({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const [mounted, setMounted] = useState(false);
  const [portalHost, setPortalHost] = useState<unknown>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isPhoneFrame = mounted && Platform.OS === "web" && width >= 600;

  useEffect(() => {
    if (!isPhoneFrame) {
      setPortalHost(null);
    }
  }, [isPhoneFrame]);

  if (!isPhoneFrame) {
    return (
      <WebPhoneFrameContext.Provider
        value={{ isPhoneFrame: false, portalHost: null }}
      >
        <View style={{ flex: 1 }}>
          {children}
          <Toast config={toastConfig} />
        </View>
      </WebPhoneFrameContext.Provider>
    );
  }

  const frameHeight = Math.min(860, Math.max(520, height - 48));

  return (
    <WebPhoneFrameContext.Provider value={{ isPhoneFrame: true, portalHost }}>
      <View
        style={{
          flex: 1,
          backgroundColor: "#0f172a",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View
          style={{
            width: 412,
            height: frameHeight,
            backgroundColor: "#ffffff",
            borderRadius: 42,
            borderWidth: 8,
            borderColor: "#1e293b",
            overflow: "hidden",
            position: "relative",
            shadowColor: "#000",
            shadowOpacity: 0.45,
            shadowRadius: 30,
            shadowOffset: { width: 0, height: 18 },
          }}
        >
          {children}
          <View
            ref={setPortalHost}
            pointerEvents="box-none"
            style={[StyleSheet.absoluteFill, { zIndex: 50 }]}
          />
          <View
            pointerEvents="box-none"
            style={[StyleSheet.absoluteFill, { zIndex: 100 }]}
          >
            <Toast config={toastConfig} />
          </View>
        </View>
      </View>
    </WebPhoneFrameContext.Provider>
  );
}

function RootLayoutNav() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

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
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen
          name="sign-up"
          options={{
            headerShown: true,
            title: "Registro",
            headerTitleAlign: "center",
          }}
        />

        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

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
