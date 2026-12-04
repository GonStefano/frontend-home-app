import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "userToken";

/** Read the persisted auth token on native (SecureStore) or web (localStorage). */
export async function getStoredToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

/** Persist the auth token on native (SecureStore) or web (localStorage). */
export async function setStoredToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Ignore storage errors (e.g. private mode restrictions)
    }
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

/** Remove the persisted auth token on native (SecureStore) or web (localStorage). */
export async function deleteStoredToken(): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Ignore storage errors
    }
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
