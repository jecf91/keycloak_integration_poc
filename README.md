# VaultApp

**A lightweight authentication POC built with React, TypeScript, Keycloak and Node.js.**

VaultApp is a portfolio project focused on exploring enterprise-style authentication and authorization using OpenID Connect (OIDC), OAuth 2.0 and JWT validation.

The goal is not to build a feature-rich application, but to demonstrate how a frontend application can authenticate users through an Identity Provider and securely communicate with a protected backend API.

## Key objectives

- Integrate Keycloak as an OpenID Connect Identity Provider.
- Implement Authorization Code Flow with PKCE (S256).
- Keep access tokens in memory rather than browser persistent storage.
- Validate JWT signatures and claims on the backend.
- Separate authentication concerns from React components.
- Containerize the application using Docker.

## Architecture

```text
                  Browser
        ┌──────────────────────────┐
        │       React + Vite       │
        │                          │
        │  Keycloak JS             │
        │  Zustand                 │
        │  API Client              │
        └────────────┬─────────────┘
                     │
              Bearer Access Token
                     │
                     ▼
        ┌──────────────────────────┐
        │     Node.js API          │
        │                          │
        │  Native HTTP Server      │
        │  Authentication Guard    │
        │  JWT Validation (jose)   │
        └────────────┬─────────────┘
                     │
                JWKS Validation
                     │
                     ▼
        ┌──────────────────────────┐
        │        Keycloak          │
        │                          │
        │  OpenID Connect          │
        │  Realm                   │
        │  Clients                 │
        │  Signing Keys            │
        └──────────────────────────┘
```

## Technology stack

| Area           | Technology              |
| -------------- | ----------------------- |
| Frontend       | React, TypeScript, Vite |
| Authentication | Keycloak, keycloak-js   |
| Client state   | Zustand                 |
| HTTP           | Native Fetch API        |
| Backend        | Node.js, TypeScript     |
| HTTP server    | Native `node:http`      |
| JWT validation | `jose`                  |
| Infrastructure | Docker, Docker Compose  |
| Web server     | Nginx (planned)         |

## Authentication flow

1. The frontend initializes the Keycloak client.
2. The user authenticates through Keycloak.
3. Keycloak issues an access token using Authorization Code Flow with PKCE S256.
4. The frontend keeps the token in memory.
5. The API client refreshes the token when necessary.
6. Protected requests include the token in the `Authorization: Bearer` header.
7. The backend validates the JWT signature using Keycloak's public JWKS endpoint.
8. The backend verifies the issuer, audience and token expiration.
9. Valid requests reach the protected endpoint.

## Security considerations

### Token storage

Access tokens are kept in memory and are not persisted in `localStorage` or `sessionStorage`.

This reduces token exposure through persistent browser storage, although it does not eliminate the impact of an XSS vulnerability.

### PKCE

The frontend uses Authorization Code Flow with PKCE (S256), avoiding the implicit flow and protecting the authorization code exchange.

### Backend token validation

The backend does not trust decoded JWT payloads.

Tokens are cryptographically verified using Keycloak's JWKS endpoint. The API also validates the expected issuer, audience, expiration and signing algorithm.

### CORS

The API only allows the configured frontend origin.

CORS is treated as a browser access-control mechanism, not as an authentication or authorization mechanism.

### XSS and CSRF

The application avoids persistent browser token storage and does not rely on authentication cookies for API requests.

CSP, safe rendering practices and backend authorization remain important security considerations. PKCE and CORS do not replace XSS protection.

## Project structure

```text
vaultapp/
├── backend/
│   └── src/
│       ├── config/
│       ├── routes/
│       ├── security/
│       └── server.ts
├── src/
│   ├── config/
│   ├── hooks/
│   ├── infra/
│   ├── services/
│   ├── stores/
│   ├── App.tsx
│   └── main.tsx
├── infra/
│   └── keycloak/
├── docs/
│   ├── architecture.md
│   └── adr/
└── docker-compose.yml
```

## Local development

### Prerequisites

- Node.js
- npm
- Docker Desktop
- Docker Compose

### 1. Configure environment variables

Create the local environment files based on the provided example files.

Never commit local environment files or secrets.

### 2. Start Keycloak

Start the Keycloak service using Docker Compose:

```bash
docker compose up -d keycloak
```

The development realm is imported from `infra/keycloak/realm-export.json`.

Keycloak is available at:

`http://localhost:8080`

### 3. Start the backend

```bash
cd backend
npm install
npm run dev
```

The API listens on port `8000`.

### 4. Start the frontend

From the project root:

```bash
npm install
npm run dev
```

The Vite development server listens on port `5173`.

## API endpoints

| Method | Endpoint    | Authentication | Description                              |
| ------ | ----------- | -------------- | ---------------------------------------- |
| GET    | `/health`   | Public         | API health check                         |
| GET    | `/users/me` | Bearer JWT     | Returns the authenticated user's profile |

## Architecture Decision Records

Important architectural decisions are documented in [docs/adr](docs/adr/).

Each ADR captures the context, considered alternatives, decision and consequences behind a technical choice.

## Scope and limitations

VaultApp is an authentication-focused proof of concept.

It intentionally avoids unnecessary business features and infrastructure complexity.

The project is intended to demonstrate authentication integration, JWT validation, separation of concerns and security-aware engineering decisions.

Some production concerns, such as comprehensive authorization policies, observability, rate limiting, automated security testing and production deployment hardening, are outside the current POC scope.

## License

MIT
