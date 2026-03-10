# Mesh JavaScript SDK

TypeScript/JavaScript client for the Mesh API. Works in Node.js and browsers.

## Installation

```bash
npm install mesh-javascript
# or
yarn add mesh-javascript
# or
pnpm add mesh-javascript
```

## Usage

```javascript
import { MeshClient } from 'mesh-javascript';

const client = new MeshClient({
  baseUrl: 'https://api.example.com',
  token: session?.access_token, // optional, can set later
});

// Set JWT token when user signs in (Supabase session.access_token)
client.setBearerToken(session.access_token);

// Public endpoints
const health = await client.getHealth();
const user = await client.getUser('user-id');
const listings = await client.listListings({ limit: 20 });
const search = await client.searchListings({ lat: 37.7, lng: -122.4, radiusKm: 10 });

// Authenticated endpoints
const me = await client.createOrGetUser({ email: 'user@example.com' });
const offer = await client.submitOffer('listing-id', 99.99, 'Hi');
const transactions = await client.listTransactionsAsBuyer();
```

## CommonJS

```javascript
const { MeshClient } = require('mesh-javascript');
```
