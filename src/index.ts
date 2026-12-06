// Abre a porte e recebe requisições
import { createServer as createHttpServer } from "node:http";

// Adapta esse handler para receber os objetos request e response do Node.
import { toNodeHandler } from "@modelcontextprotocol/node";

// É onde você cadastra as ferramentas e Liga o protocolo MCP ao transporte HTTP.
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";

// Validação dos esquemas
import { z } from "zod";

const NWS = new URL("https://api.weather.gov");
const PORT = 3000;

interface AlertsResponse {
  features: Array<{
    properties: {
      event: string;
      areaDesc: string;
      severity: string;
    };
  }>;
}

interface PointResponse {
  properties: {
    forecast: string;
  };
}

interface ForecastResponse {
  properties: {
    periods: Array<{
      name: string;
      temperature: number;
      temperatureUnit: string;
      shortForecast: string;
    }>;
  };
}

async function fetchNws<T>(path: string): Promise<T> {
  const url = new URL(path, NWS);

  if (url.origin !== NWS.origin) {
    throw new Error(`Invalid URL: ${url}`);
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": "weather-mcp-tutorial/1.0",
      Accept: "application/geo+json",
    },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${url}: ${response.status} ${response.statusText}`,
    );
  }
  return (await response.json()) as T;
}

// textResult empacota o retorno no formato MCP
function textResult(text: string) {
  return {
    content: [{ type: "text" as const, text }],
  };
}

// Cadastra as ferramentas
function createWeatherServer() {
  const server = new McpServer({
    name: "weather-mcp",
    version: "1.0.0",
  });

  // Três argunetos:

  /* 
    server.registerTool(
      "nome_da_ferramenta",
      { description, inputSchema, annotations },
      async (argumentos) => {
        // Executa a ferramenta.
    },
  );
  */

  server.registerTool(
    "get_alerts",
    {
      description:
        "Consulta alertas meteorológicos ativos de um estado dos EUA.",
      inputSchema: z.object({
        state: z
          .string()
          .trim()
          .regex(/^[A-Za-z]{2}$/)
          .describe("Sigla do estado americano, como CA ou NY."),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ state }) => {
      const code = state.toUpperCase();
      const { features } = await fetchNws<AlertsResponse>(
        `/alerts/active?area=${code}`,
      );

      if (features.length === 0) {
        return textResult(`Nenhum alerta ativo para ${code}.`);
      }

      const alerts = features.map(
        ({ properties: alert }) =>
          `${alert.event} | ${alert.areaDesc} | Gravidade: ${alert.severity}`,
      );

      return textResult(alerts.join("\n"));
    },
  );

  server.registerTool(
    "get_forecast",
    {
      description: "Consulta a previsão do tempo por coordenadas nos EUA.",
      inputSchema: z.object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ latitude, longitude }) => {
      const point = await fetchNws<PointResponse>(
        `/points/${latitude.toFixed(4)},${longitude.toFixed(4)}`,
      );
      const forecast = await fetchNws<ForecastResponse>(
        point.properties.forecast,
      );

      const periods = forecast.properties.periods
        .slice(0, 6)
        .map(
          (period) =>
            `${period.name}: ${period.temperature} °${period.temperatureUnit} | ${period.shortForecast}`,
        );

      return textResult(periods.join("\n") || "Sem previsão disponível.");
    },
  );

  return server;
}

// Recebe as chamadas em /mcp
const handleMcp = toNodeHandler(createMcpHandler(createWeatherServer));

const httpServer = createHttpServer((request, response) => {
  if (request.url?.split("?")[0] !== "/mcp") {
    response.writeHead(404).end();
    return;
  }

  void handleMcp(request, response);
});

httpServer.listen(PORT, "127.0.0.1", () => {
  console.log(`Weather MCP em http://127.0.0.1:${PORT}/mcp`);
});
