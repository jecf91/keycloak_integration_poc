import { createServer } from 'node:http';

import { env } from './config/env.js';
import { applyCors } from './security/cors.js';
import { getCurrentUser } from './routes/users.js';

const server = createServer(async (request, response) => {
  const isAllowedOrigin = applyCors(request, response);

  if (!isAllowedOrigin) {
    response.writeHead(403, {
      'Content-Type': 'application/json',
    });

    response.end(
      JSON.stringify({
        error: 'Origin not allowed',
      }),
    );

    return;
  }

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  if (request.method === 'GET' && request.url === '/health') {
    response.writeHead(200, {
      'Content-Type': 'application/json',
    });

    response.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (request.method === 'GET' && request.url === '/users/me') {
    await getCurrentUser(request, response);
    return;
  }

  response.writeHead(404, {
    'Content-Type': 'application/json',
  });

  response.end(
    JSON.stringify({
      error: 'Not Found',
    }),
  );
});

server.listen(env.port, '0.0.0.0', () => {
  console.log(`VaultApp API listening on port ${env.port}`);
});
