import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocos } from "@/context/FocosContext";
import { useTheme } from "@/context/ThemeContext";
import { BarChart } from "react-native-chart-kit";

const { width } = Dimensions.get("window");
const CIRCLE = width * 0.58;

const NIVEL_META: Record<string, { icon: string; label: string; sublabel: string }> = {
  CRITICO: { icon: "flame",            label: "CRÍTICO",  sublabel: "Ação imediata necessária" },
  ALERTA:  { icon: "warning",          label: "ALERTA",   sublabel: "Monitoramento intensivo" },
  SEGURO:  { icon: "shield-checkmark", label: "SEGURO",   sublabel: "Nenhuma ameaça detectada" },
};

export default function Home() {
  const { dados, loading, erro, atualizar } = useFocos();
  const { tema } = useTheme();
  const router = useRouter();

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
        <View style={s.centro}>
          <ActivityIndicator color={tema.pyrosRed} size="large" />
          <Text style={[s.muted, { color: tema.textMuted }]}>Consultando satélites...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (erro || !dados) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
        <View style={s.centro}>
          <Ionicons name="cloud-offline-outline" size={48} color={tema.textMuted} />
          <Text style={[s.muted, { color: tema.textMuted }]}>Sem conexão com o servidor</Text>
          <TouchableOpacity onPress={atualizar}
            style={[s.btnRefresh, { borderColor: tema.border }]}>
            <Text style={{ color: tema.textSecondary, fontWeight: "600" }}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const nivelCores = tema.nivel[dados.nivel_geral] ?? tema.nivel.SEGURO;
  const nivelMeta  = NIVEL_META[dados.nivel_geral] ?? NIVEL_META.SEGURO;
  const monitorando = Math.max(dados.total - dados.criticos - dados.alertas, 0);
  const focosRecentes = dados.focos
    .slice()
    .sort((a, b) => b.brightness - a.brightness)
    .slice(0, 4);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={[s.appName, { color: tema.textPrimary }]}>Pyros Vision</Text>
            <Text style={[s.appSub, { color: tema.textMuted }]}>Monitoramento de queimadas</Text>
          </View>
          <TouchableOpacity onPress={atualizar} style={[s.refreshBtn, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
            <Ionicons name="refresh" size={18} color={tema.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Indicador circular */}
        <View style={s.circleWrap}>
          {/* Anel externo */}
          <View style={[s.ringOuter, { borderColor: nivelCores.bg + "30" }]}>
            <View style={[s.ringInner, { borderColor: nivelCores.bg + "70" }]}>
              <View style={[s.circle, { backgroundColor: nivelCores.bgMuted, borderColor: nivelCores.bg }]}>
                <Ionicons name={nivelMeta.icon as any} size={40} color={nivelCores.text} />
                <Text style={[s.circleNivel, { color: nivelCores.text }]}>{nivelMeta.label}</Text>
                <Text style={[s.circleSub, { color: nivelCores.text + "bb" }]}>{nivelMeta.sublabel}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Métricas em linha */}
        <View style={[s.metricRow, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
          <Metrica titulo="Total" valor={dados.total} cor={tema.textSecondary} corTitulo={tema.textMuted} />
          <View style={[s.separador, { backgroundColor: tema.border }]} />
          <Metrica titulo="Críticos" valor={dados.criticos} cor={tema.nivel.CRITICO.bg} corTitulo={tema.textMuted} />
          <View style={[s.separador, { backgroundColor: tema.border }]} />
          <Metrica titulo="Alertas" valor={dados.alertas} cor={tema.nivel.ALERTA.bg} corTitulo={tema.textMuted} />
          <View style={[s.separador, { backgroundColor: tema.border }]} />
          <Metrica titulo="Monitor." valor={monitorando} cor={tema.nivel.MONITORANDO.bg} corTitulo={tema.textMuted} />
        </View>

        {/* Focos recentes */}
        <View style={s.secao}>
          <View style={s.secaoHeader}>
            <Text style={[s.secaoTitulo, { color: tema.textPrimary }]}>Focos recentes</Text>
            <TouchableOpacity onPress={() => router.push("/focos")}>
              <Text style={[s.verTodos, { color: tema.pyrosRed }]}>Ver todos</Text>
            </TouchableOpacity>
          </View>

          {focosRecentes.length === 0 ? (
            <View style={[s.emptyBox, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
              <Ionicons name="planet-outline" size={32} color={tema.textMuted} />
              <Text style={[s.emptyTexto, { color: tema.textMuted }]}>
                Nenhum foco detectado no momento
              </Text>
            </View>
          ) : (
            focosRecentes.map((foco, i) => {
              const nc = tema.nivel[foco.nivel];
              return (
                <View key={i} style={[s.focoItem, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
                  <View style={[s.focoBadge, { backgroundColor: nc.bgMuted }]}>
                    <Ionicons name="flame" size={14} color={nc.text} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.focoCidade, { color: tema.textPrimary }]}>{foco.cidade}</Text>
                    <Text style={[s.focoDetalhe, { color: tema.textMuted }]}>
                      {foco.dist_km.toFixed(0)} km · {foco.satelite}
                    </Text>
                  </View>
                  <View style={[s.focoNivelBadge, { backgroundColor: nc.bgMuted }]}>
                    <Text style={[s.focoNivelTexto, { color: nc.text }]}>{foco.nivel}</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Gráfico de distribuição por nível */}
        <View style={s.secao}>
          <Text style={[s.secaoTitulo, { color: tema.textPrimary, marginBottom: 12 }]}>
            Distribuição por nível
          </Text>
          <View style={[s.graficoWrap, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
            <BarChart
              data={{
                labels: ["Crítico", "Alerta", "Monitor."],
                datasets: [{ data: [dados.criticos, dados.alertas, monitorando] }],
              }}
              width={width - 56}
              height={180}
              yAxisLabel=""
              yAxisSuffix=""
              fromZero
              showValuesOnTopOfBars
              chartConfig={{
                backgroundGradientFrom: tema.bgSurface,
                backgroundGradientTo: tema.bgSurface,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(220, 60, 40, ${opacity})`,
                labelColor: () => tema.textMuted,
                propsForBackgroundLines: { stroke: tema.border },
                barPercentage: 0.55,
              }}
              style={{ borderRadius: 10 }}
            />
          </View>
        </View>

        {/* Última atualização */}
        <View style={s.rodape}>
          <Ionicons name="time-outline" size={13} color={tema.textMuted} />
          <Text style={[s.muted, { color: tema.textMuted }]}>
            Última atualização: {dados.ultima_atualizacao}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metrica({ titulo, valor, cor, corTitulo }: { titulo: string; valor: number; cor: string; corTitulo: string }) {
  return (
    <View style={s.metrica}>
      <Text style={[s.metricaValor, { color: cor }]}>{valor}</Text>
      <Text style={[s.metricaTitulo, { color: corTitulo }]}>{titulo}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  centro: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },

  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4,
  },
  appName:   { fontSize: 20, fontWeight: "bold" },
  appSub:    { fontSize: 12, marginTop: 2 },
  refreshBtn:{ padding: 10, borderRadius: 12, borderWidth: 1 },

  circleWrap: { alignItems: "center", marginVertical: 24 },
  ringOuter:  {
    width: CIRCLE + 40, height: CIRCLE + 40,
    borderRadius: (CIRCLE + 40) / 2,
    borderWidth: 1, alignItems: "center", justifyContent: "center",
  },
  ringInner:  {
    width: CIRCLE + 16, height: CIRCLE + 16,
    borderRadius: (CIRCLE + 16) / 2,
    borderWidth: 1.5, alignItems: "center", justifyContent: "center",
  },
  circle: {
    width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2,
    borderWidth: 2, alignItems: "center", justifyContent: "center", gap: 6,
  },
  circleNivel: { fontSize: 28, fontWeight: "bold", letterSpacing: 1 },
  circleSub:   { fontSize: 12, textAlign: "center", paddingHorizontal: 20 },

  metricRow: {
    flexDirection: "row", marginHorizontal: 20, borderRadius: 14,
    borderWidth: 1, paddingVertical: 16,
  },
  metrica:       { flex: 1, alignItems: "center" },
  metricaValor:  { fontSize: 22, fontWeight: "bold" },
  metricaTitulo: { fontSize: 11, marginTop: 3 },
  separador:     { width: 1, marginVertical: 4 },

  secao:       { paddingHorizontal: 20, marginTop: 24 },
  secaoHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  secaoTitulo: { fontSize: 16, fontWeight: "bold" },
  verTodos:    { fontSize: 13, fontWeight: "600" },

  emptyBox:  { borderRadius: 12, borderWidth: 1, padding: 28, alignItems: "center", gap: 10 },
  emptyTexto:{ fontSize: 13, textAlign: "center" },

  focoItem: {
    flexDirection: "row", alignItems: "center", gap: 12,
    borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 8,
  },
  focoBadge:      { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  focoCidade:     { fontSize: 14, fontWeight: "600" },
  focoDetalhe:    { fontSize: 12, marginTop: 2 },
  focoNivelBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  focoNivelTexto: { fontSize: 11, fontWeight: "bold" },

  graficoWrap: { borderRadius: 12, borderWidth: 1, padding: 8, alignItems: "center" },

  rodape: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, marginTop: 20 },
  muted:  { fontSize: 12 },
  btnRefresh: { borderWidth: 1, borderRadius: 10, padding: 12, paddingHorizontal: 24, marginTop: 8 },
});
