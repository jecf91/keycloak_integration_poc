import { createServer } from 'node:http';
import { withAuth } from '../security/auth-middleware.js';

export const getCurrentUser = withAuth(async (_request, response, user) => {
  response.writeHead(200, {
    'Content-Type': 'application/json',
  });

  response.end(
    JSON.stringify({
      id: user.sub,
      username: user.preferred_username,
      email: user.email,
      firstName: user.given_name,
      lastName: user.family_name,
      roles: user.realm_access?.roles ?? [],
    }),
  );
});
