---
title: Citrate JavaScript SDK
codex_slug: /sdks/js
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-js/src/{index.ts,client/CitrateClient.ts,aa/,react/hooks.ts}
surfaces: [SDK-JS-CitrateClient, SDK-JS-aa, SDK-JS-react]
audited_against_sha: e8582dd
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-27T00:00:00Z
---

Use the **unreleased `0.6.0-rc.1` candidate** to read TOK1B. The [first app](/sdks/tutorials/first-app-with-sdk-js) checks the network and reads an account without a key.

## Install

Use Node.js 20 or later for chain reads and Node.js 24.7 or later for [dual-signed identity tokens](/sdks/identity). From a clean, reviewed `citrate-sdk-js` candidate checkout, build the package locally.

```bash
npm ci --ignore-scripts
npm run build:publish
npm pack --ignore-scripts
```

In the consuming project, replace the path with the resulting tarball.

```bash
npm install --save-exact /path/to/citratelabs-sdk-0.6.0-rc.1.tgz
npm ls @citratelabs/sdk
```

The SDK and the scoped compatibility package use the same exact version. Release candidates use the `rc` channel when published. Check the version and integrity of both archives before upgrading an existing installation.

## Verify the network

SDK 0.5.0 pins an older genesis. Upgrade before this check. Keep the expected hash enabled even if the chain ID matches.

```javascript
import { CitrateClient } from '@citratelabs/sdk';

const client = new CitrateClient({ rpcUrl: 'https://rpc.citrate.ai' });
const chainId = await client.getChainId();
if (chainId !== 40204) throw new Error('Expected Citrate testnet');
await client.verifyNetwork();
console.log(client.getRpcUrls());
```

Select `CHAIN_IDS.TESTNET` for Citrate. Avoid `MAINNET: 1`, which is Ethereum mainnet's chain id.

Use HTTPS for remote endpoints. To configure failover, pass a nonempty array of URLs as `rpcUrl`. Each endpoint must match the expected network. If verification fails, compare the [genesis hash](/chain/genesis) returned by each node with the [address book](/chain/addresses) before signing.

## Client reference

| Method | Result |
|---|---|
| `getRpcUrls()` | Configured endpoint URLs |
| `getChainId()` | Numeric chain ID |
| `verifyNetwork()` | Resolves after the genesis check or throws on failure |
| `getBalance(address)` | Latest balance in wei as a `bigint` |
| `getNonce(address)` | Pending transaction count as a number |
| `getAddress()` | Signing address, or `undefined` without a signer |
| `getModelInfo(modelId)` | Full model state and nested metadata |
| `listModels(owner?, limit?)` | An array of `ModelSummary`, default limit 100 |

Supply an address explicitly when reading without a signer. Convert balances to strings before JSON serialization. Use the [JSON-RPC reference](/chain/rpc) for raw response formats.

## Models and subscriptions

`listModels(undefined, 10)` sends `[null, 10]`. Each summary exposes `modelId`, `owner`, `name` and a string `version`. Pass the ID to `getModelInfo` for numeric state `version`, `metadata.version`, `accessPolicy`, fees, usage and artifacts. Convert bigint fields to strings before writing JSON.

```javascript
const [first] = await client.listModels(undefined, 10);
if (first) {
  const model = await client.getModelInfo(first.modelId);
  console.log(first.name, model.metadata.version, model.usageStats.totalInferences);
}
```

On a node with WebSockets enabled, use `WebSocketClient.subscribe('newHeads')` or `subscribe('newPendingTransactions')` on a connected client. Listen for `subscription` events and call `unsubscribe(id)` on that connection. Subscribe again after reconnecting. The deprecated named subscription helpers require an older server and explicit `protocol: 'legacy'`.

## Account abstraction

On TOK1B use the [bound PQAccount](/sdks/identity) and an approved hybrid signer. Follow the [bundler and paymaster sequence](/sdks/bundler) to submit an ERC-4337 v0.7 UserOperation. Retire UUID-based Kernel predictions, deployment permits and passkey-only signatures from this flow.

The `aa` namespace includes `deriveMemberAccount(publicKey, cosigner)` for offline prediction and `inspectMemberAccount(chain, publicKey, cosigner)` to check the factory, deployment and configuration. `sendMemberTransfer(services, custody, input)` handles SALT transfers between deployed member accounts with the sender's original configuration. It requires Node.js 24.7+, trusted RPC transports, your own approval and signing integration, and durable pending-operation storage. Check the returned operation with `memberReceipt(bundler, pending)`. Use Core for initial deployment and account changes.

## Deploy contracts and use models

Direct `deployContract`, `deployModel`, `inference` and `batchInference` calls are unavailable on TOK1B. Handle `NOT_ON_THIS_NETWORK` before offering a retry. Model deployment checks the network before uploading to IPFS. A legacy development network needs its own verified genesis and supported contracts. For gateway reads, see [inference gateway](/sdks/inference-gateway).

## React

```javascript
import { useCitrateClient, useModelInfo, useModelList } from '@citratelabs/sdk/react/hooks';
```

Migrate `useModelList` consumers to `ModelSummary[]`. Load details with `useModelInfo` when a user opens a record. Hide deployment and native inference buttons on TOK1B.

## Source and verification

Review `src/client/CitrateClient.ts`, `src/client/WebSocketClient.ts`, `src/aa/` and `src/react/hooks.ts` in the candidate. See the [reviewed source](https://github.com/CitrateNetwork/citrate-sdk-js/tree/e8582dd/src).
