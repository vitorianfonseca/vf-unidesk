// Servidor de demonstração: faz de Supabase em http://localhost:54321, com os
// dados de e2e/demo/fixtures.mjs em memória. Serve para ver a app a funcionar
// sem backend. Nada é gravado em disco: ao reiniciar, volta ao estado inicial.
//
//   npm run demo        (arranca este servidor e a app em http://localhost:8081)

import http from 'node:http';
import { mockSupabase } from './mock-supabase.mjs';

const PORT = Number(process.env.DEMO_API_PORT ?? 54321);
const ORIGIN = `http://localhost:${PORT}`;

// O simulador foi escrito para o Playwright (page.route). Aqui dá-se-lhe uma
// "página" mínima que só guarda o tratador de pedidos, e cada pedido HTTP real
// é-lhe entregue com a mesma forma.
let handler = null;
const fakePage = {
  addInitScript: async () => {},
  routeWebSocket: async () => {},
  route: async (_pattern, fn) => {
    handler = fn;
  },
};
await mockSupabase(fakePage, { supabaseUrl: ORIGIN, signedIn: true });

const server = http.createServer((req, res) => {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', async () => {
    const raw = Buffer.concat(chunks).toString('utf8');
    const route = {
      request: () => ({
        url: () => ORIGIN + req.url,
        method: () => req.method,
        headers: () => req.headers,
        postDataJSON: () => {
          try {
            return raw ? JSON.parse(raw) : {};
          } catch {
            return {};
          }
        },
      }),
      fulfill: ({ status = 200, headers = {}, body = '' }) => {
        res.writeHead(status, headers);
        res.end(body);
      },
      abort: () => res.destroy(),
    };
    try {
      await handler(route);
    } catch (error) {
      res.writeHead(500, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
      res.end(JSON.stringify({ message: String(error) }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`Supabase de demonstração em ${ORIGIN}`);
});
