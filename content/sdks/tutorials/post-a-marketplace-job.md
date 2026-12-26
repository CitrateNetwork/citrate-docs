---
title: Check marketplace availability before posting a job
codex_slug: /sdks/tutorials/post-a-marketplace-job
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-marketplace/src/index.ts
surfaces: [SDK-MKT-client, SDK-MKT-x402, SDK-MKT-account, SDK-MKT-abi]
audited_against_sha: 64f996b
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

The legacy job contract and pricing oracle are **not on the current network**. Retire the old “post a job” example on TOK1B. This check tells your app which features to hide and confirms code at the published registry and router addresses. It never requests a key or sends a transaction.

## 1. Prepare a client

In a new project run `npm init -y` and follow the [Marketplace SDK install instructions](/sdks/marketplace). Use Node.js 20 or later. Save the following as `availability.mjs`.

```javascript
import { createPublicClient, http } from 'viem';
import {
  ABSENT_ON_THIS_NETWORK, CITRATE_TESTNET_CHAIN_ID, MarketplaceClient, TESTNET_ADDRESSES,
} from '@citratelabs/marketplace-sdk';

const publicClient = createPublicClient({
  transport: http(process.env.CITRATE_RPC_URL || 'https://rpc.citrate.ai'),
});
if (await publicClient.getChainId() !== CITRATE_TESTNET_CHAIN_ID) {
  throw new Error('Unexpected chain ID');
}
const market = new MarketplaceClient({ publicClient });
await market.verifyNetwork();
console.log('Missing bindings', ABSENT_ON_THIS_NETWORK);

for (const [key, address] of Object.entries(TESTNET_ADDRESSES)) {
  if (key !== 'modelRegistry' && key !== 'inferenceRouter') continue;
  if (!address) throw new Error('Missing address for ' + key);
  const code = await publicClient.getBytecode({ address });
  if (!code || code === '0x') throw new Error('Missing runtime code for ' + key);
  console.log(key, address, 'has code');
}
if (!TESTNET_ADDRESSES.pricingOracle || !TESTNET_ADDRESSES.computeMarketplace) {
  console.log('Job pricing and submission disabled');
}
```

## 2. Check the result

Run `node availability.mjs`. Compare the addresses with the [book](/chain/addresses). A successful code check establishes presence only. Verify the runtime against a trusted deployment before relying on its behavior.

On TOK1B the missing keys are `pricingOracle`, `computeMarketplace`, `computePoolTraining` and `bulkComputeGateway`. Keep the quote and submit controls disabled. If the genesis check fails, stop and compare [block zero](/chain/genesis) before changing the endpoint.

## 3. Migrate the app

Remove legacy `estimateCost` → `postJobCalldata` → direct submission from the TOK1B path. Keep ABI encoding and receipt decoding for independent development networks with verified deployments. Paid [gateway](/sdks/inference-gateway) routes are not deployed.

## Source and verification

See `src/contracts.ts`, `src/generated/network.json` and `src/client.ts` in the [marketplace SDK](/sdks/marketplace).
