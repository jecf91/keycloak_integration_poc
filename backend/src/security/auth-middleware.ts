import type { IncomingMessage, ServerResponse } from 'node:http';

import { verifyAccessToken, type AuthenticatedUser } from './jwt.js';

type AuthenticatedHandler = (
  request: IncomingMessage,
  response: ServerResponse,
  user: AuthenticatedUser,
) => void | Promise<void>;

function unauthorized(response: ServerResponse): void {
  response.writeHead(401, {
    'Content-Type': 'application/json',
    'WWW-Authenticate': 'Bearer',
  });

  response.end(
    JSON.stringify({
      error: 'Unauthorized',
    }),
  );
}

export function withAuth(handler: AuthenticatedHandler) {
  return async (
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> => {
    const authorization = request.headers.authorization;

    if (!authorization) {
      unauthorized(response);
      return;
    }

    const [scheme, token, ...extra] = authorization.split(' ');

    if (scheme?.toLowerCase() !== 'bearer' || !token || extra.length > 0) {
      unauthorized(response);
      return;
    }

    try {
      const user = await verifyAccessToken(token);

      await handler(request, response, user);
    } catch {
      unauthorized(response);
    }
  };
}
