# Pyros Mobile — Monitoramento de Queimadas

Aplicativo mobile desenvolvido em **React Native + Expo** para monitoramento de focos de incêndio em tempo real, integrado ao ecossistema espacial via dados de satélite NASA FIRMS.

---

## Integrantes

| Nome             | RM      |
|------------------|---------|
| Gabriel Galerani | 557421  |
| Leonardo Taschin | 554583  |
| Gustavo Alves    | 557876  |

---

## Descrição da Solução

O Pyros Mobile permite que operadores de campo monitorem queimadas no estado de São Paulo diretamente pelo celular. Os dados vêm de satélites MODIS/VIIRS (NASA FIRMS) e são processados pelo backend Pyros Vision, exibindo:

- **Dashboard** com indicador circular de risco e gráfico de distribuição por nível
- **Lista de focos** filtrável por nível (Crítico / Alerta / Monitorando)
- **Mapa interativo** com marcadores georreferenciados
- **Configurações** com perfil do operador persistido localmente

---

## Tecnologias e Requisitos Atendidos

| Requisito               | Implementação                                      |
|-------------------------|----------------------------------------------------|
| React Native + Expo     | Expo SDK 56                                        |
| TypeScript              | Tipagem completa                                   |
| Expo Router             | Navegação por arquivos em `app/`                   |
| useState / useEffect    | Em todas as telas                                  |
| Context API             | `FocosContext` (dados globais) + `ThemeContext`    |
| AsyncStorage            | Persistência de tema e perfil do operador          |
| Formulários + validação | Tela de configurações com campos validados         |
| Dashboards e gráficos   | `react-native-chart-kit` (BarChart na home)        |
| Componentização         | `FloatingTabBar`, `MapboxWebView`                  |
| Tema escuro             | Alternância dark/light via ThemeContext            |
| Integração API externa  | NASA FIRMS via backend Pyros Vision                |

---

## Instalação e Execução

### Pré-requisitos

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- App **Expo Go** no celular

### 1. Instalar dependências

```bash
cd pyros-mobile
npm install
```

### 2. Configurar o backend

Edite `.env` na raiz do projeto e defina o endereço da API:

```env
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:8000
```

> Substitua `SEU_IP_LOCAL` pelo IP da máquina rodando o `pyros-vision`.

### 3. Iniciar o app

```bash
npx expo start
```

Escaneie o QR Code com o **Expo Go** ou pressione `i` (iOS Simulator) / `a` (Android Emulator).

---

## Estrutura de Telas

```
app/
├── index.tsx          → Dashboard (indicador de risco + gráfico + focos recentes)
├── focos.tsx          → Lista filtrável de focos
├── mapa.tsx           → Mapa com marcadores georreferenciados
└── configuracoes.tsx  → Perfil do operador + tema dark/light
```

---

## Prints das Telas

> *(adicionar após gravar o vídeo demo)*

---

## Contexto da Global Solution

Tema: **Monitoramento agrícola e prevenção de desastres com dados de satélite**

O aplicativo faz parte do ecossistema Pyros, composto por:
- `pyros-vision` — Backend Python com visão computacional (OpenCV + TFLite)
- `pyros-web` — Dashboard web em Next.js
- `pyros-mobile` — Este aplicativo
