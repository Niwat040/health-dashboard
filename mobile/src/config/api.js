import axios from "axios";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// ใช้ localhost:5000 ร่วมกับคำสั่ง `adb reverse tcp:5000 tcp:5000` บน Android Emulator
// หากทดสอบบนมือถือ Android จริงผ่าน Wi-Fi ให้เปลี่ยนเป็น IP ของคอมพิวเตอร์ เช่น http://192.168.1.50:5000/api
export const API_BASE_URL = "http://localhost:5000/api";

export const TOKEN_KEY = "phd_jwt_token";

export async function getStoredToken() {
  if (Platform.OS === "web") {
    return typeof localStorage !== "undefined"
      ? localStorage.getItem(TOKEN_KEY)
      : null;
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setStoredToken(token) {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(TOKEN_KEY, token);
    }
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function removeStoredToken() {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(TOKEN_KEY);
    }
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000
});

api.interceptors.request.use(async (config) => {
  const token = await getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
