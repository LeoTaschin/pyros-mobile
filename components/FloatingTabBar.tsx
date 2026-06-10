import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";

const TABS = [
  { name: "index",         label: "Início",  icon: "home-outline" },
  { name: "mapa",          label: "Mapa",    icon: "map-outline" },
  { name: "focos",         label: "Focos",   icon: "flame-outline" },
  { name: "configuracoes", label: "Config",  icon: "settings-outline" },
] as const;

export default function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { tema } = useTheme();

  return (
    <View style={[s.wrapper, { paddingBottom: insets.bottom + 8 }]}>
      <View style={[s.bar, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
        {TABS.map((tab, index) => {
          const ativo = state.index === index;
          return (
            <TouchableOpacity
              key={tab.name}
              style={[s.item, ativo && { backgroundColor: "rgba(239,68,68,0.12)", borderRadius: 20 }]}
              onPress={() => navigation.navigate(tab.name)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={tab.icon as any}
                size={22}
                color={ativo ? tema.pyrosRed : tema.textMuted}
              />
              <Text style={[s.label, { color: ativo ? tema.pyrosRed : tema.textMuted }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: "5%",
  },
  bar: {
    flexDirection: "row",
    borderRadius: 32,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 16,
  },
  item: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  label: { fontSize: 11, fontWeight: "600" },
});
