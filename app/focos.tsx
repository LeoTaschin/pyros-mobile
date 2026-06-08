import { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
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

  const lista: Foco[] =
    filtro === "TODOS" ? dados.focos : dados.focos.filter((f) => f.nivel === filtro);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
      <View style={{ flex: 1, backgroundColor: tema.bgBase }}>

        {/* Filtros */}
        <View style={s.filtros}>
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
        </View>

        <Text style={[s.contador, { color: tema.textMuted }]}>{lista.length} foco(s)</Text>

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
  filtros:  { flexDirection: "row", padding: 12, gap: 8 },
  chip:     { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  chipTexto:{ fontSize: 13, fontWeight: "600" },
  contador: { fontSize: 12, paddingHorizontal: 16, marginBottom: 8 },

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
