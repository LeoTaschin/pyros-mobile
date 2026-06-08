import React, { createContext, useContext, useEffect, useState } from "react";
import { getFocos, type RespostaFocos } from "@/lib/api";

interface FocosContextType {
  dados: RespostaFocos | null;
  loading: boolean;
  erro: string | null;
  atualizar: () => void;
}

const FocosContext = createContext<FocosContextType>({
  dados: null,
  loading: true,
  erro: null,
  atualizar: () => {},
});

export function FocosProvider({ children }: { children: React.ReactNode }) {
  const [dados, setDados] = useState<RespostaFocos | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  async function atualizar() {
    try {
      setErro(null);
      const res = await getFocos();
      setDados(res);
    } catch {
      setErro("Não foi possível carregar os dados.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    atualizar();
    const intervalo = setInterval(atualizar, 60_000);
    return () => clearInterval(intervalo);
  }, []);

  return (
    <FocosContext.Provider value={{ dados, loading, erro, atualizar }}>
      {children}
    </FocosContext.Provider>
  );
}

export function useFocos() {
  return useContext(FocosContext);
}
