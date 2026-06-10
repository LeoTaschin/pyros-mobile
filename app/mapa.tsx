import { View, Text, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";
import { useFocos } from "@/context/FocosContext";
import MapboxWebView from "@/components/MapboxWebView";

export default function Mapa() {
  const { tema, modo } = useTheme();
  const { dados } = useFocos();
  const insets = useSafeAreaInsets();

  return (
    <View style={s.container}>
      <MapboxWebView
        focos={dados?.focos ?? []}
        darkMode={modo === "dark"}
      />

      {/* Legenda flutuante */}
      <View style={[s.legenda, { top: insets.top + 12, backgroundColor: tema.bgSurface + "ee", borderColor: tema.border }]}>
        <LegendaItem cor="#DC2626" label="Crítico" />
        <LegendaItem cor="#F59E0B" label="Alerta" />
        <LegendaItem cor="#FACC15" label="Monitor." />
      </View>

      {/* Badge total */}
      {dados && dados.total > 0 && (
        <View style={[s.totalBadge, { top: insets.top + 60, backgroundColor: tema.bgSurface + "ee", borderColor: tema.border }]}>
          <Text style={[s.totalTexto, { color: tema.textPrimary }]}>
            {dados.total} foco(s)
          </Text>
        </View>
      )}
    </View>
  );
}

function LegendaItem({ cor, label }: { cor: string; label: string }) {
  const { tema } = useTheme();
  return (
    <View style={s.legendaItem}>
      <View style={[s.legendaDot, { backgroundColor: cor }]} />
      <Text style={[s.legendaTexto, { color: tema.textSecondary }]}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },

  legenda: {
    position: "absolute",
    left: 16,
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  legendaItem:  { flexDirection: "row", alignItems: "center", gap: 6 },
  legendaDot:   { width: 10, height: 10, borderRadius: 5 },
  legendaTexto: { fontSize: 12, fontWeight: "600" },

  totalBadge: {
    position: "absolute",
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  totalTexto: { fontSize: 12, fontWeight: "700" },
});
