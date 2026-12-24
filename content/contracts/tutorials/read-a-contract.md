---
title: Read a contract
codex_slug: /contracts/tutorials/read-a-contract
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/contracts/src/FederatedRoundLedger.sol
surfaces: [SC-abi, CHAIN-rpc-eth]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Read the minimum cluster size from `FederatedRoundLedger`, the contract that records federated training rounds. The call needs no account, signature, or gas payment.

Use Bash with `curl`, `jq`, and Foundry's `cast`.

## 1. Find the ledger

Load the [testnet address book](/chain/addresses) and check the endpoint against it.

```bash
export RPC=https://rpc.citrate.ai
BOOK=$(curl -fsSL https://raw.githubusercontent.com/CitrateNetwork/citrate-chain/main/contracts/addresses/40204.json)
LEDGER=$(jq -er '.contracts.FederatedRoundLedger | select(test("^0x[0-9a-fA-F]{40}$"))' <<<"$BOOK")

test "$(cast chain-id --rpc-url "$RPC")" = "$(jq -er '.chainId' <<<"$BOOK")" &&
test "$(cast block 0 --json --rpc-url "$RPC" | jq -er '.hash')" = "$(jq -er '.genesisHash' <<<"$BOOK")" &&
cast code "$LEDGER" --rpc-url "$RPC" | grep -Eq '^0x[0-9a-fA-F]{2,}$' &&
echo "Ledger found on the expected network"
```

Continue only when you see `Ledger found on the expected network`. If the check fails, review the [deployment checks](/contracts/reference#check-the-deployment).

## 2. Read the participant floor

```bash
cast call "$LEDGER" 'MIN_PARTICIPANTS_FLOOR()(uint16)' --rpc-url "$RPC"
```

The result is `3`. A cluster can require more participants. To find its actual threshold, read its rules with `getCluster(bytes32)` using the cluster ID and the [ledger ABI](/contracts/reference#get-the-abi).

## 3. Inspect the same call over JSON-RPC

The function takes no arguments. Its call data consists of a four-byte selector. Generate it with `cast sig` and pass it to `eth_call`.

```bash
SELECTOR=$(cast sig 'MIN_PARTICIPANTS_FLOOR()')
REQUEST=$(jq -cn --arg to "$LEDGER" --arg data "$SELECTOR" \
  '{jsonrpc:"2.0",id:1,method:"eth_call",params:[{to:$to,data:$data},"latest"]}')
curl -fsS "$RPC" -H 'content-type: application/json' -d "$REQUEST" | jq
```

The selector is `0xd490e0d2`. The response contains a 32-byte word ending in `03`. The first command decoded that word as a `uint16`.

If the response contains `error`, check the contract address and function signature. A bare `0x` contains no return value. A numeric zero would occupy the full 32 bytes.

## 4. Check a round

To inspect the result of a specific training round, [find its acceptance event](/contracts/tutorials/interact-read-only) and use the indexed round ID with `isAccepted(bytes32)`.

## Source and verification

[FederatedRoundLedger.sol](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/contracts/src/FederatedRoundLedger.sol) at `bcffc385` defines the participant floor, cluster rules, and round status. Implemented on testnet 40204.
