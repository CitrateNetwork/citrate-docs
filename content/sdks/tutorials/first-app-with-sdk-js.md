---
title: Build your first app with the JS SDK
codex_slug: /sdks/tutorials/first-app-with-sdk-js
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-js/src/client/CitrateClient.ts
surfaces: [SDK-JS-CitrateClient]
audited_against_sha: af36277
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

Build a small command-line app that reads a public account's balance and pending nonce. You need Node.js 20 or newer, npm and a public address. The app requires no signing key and spends no SALT.

## 1. Install the SDK

Build the [unreleased TOK1B candidate](/sdks/js) first. Replace the example path with the tarball you verified.

```bash
mkdir citrate-account && cd citrate-account
npm init -y
npm install --save-exact /path/to/citratelabs-sdk-0.6.0-rc.1.tgz
```

## 2. Read an account

Save this as `account.mjs`. The script accepts a public address as its first argument. It checks the testnet chain ID and genesis, then requests the balance and nonce in parallel.

```javascript
import { CitrateClient } from '@citratelabs/sdk';

const address = process.argv[2];
if (!/^0x[0-9a-fA-F]{40}$/.test(address ?? '')) {
  throw new Error('Pass a public 20-byte address beginning with 0x');
}

const client = new CitrateClient({
  rpcUrl: process.env.CITRATE_RPC_URL || 'https://rpc.citrate.ai',
});
const chainId = await client.getChainId();
if (chainId !== 40204) throw new Error('Expected Citrate testnet');

await client.verifyNetwork();

const [balance, nonce] = await Promise.all([
  client.getBalance(address),
  client.getNonce(address),
]);
console.log(JSON.stringify({ chainId, address, balanceWei: balance.toString(), nonce }, null, 2));
```

## 3. Run it

Copy a public address from Core or the [address book](/chain/addresses). In Bash, run the following commands in the project directory.

```bash
read -r -p "Public address: " ADDRESS
node account.mjs "$ADDRESS"
```

The balance is an integer in wei. JavaScript returns it as a `bigint`, so the script converts it to a decimal string before writing JSON. The nonce includes pending transactions. A zero balance is valid.

To query your own node, run `CITRATE_RPC_URL=http://127.0.0.1:8545 node account.mjs "$ADDRESS"`. If results differ, compare the two nodes' [genesis hashes and sync states](/chain/tutorials/call-citrate-rpc).

## Next steps

For account operations, read about [identity binding](/sdks/identity) and [sponsored PQAccounts](/sdks/bundler).

## Source and verification

See `src/client/CitrateClient.ts` in `@citratelabs/sdk 0.6.0-rc.1`. The [JavaScript SDK guide](/sdks/js#verify-the-network) explains why the genesis check matters.
