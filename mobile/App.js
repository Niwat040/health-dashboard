import { ActivityIndicator, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HeartPulse, Home, UserRound, Watch } from "lucide-react-native";
import {
  useFonts,
  Sarabun_400Regular,
  Sarabun_500Medium,
  Sarabun_600SemiBold,
  Sarabun_700Bold
} from "@expo-google-fonts/sarabun";

import { AuthProvider, useAuth } from "./src/context/AuthContext";
import {
  AppPreferencesProvider,
  useAppPreferences
} from "./src/context/AppPreferencesContext";
import { ToastProvider } from "./src/context/ToastContext";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import HomeScreen from "./src/screens/HomeScreen";
import WatchScreen from "./src/screens/WatchScreen";
import HealthScreen from "./src/screens/HealthScreen";
import CareProfileScreen from "./src/screens/CareProfileScreen";
import InAppAlertBanner from "./src/components/InAppAlertBanner";

// ตั้งฟอนต์ Sarabun เป็นค่าเริ่มต้นของ Text และ TextInput ทั้งแอป
if (Text.defaultProps == null) Text.defaultProps = {};
Text.defaultProps.style = [{ fontFamily: "Sarabun_400Regular" }, Text.defaultProps.style];

if (TextInput.defaultProps == null) TextInput.defaultProps = {};
TextInput.defaultProps.style = [
  { fontFamily: "Sarabun_400Regular" },
  TextInput.defaultProps.style
];

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const { colors, isEn } = useAppPreferences();

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: colors.tabActive,
          tabBarInactiveTintColor: colors.tabInactive,
          tabBarStyle: {
            backgroundColor: colors.tabBarBg,
            borderTopColor: colors.border,
            height: 64,
            paddingBottom: 8,
            paddingTop: 6
          },
          tabBarLabelStyle: { fontFamily: "Sarabun_600SemiBold", fontSize: 11 },
          headerStyle: {
            backgroundColor: colors.bg,
            shadowColor: "transparent",
            elevation: 0
          },
          headerTitleStyle: {
            fontFamily: "Sarabun_700Bold",
            color: colors.text,
            fontSize: 18
          }
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: isEn ? "Home" : "หน้าหลัก",
            headerShown: false,
            tabBarIcon: ({ color, size }) => <Home color={color} size={size} />
          }}
        />
        <Tab.Screen
          name="Watch"
          component={WatchScreen}
          options={{
            title: isEn ? "Watch" : "นาฬิกา",
            tabBarIcon: ({ color, size }) => <Watch color={color} size={size} />
          }}
        />
        <Tab.Screen
          name="Health"
          component={HealthScreen}
          options={{
            title: isEn ? "Record" : "บันทึกสุขภาพ",
            tabBarIcon: ({ color, size }) => <HeartPulse color={color} size={size} />
          }}
        />
        <Tab.Screen
          name="CareProfile"
          component={CareProfileScreen}
          options={{
            title: isEn ? "Care & Profile" : "แพทย์ & บัญชี",
            tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} />
          }}
        />
      </Tab.Navigator>
      <InAppAlertBanner />
    </View>
  );
}

function RootNavigator() {
  const { user, loading } = useAuth();
  const { darkMode, colors } = useAppPreferences();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.bg
        }}
      >
        <ActivityIndicator size="large" color={colors.mint} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={darkMode ? "light" : "dark"} />
      <NavigationContainer>
        {user ? (
          <MainTabs />
        ) : (
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Sarabun_400Regular,
    Sarabun_500Medium,
    Sarabun_600SemiBold,
    Sarabun_700Bold
  });

  if (!fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0A110E"
        }}
      >
        <ActivityIndicator size="large" color="#A8E6CF" />
      </View>
    );
  }

  return (
    <AppPreferencesProvider>
      <ToastProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </ToastProvider>
    </AppPreferencesProvider>
  );
}
