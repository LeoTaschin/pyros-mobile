import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { dark, light, type Theme } from "@/lib/theme";

type Modo = "dark" | "light";

interface ThemeContextType {
  tema: Theme;
  modo: Modo;
  alternarTema: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  tema: dark,
  modo: "dark",
  alternarTema: () => {},
});

const CHAVE = "@pyros:tema";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [modo, setModo] = useState<Modo>("dark");

  useEffect(() => {
    AsyncStorage.getItem(CHAVE).then((val) => {
      if (val === "light" || val === "dark") setModo(val);
    });
  }, []);

  async function alternarTema() {
    const novo: Modo = modo === "dark" ? "light" : "dark";
    setModo(novo);
    await AsyncStorage.setItem(CHAVE, novo);
  }

  return (
    <ThemeContext.Provider value={{ tema: modo === "dark" ? dark : light, modo, alternarTema }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
