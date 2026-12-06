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

## Teste local

Use Node.js 24 com npm. Na raiz do projeto, instale as dependências registradas no `package.json`:

```bash
npm install
```

Se estiver montando o `package.json` do zero, instale os pacotes usados pelo projeto:

```bash
npm install @modelcontextprotocol/server@2 @modelcontextprotocol/node@2 zod@4
npm install -D typescript@5 @types/node@24
```

Com os scripts `build` e `start` do projeto configurados, compile e inicie o servidor:

```bash
npm run build && npm start
```

Em outro terminal, abra o [MCP Inspector](https://github.com/modelcontextprotocol/inspector):

```bash
npx @modelcontextprotocol/inspector@latest
```

1. Selecione o transporte **Streamable HTTP** e conecte-se a `http://127.0.0.1:3000/mcp`.
2. Na lista de ferramentas, execute `get_forecast` com `latitude: 38.8977` e `longitude: -77.0365`. A resposta deve trazer os períodos da previsão.
3. Execute `get_alerts` com `state: CA`. A consulta pode retornar uma lista vazia se não houver alertas ativos.

## Acesso pelo ChatGPT com ngrok

1. [Instale o ngrok](https://ngrok.com/download) e copie o authtoken do [painel do ngrok](https://dashboard.ngrok.com/get-started/your-authtoken). Configure o token uma vez:

   ```bash
   ngrok config add-authtoken SEU_AUTHTOKEN
   ```

2. Com o Weather MCP rodando na porta `3000`, abra o túnel em outro terminal:

   ```bash
   ngrok http 3000
   ```

3. Copie a URL HTTPS exibida em `Forwarding` e acrescente `/mcp`. Use essa URL ao cadastrar ou editar o app Weather MCP no ChatGPT. Exemplo:

   ```text
   https://seu-dominio.ngrok-free.app/mcp
   ```

4. Mantenha o servidor e o ngrok em execução enquanto testa. No ChatGPT, selecione o app e faça a consulta de Washington, D.C. da seção **Como usar**.
