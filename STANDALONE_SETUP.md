# Standalone Repository Setup

This document describes how to publish and use mesh-javascript as its own repository.

## Prerequisites

- Node.js 20+

## Development

```bash
npm install
npm run build
```

## Publishing

```bash
npm run build
npm publish --access public
```

Ensure `package.json` has correct `repository` URL before publishing.

## Usage (Consumers)

```bash
npm install mesh-javascript
```

```typescript
import { MeshClient } from 'mesh-javascript';

const client = new MeshClient({
  baseUrl: 'https://api.example.com',
  token: session?.access_token ?? null,
});
```

## Dependencies on Other Repos

- **mesh-core**: All API calls; consumers pass `baseUrl`
