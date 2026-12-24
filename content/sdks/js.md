---
title: Citrate JavaScript SDK
codex_slug: /sdks/js
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-js/src/{index.ts,client/CitrateClient.ts,aa/,react/hooks.ts}
surfaces: [SDK-JS-CitrateClient, SDK-JS-aa, SDK-JS-react]
audited_against_sha: 72571c9
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Use `@citratelabs/sdk` in JavaScript and TypeScript apps to query Citrate, work with passkey accounts and submit signed transactions. The [first app](/sdks/tutorials/first-app-with-sdk-js) reads a balance and nonce without a key.

## Install

Use Node.js 20 or later. To see the version installed in your project, run both commands.

```bash
npm install @citratelabs/sdk
npm ls @citratelabs/sdk
```

## Verify the network

In SDK 0.5.0, `verifyNetwork()` compares the RPC's block zero with the SDK's expected genesis. This matters because several testnets share chain ID 40204.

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
| `getModelInfo(modelId)` | Metadata for one model |
| `listModels(owner?, limit?)` | Models filtered by owner, default limit 100 |

Supply an address explicitly when reading without a signer. Convert balances to strings before JSON serialization. Use the [JSON-RPC reference](/chain/rpc) for raw response formats.

## Account abstraction

Import the `aa` namespace from the package root. Check [account requirements](/aa/passkeys) first. Use a local chain to test a passkey-only account. The signing flow uses these steps.

1. Convert the Citrate user ID with `aa.uuidToUserId`. Use the factory and implementation addresses for the selected network with `aa.predictWalletAddress`.
2. For first use, obtain an enrollment permit from [Citrate Identity](/aa/identity) and construct the deployment data.
3. Encode the account call, read the EntryPoint nonce and assemble the UserOperation. Request [sponsorship](/aa/paymaster) before the user signs the final operation.
4. Submit the signed operation with `aa.BundlerClient` and track its [bundler receipt](/sdks/bundler).

## Deploy contracts and use models

`deployContract({ data })` accepts hex creation bytecode with encoded constructor arguments appended. A signed deployment spends gas. Check the receipt and runtime code as shown in the [deployment guide](/chain/tutorials/deploy-a-contract-with-the-cli).

For model operations, the client exposes `deployModel`, `inference` and `batchInference`. Set `ipfsApiUrl` when the client should upload model bytes to IPFS. With no IPFS endpoint, the content hash identifies the artifact and you must arrange storage separately. Use the [inference gateway](/sdks/inference-gateway) for gateway requests.

## React

Import hooks through the optional React entry point. It exports `useCitrateClient`, `useModelInfo`, `useModelList`, `useModelDeployment` and `useInference`.

```javascript
import { useCitrateClient, useModelInfo } from '@citratelabs/sdk/react/hooks';
```

## Source and verification

[Package exports](https://github.com/CitrateNetwork/citrate-sdk-js/blob/72571c9/src/index.ts), [client](https://github.com/CitrateNetwork/citrate-sdk-js/blob/72571c9/src/client/CitrateClient.ts) and [account helpers](https://github.com/CitrateNetwork/citrate-sdk-js/tree/72571c9/src/aa) in SDK 0.5.0 at `72571c9`.
