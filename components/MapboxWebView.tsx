import { useRef, useEffect } from "react";
import { StyleSheet } from "react-native";
import WebView from "react-native-webview";
import type { Foco } from "@/lib/api";

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? "";

const COR_NIVEL: Record<string, string> = {
  CRITICO:     "#DC2626",
  ALERTA:      "#F59E0B",
  MONITORANDO: "#FACC15",
};

interface Props {
  focos: Foco[];
  darkMode?: boolean;
}

export default function MapboxWebView({ focos, darkMode = true }: Props) {
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    const msg = JSON.stringify({ tipo: "focos", focos });
    webViewRef.current?.injectJavaScript(`
      window.receberFocos && window.receberFocos(${msg});
      true;
    `);
  }, [focos]);

  const estilo = darkMode
    ? "mapbox://styles/tascoleo/cmpwycapz000701s00m9y4kbl"
    : "mapbox://styles/tascoleo/cmpwy1n0z005701s5h82vcb81";

  const bgSurface  = darkMode ? "#1E1E1E" : "#FFFFFF";
  const bgBase     = darkMode ? "#020617" : "#F1F5F9";
  const border     = darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const popupBg    = darkMode ? "#1E1E1E" : "#FFFFFF";
  const popupText  = darkMode ? "#F8FAFC" : "#0F172A";
  const popupMuted = darkMode ? "#94A3B8" : "#64748B";

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  <script src="https://api.mapbox.com/mapbox-gl-js/v3.3.0/mapbox-gl.js"></script>
  <link href="https://api.mapbox.com/mapbox-gl-js/v3.3.0/mapbox-gl.css" rel="stylesheet" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; }
    .mapboxgl-ctrl-logo, .mapboxgl-ctrl-attrib { display: none !important; }
    .mapboxgl-ctrl-bottom-right { display: none !important; }
    .mapboxgl-ctrl-top-right { top: 56px !important; right: 16px !important; }
    .mapboxgl-ctrl-group {
      background: ${bgSurface} !important;
      border: 1px solid ${border} !important;
      border-radius: 12px !important;
      overflow: hidden;
      box-shadow: 0 4px 16px rgba(0,0,0,0.3) !important;
    }
    .mapboxgl-ctrl-group button {
      background: ${bgSurface} !important;
      width: 40px !important; height: 40px !important;
    }
    .mapboxgl-ctrl-group button + button { border-top: 1px solid ${border} !important; }
    .mapboxgl-ctrl-group button:hover { background: ${bgBase} !important; }
    .mapboxgl-ctrl-icon { filter: ${darkMode ? "invert(1) brightness(0.7)" : "brightness(0.3)"} !important; }
    .mapboxgl-popup-content {
      background: ${popupBg} !important;
      border: 1px solid ${border} !important;
      border-radius: 12px !important;
      padding: 12px 14px !important;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4) !important;
    }
    .mapboxgl-popup-tip { border-top-color: ${popupBg} !important; border-bottom-color: ${popupBg} !important; }
    .mapboxgl-popup-close-button { color: ${popupMuted} !important; font-size: 18px !important; top: 6px !important; right: 8px !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    mapboxgl.accessToken = "${MAPBOX_TOKEN}";
    const map = new mapboxgl.Map({
      container: "map",
      style: "${estilo}",
      center: [-48.5, -22.5],
      zoom: 5.5,
    });
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

    const marcadores = [];
    function limparMarcadores() { marcadores.forEach(m => m.remove()); marcadores.length = 0; }

    function plotarFocos(focos) {
      limparMarcadores();
      const cores = ${JSON.stringify(COR_NIVEL)};
      focos.forEach(foco => {
        const cor = cores[foco.nivel] || "#94A3B8";
        const el = document.createElement("div");
        el.style.cssText = \`width:14px;height:14px;background:\${cor};border-radius:50%;border:2px solid rgba(255,255,255,0.6);box-shadow:0 0 8px \${cor}88;cursor:pointer;\`;
        const popup = new mapboxgl.Popup({ offset: 14, closeButton: false })
          .setHTML(\`
            <div style="font-family:system-ui">
              <div style="font-weight:700;font-size:13px;margin-bottom:4px;color:${popupText}">\${foco.cidade}</div>
              <div style="font-size:11px;color:\${foco.nivel==='CRITICO'?'#FCA5A5':foco.nivel==='ALERTA'?'#FDE68A':'${popupMuted}'}">\${foco.nivel}</div>
              <div style="font-size:11px;color:${popupMuted}">\${foco.dist_km.toFixed(0)} km · \${foco.satelite}</div>
            </div>
          \`);
        marcadores.push(new mapboxgl.Marker({ element: el }).setLngLat([foco.lon, foco.lat]).setPopup(popup).addTo(map));
      });
    }

    window.receberFocos = function(msg) { plotarFocos(msg.focos || []); };
    map.on("load", () => plotarFocos(${JSON.stringify(focos)}));
  </script>
</body>
</html>`;

  return (
    <WebView
      ref={webViewRef}
      source={{ html }}
      style={s.webview}
      originWhitelist={["*"]}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled={false}
    />
  );
}

const s = StyleSheet.create({ webview: { flex: 1 } });
