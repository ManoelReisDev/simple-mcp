# Weather MCP

Servidor MCP para consultar previsões do tempo e alertas meteorológicos nos Estados Unidos a partir de um cliente compatível, como o ChatGPT.

## Ferramentas

| Ferramenta | Descrição | Parâmetros |
|---|---|---|
| `get_forecast` | Consulta a previsão do tempo por coordenadas. | `latitude` e `longitude` (números) |
| `get_alerts` | Consulta alertas meteorológicos ativos por estado. | `state` (sigla do estado, como `CA` ou `NY`) |

## Como usar

Conecte o servidor Weather MCP ao seu cliente MCP. No ChatGPT, selecione o Weather MCP e faça um pedido como este:

> Use a ferramenta `get_forecast` para consultar a previsão de Washington, D.C. com latitude `38.8977` e longitude `-77.0365`. Resuma os próximos períodos em português.

A previsão retorna os períodos, as temperaturas em Fahrenheit e as condições do tempo. Para consultar alertas, peça ao cliente que use `get_alerts` com a sigla do estado desejado.
