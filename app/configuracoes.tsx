import { useEffect, useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/context/ThemeContext";

interface Config {
  nome: string;
  cidade: string;
  raio: string;
}

const CHAVE = "@pyros:config";

export default function Configuracoes() {
  const { tema, modo, alternarTema } = useTheme();
  const [form, setForm] = useState<Config>({ nome: "", cidade: "", raio: "50" });
  const [erros, setErros] = useState<Partial<Config>>({});
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE).then((val) => {
      if (val) setForm(JSON.parse(val));
    });
  }, []);

  function validar(): boolean {
    const e: Partial<Config> = {};
    if (!form.nome.trim()) e.nome = "Nome é obrigatório";
    if (!form.cidade.trim()) e.cidade = "Cidade é obrigatória";
    const raio = Number(form.raio);
    if (!form.raio || isNaN(raio) || raio < 1 || raio > 500)
      e.raio = "Raio deve ser entre 1 e 500 km";
    setErros(e);
    return Object.keys(e).length === 0;
  }

  async function salvar() {
    if (!validar()) return;
    await AsyncStorage.setItem(CHAVE, JSON.stringify(form));
    setSalvo(true);
    setTimeout(() => setSalvo(false), 2500);
  }

  async function limpar() {
    Alert.alert("Limpar dados", "Deseja apagar as configurações salvas?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Limpar", style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem(CHAVE);
          setForm({ nome: "", cidade: "", raio: "50" });
          setErros({});
        },
      },
    ]);
  }

  function set(campo: keyof Config, valor: string) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErros((prev) => ({ ...prev, [campo]: undefined }));
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tema.bgBase }} edges={["top"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={[s.container]}>

          <Text style={[s.titulo, { color: tema.textPrimary }]}>Configurações</Text>

          {/* Toggle de tema */}
          <View style={[s.temaBox, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
            <View style={s.temaInfo}>
              <Ionicons
                name={modo === "dark" ? "moon" : "sunny"}
                size={20}
                color={modo === "dark" ? tema.info : tema.thermal}
              />
              <View>
                <Text style={[s.temaLabel, { color: tema.textPrimary }]}>
                  {modo === "dark" ? "Modo escuro" : "Modo claro"}
                </Text>
                <Text style={[s.temaSub, { color: tema.textMuted }]}>
                  Toque para alternar o tema
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[s.temaToggle, { backgroundColor: modo === "dark" ? tema.info + "22" : tema.thermal + "22" }]}
              onPress={alternarTema}
              activeOpacity={0.7}
            >
              <Ionicons
                name={modo === "dark" ? "sunny-outline" : "moon-outline"}
                size={18}
                color={modo === "dark" ? tema.info : tema.thermal}
              />
            </TouchableOpacity>
          </View>

          {/* Perfil */}
          <Text style={[s.secaoTitulo, { color: tema.textSecondary }]}>Perfil do operador</Text>

          <Campo label="Seu nome" placeholder="Ex: João Silva" value={form.nome} erro={erros.nome} onChangeText={(v) => set("nome", v)} tema={tema} />
          <Campo label="Cidade de referência" placeholder="Ex: São Paulo" value={form.cidade} erro={erros.cidade} onChangeText={(v) => set("cidade", v)} tema={tema} />
          <Campo label="Raio de monitoramento (km)" placeholder="Ex: 50" value={form.raio} erro={erros.raio} onChangeText={(v) => set("raio", v)} keyboardType="numeric" tema={tema} />

          <TouchableOpacity
            style={[s.botaoSalvar, salvo && { backgroundColor: tema.success }]}
            onPress={salvar}
          >
            <Text style={s.botaoTexto}>{salvo ? "✓ Salvo!" : "Salvar configurações"}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.botaoLimpar, { borderColor: tema.border }]} onPress={limpar}>
            <Text style={[s.botaoLimparTexto, { color: tema.textMuted }]}>Limpar dados salvos</Text>
          </TouchableOpacity>

          {/* Sobre */}
          <View style={[s.infoBox, { backgroundColor: tema.bgSurface, borderColor: tema.border }]}>
            <Text style={[s.infoTitulo, { color: tema.textPrimary }]}>Sobre o Pyros Vision</Text>
            <Text style={[s.infoTexto, { color: tema.textMuted }]}>
              Sistema de monitoramento de incêndios via dados de satélite (GOES / MODIS).
              Atualizado a cada 60 segundos.
            </Text>
            <View style={[s.divider, { backgroundColor: tema.border }]} />
            <Text style={[s.infoLabel, { color: tema.textSecondary }]}>Integrantes</Text>
            <Text style={[s.infoTexto, { color: tema.textMuted }]}>Gabriel Galerani — RM 557421</Text>
            <Text style={[s.infoTexto, { color: tema.textMuted }]}>Leonardo Taschin — RM 554583</Text>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Campo({ label, placeholder, value, erro, onChangeText, keyboardType, tema }: {
  label: string; placeholder: string; value: string; erro?: string;
  onChangeText: (v: string) => void; keyboardType?: "default" | "numeric"; tema: any;
}) {
  return (
    <View style={s.campo}>
      <Text style={[s.label, { color: tema.textSecondary }]}>{label}</Text>
      <TextInput
        style={[s.input, { backgroundColor: tema.bgSurface, color: tema.textPrimary, borderColor: erro ? tema.critical : tema.border }]}
        placeholder={placeholder}
        placeholderTextColor={tema.textMuted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType ?? "default"}
      />
      {erro && <Text style={[s.erro, { color: tema.critical }]}>{erro}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  container:    { padding: 20, paddingBottom: 120 },
  titulo:       { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  secaoTitulo:  { fontSize: 12, fontWeight: "700", letterSpacing: 0.8, marginBottom: 12, marginTop: 8 },

  temaBox:      { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 24, gap: 12 },
  temaInfo:     { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  temaLabel:    { fontSize: 15, fontWeight: "600" },
  temaSub:      { fontSize: 12, marginTop: 2 },
  temaToggle:   { padding: 10, borderRadius: 20 },

  campo:   { marginBottom: 16 },
  label:   { fontSize: 13, fontWeight: "600", marginBottom: 6 },
  input:   { borderRadius: 10, borderWidth: 1, padding: 14, fontSize: 15 },
  erro:    { fontSize: 12, marginTop: 4 },

  botaoSalvar:      { backgroundColor: "#EF4444", borderRadius: 10, padding: 16, alignItems: "center", marginTop: 8 },
  botaoTexto:       { color: "#fff", fontWeight: "bold", fontSize: 15 },
  botaoLimpar:      { borderRadius: 10, padding: 14, alignItems: "center", marginTop: 10, borderWidth: 1 },
  botaoLimparTexto: { fontSize: 14 },

  infoBox:   { marginTop: 28, borderRadius: 12, padding: 16, borderWidth: 1 },
  infoTitulo:{ fontWeight: "bold", fontSize: 14, marginBottom: 8 },
  infoTexto: { fontSize: 13, lineHeight: 20 },
  infoLabel: { fontSize: 12, fontWeight: "600", marginBottom: 4 },
  divider:   { height: 1, marginVertical: 12 },
});
