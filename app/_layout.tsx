import { Tabs } from "expo-router";
import { FocosProvider } from "@/context/FocosContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "@/context/ThemeContext";
import { SafeAreaProvider } from "react-native-safe-area-context";
import FloatingTabBar from "@/components/FloatingTabBar";

function TabsRoot() {
  const { modo } = useTheme();
  return (
    <>
      <StatusBar style={modo === "dark" ? "light" : "dark"} />
      <Tabs
        tabBar={(props) => <FloatingTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="mapa" />
        <Tabs.Screen name="focos" />
        <Tabs.Screen name="configuracoes" />
      </Tabs>
    </>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <FocosProvider>
          <TabsRoot />
        </FocosProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
