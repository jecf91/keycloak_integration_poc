import type { IncomingMessage, ServerResponse } from 'node:http';
import { env } from '../config/env.js';

export function applyCors(
  request: IncomingMessage,
  response: ServerResponse,
): boolean {
  const origin = request.headers.origin;

  if (origin && origin !== env.frontendOrigin) {
    return false;
  }

  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
  }

  response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  response.setHeader(
    'Access-Control-Allow-Headers',
    'Authorization, Content-Type',
  );

  response.setHeader('Access-Control-Max-Age', '86400');

  return true;
}
