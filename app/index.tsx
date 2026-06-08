import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BarChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocos } from "@/context/FocosContext";
import { useTheme } from "@/context/ThemeContext";

const { width } = Dimensions.get("window");

const NIVEL_ICON: Record<string, { icon: string; label: string }> = {
  CRITICO: { icon: "flame",            label: "CRÍTICO" },
  ALERTA:  { icon: "warning",          label: "ALERTA" },
  SEGURO:  { icon: "shield-checkmark", label: "SEGURO" },
};

export default function Dashboard() {
  const { dados, loading, erro, atualizar } = useFocos();
  const { tema, modo } = useTheme();

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
          <ActivityIndicator color={tema.pyrosRed} size="large" />
          <Text style={{ color: tema.textMuted, fontSize: 13 }}>Carregando dados de satélite...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (erro || !dados) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
          <Text style={{ color: tema.nivel.CRITICO.text }}>{erro ?? "Sem dados"}</Text>
          <TouchableOpacity
            onPress={atualizar}
            style={{ borderWidth: 1, borderColor: tema.border, borderRadius: 10, padding: 12, paddingHorizontal: 24 }}
          >
            <Text style={{ color: tema.textSecondary, fontWeight: "600" }}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const nivelCores = tema.nivel[dados.nivel_geral] ?? tema.nivel.SEGURO;
  const nivelInfo  = NIVEL_ICON[dados.nivel_geral] ?? NIVEL_ICON.SEGURO;
  const monitorando = Math.max(dados.total - dados.criticos - dados.alertas, 0);
  const temFocos = dados.total > 0;

  const chartData = {
    labels: ["Crítico", "Alerta", "Monitor."],
    datasets: [{ data: [dados.criticos, dados.alertas, monitorando] }],
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
      <ScrollView
        style={{ flex: 1, backgroundColor: tema.bgBase }}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Banner */}
        <View style={[s.banner, { backgroundColor: nivelCores.bgMuted, borderColor: nivelCores.bg }]}>
          <View style={s.bannerIconRow}>
            <Ionicons name={nivelInfo.icon as any} size={20} color={nivelCores.text} />
            <Text style={[s.bannerLabel, { color: nivelCores.text }]}>Nível de risco geral</Text>
          </View>
          <Text style={[s.bannerNivel, { color: nivelCores.text }]}>{nivelInfo.label}</Text>
          <View style={s.bannerRodape}>
            <Ionicons name="time-outline" size={13} color={tema.textMuted} />
            <Text style={[s.bannerSub, { color: tema.textMuted }]}>Atualizado às {dados.ultima_atualizacao}</Text>
            <TouchableOpacity onPress={atualizar} style={s.btnAtualizar}>
              <Ionicons name="refresh" size={14} color={tema.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Cards */}
        <View style={s.grid}>
          <MetricCard titulo="Total"    valor={dados.total}    cor={tema.textSecondary} bgSurface={tema.bgSurface} border={tema.border} />
          <MetricCard titulo="Críticos" valor={dados.criticos} cor={tema.nivel.CRITICO.bg} bgSurface={tema.bgSurface} border={tema.border} />
          <MetricCard titulo="Alertas"  valor={dados.alertas}  cor={tema.nivel.ALERTA.bg} bgSurface={tema.bgSurface} border={tema.border} />
          <MetricCard titulo="Monitor." valor={monitorando}    cor={tema.nivel.MONITORANDO.bg} bgSurface={tema.bgSurface} border={tema.border} />
        </View>

        {/* Gráfico / empty */}
        <View style={s.secao}>
          <Text style={[s.secaoTitulo, { color: tema.textPrimary }]}>Distribuição por nível</Text>

          {temFocos ? (
            <View style={[s.chartBox, { backgroundColor: tema.bgElevated, borderColor: tema.border }]}>
              <BarChart
                data={chartData}
                width={width - 96}
                height={180}
                yAxisLabel=""
                yAxisSuffix=""
                fromZero
                showValuesOnTopOfBars
                chartConfig={{
                  backgroundColor: tema.bgElevated,
                  backgroundGradientFrom: tema.bgElevated,
                  backgroundGradientTo: tema.bgElevated,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(239,68,68,${opacity})`,
                  labelColor: () => tema.textMuted,
                }}
                style={{ borderRadius: 8 }}
              />
            </View>
          ) : (
            <View style={[s.emptyChart, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
              <Ionicons name="planet-outline" size={40} color={tema.textMuted} />
              <Text style={[s.emptyTitulo, { color: tema.textPrimary }]}>Nenhum foco detectado</Text>
              <Text style={[s.emptySubtitulo, { color: tema.textMuted }]}>
                Satélites em monitoramento. Dados atualizados a cada 60 segundos.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ titulo, valor, cor, bgSurface, border }: {
  titulo: string; valor: number; cor: string; bgSurface: string; border: string;
}) {
  return (
    <View style={s.cardWrap}>
      <View style={[s.card, { backgroundColor: bgSurface, borderColor: border }]}>
        <Text style={[s.cardValor, { color: cor }]}>{valor}</Text>
        <Text style={s.cardTitulo}>{titulo}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  banner:       { margin: 16, borderRadius: 16, padding: 24, borderWidth: 1, gap: 6 },
  bannerIconRow:{ flexDirection: "row", alignItems: "center", gap: 6 },
  bannerLabel:  { fontSize: 13, fontWeight: "600" },
  bannerNivel:  { fontSize: 44, fontWeight: "bold", letterSpacing: 1, marginVertical: 4 },
  bannerRodape: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
  bannerSub:    { fontSize: 12, flex: 1 },
  btnAtualizar: { padding: 4 },

  grid:     { flexDirection: "row", paddingHorizontal: 8 },
  cardWrap: { width: "25%", padding: 4 },
  card:     { borderRadius: 12, padding: 12, alignItems: "center", borderWidth: 1 },
  cardValor:{ fontSize: 24, fontWeight: "bold" },
  cardTitulo:{ color: "#94A3B8", fontSize: 11, marginTop: 4 },

  secao:      { paddingHorizontal: 16, marginTop: 20 },
  secaoTitulo:{ fontWeight: "bold", fontSize: 15, marginBottom: 12 },
  chartBox:   { borderRadius: 12, padding: 16, borderWidth: 1, alignItems: "center" },

  emptyChart:    { borderRadius: 12, borderWidth: 1, padding: 32, alignItems: "center", gap: 10 },
  emptyTitulo:   { fontSize: 16, fontWeight: "bold" },
  emptySubtitulo:{ fontSize: 13, textAlign: "center", lineHeight: 20 },
});
