const BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000";

export interface Foco {
  lat: number;
  lon: number;
  brightness: number;
  nivel: "CRITICO" | "ALERTA" | "MONITORANDO";
  cidade: string;
  dist_km: number;
  satelite: string;
  data: string;
}

export interface RespostaFocos {
  focos: Foco[];
  total: number;
  criticos: number;
  alertas: number;
  nivel_geral: "CRITICO" | "ALERTA" | "SEGURO";
  ultima_atualizacao: string;
}

export async function getFocos(): Promise<RespostaFocos> {
  const res = await fetch(`${BASE}/api/focos`);
  if (!res.ok) throw new Error("Erro ao buscar focos");
  return res.json();
}

export async function getStatus() {
  const res = await fetch(`${BASE}/api/status`);
  if (!res.ok) throw new Error("Erro ao buscar status");
  return res.json();
}
