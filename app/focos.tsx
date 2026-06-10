import { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocos } from "@/context/FocosContext";
import { useTheme } from "@/context/ThemeContext";
import type { Foco } from "@/lib/api";

type Filtro = "TODOS" | "CRITICO" | "ALERTA" | "MONITORANDO";

const FILTROS: { key: Filtro; label: string }[] = [
  { key: "TODOS",       label: "Todos" },
  { key: "CRITICO",     label: "Crítico" },
  { key: "ALERTA",      label: "Alerta" },
  { key: "MONITORANDO", label: "Monitor." },
];

const NIVEL_ORDEM: Record<string, number> = { CRITICO: 0, ALERTA: 1, MONITORANDO: 2 };

export default function Focos() {
  const { dados, loading, erro } = useFocos();
  const { tema } = useTheme();
  const [filtro, setFiltro] = useState<Filtro>("TODOS");
  const [expandido, setExpandido] = useState<number | null>(null);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color={tema.pyrosRed} />
        </View>
      </SafeAreaView>
    );
  }

  if (erro || !dados) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: tema.nivel.CRITICO.text }}>{erro ?? "Sem dados"}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const lista: Foco[] = (filtro === "TODOS" ? dados.focos : dados.focos.filter((f) => f.nivel === filtro))
    .slice()
    .sort((a, b) => (NIVEL_ORDEM[a.nivel] ?? 9) - (NIVEL_ORDEM[b.nivel] ?? 9) || b.brightness - a.brightness);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
      <View style={{ flex: 1, backgroundColor: tema.bgBase }}>

        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={[s.titulo, { color: tema.textPrimary }]}>Focos de Calor</Text>
            <Text style={[s.subtitulo, { color: tema.textMuted }]}>Ordenado por severidade</Text>
          </View>
          <View style={[s.contadorBadge, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
            <Text style={[s.contadorBadgeTexto, { color: tema.textSecondary }]}>{lista.length}</Text>
          </View>
        </View>

        {/* Filtros roláveis */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filtros}
        >
          {FILTROS.map(({ key, label }) => {
            const ativo = filtro === key;
            const cor = key === "TODOS" ? tema.pyrosRed : tema.nivel[key]?.bg ?? tema.pyrosRed;
            return (
              <TouchableOpacity
                key={key}
                style={[s.chip, { backgroundColor: tema.bgSurface, borderColor: tema.border },
                  ativo && { backgroundColor: cor, borderColor: cor }]}
                onPress={() => setFiltro(key)}
              >
                <Text style={[s.chipTexto, { color: tema.textSecondary }, ativo && { color: "#fff" }]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {lista.length === 0 ? (
          <View style={s.empty}>
            <Ionicons name="planet-outline" size={48} color={tema.textMuted} />
            <Text style={[s.emptyTitulo, { color: tema.textPrimary }]}>Sem focos detectados</Text>
            <Text style={[s.emptySubtitulo, { color: tema.textMuted }]}>
              Nenhum foco de calor encontrado para este filtro no momento.
            </Text>
          </View>
        ) : (
          <FlatList
            data={lista}
            keyExtractor={(_, i) => String(i)}
            contentContainerStyle={{ paddingBottom: 120 }}
            renderItem={({ item, index }) => {
              const nivelCor = tema.nivel[item.nivel];
              return (
                <TouchableOpacity
                  style={[s.item, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}
                  onPress={() => setExpandido(expandido === index ? null : index)}
                  activeOpacity={0.8}
                >
                  <View style={s.itemHeader}>
                    <View style={[s.badge, { backgroundColor: nivelCor.bgMuted }]}>
                      <Text style={[s.badgeTexto, { color: nivelCor.text }]}>{item.nivel}</Text>
                    </View>
                    <Text style={[s.cidade, { color: tema.textPrimary }]} numberOfLines={1}>
                      {item.cidade}
                    </Text>
                    <Text style={[s.dist, { color: tema.textMuted }]}>
                      {item.dist_km.toFixed(0)} km
                    </Text>
                    <Ionicons
                      name={expandido === index ? "chevron-up" : "chevron-down"}
                      size={14}
                      color={tema.textMuted}
                    />
                  </View>

                  {expandido === index && (
                    <View style={[s.detalhe, { borderTopColor: tema.border }]}>
                      <Row label="Latitude"  valor={item.lat.toFixed(4)} tema={tema} />
                      <Row label="Longitude" valor={item.lon.toFixed(4)} tema={tema} />
                      <Row label="Satélite"  valor={item.satelite} tema={tema} />
                      <Row label="Brilho"    valor={`${item.brightness.toFixed(0)} K`} tema={tema} />
                      <Row label="Data"      valor={item.data} tema={tema} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function Row({ label, valor, tema }: { label: string; valor: string; tema: any }) {
  return (
    <View style={s.row}>
      <Text style={[s.rowLabel, { color: tema.textMuted }]}>{label}</Text>
      <Text style={[s.rowValor, { color: tema.textSecondary }]}>{valor}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  header:             { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  titulo:             { fontSize: 20, fontWeight: "bold" },
  subtitulo:          { fontSize: 12, marginTop: 2 },
  contadorBadge:      { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
  contadorBadgeTexto: { fontSize: 14, fontWeight: "700" },

  filtros:  { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip:     { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  chipTexto:{ fontSize: 13, fontWeight: "600" },

  empty:         { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 40 },
  emptyIcon:     { fontSize: 48, marginBottom: 16 },
  emptyTitulo:   { fontSize: 17, fontWeight: "bold", textAlign: "center" },
  emptySubtitulo:{ fontSize: 14, textAlign: "center", marginTop: 8, lineHeight: 20 },

  item:      { marginHorizontal: 16, marginBottom: 8, borderRadius: 12, padding: 14, borderWidth: 1 },
  itemHeader:{ flexDirection: "row", alignItems: "center", gap: 10 },
  badge:     { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeTexto:{ fontSize: 11, fontWeight: "bold" },
  cidade:    { flex: 1, fontSize: 14, fontWeight: "600" },
  dist:      { fontSize: 13 },

  detalhe: { marginTop: 12, gap: 6, paddingTop: 12, borderTopWidth: 1 },
  row:     { flexDirection: "row", justifyContent: "space-between" },
  rowLabel:{ fontSize: 13 },
  rowValor:{ fontSize: 13 },
});
