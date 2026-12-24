---
title: Read training round events
codex_slug: /contracts/tutorials/interact-read-only
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/contracts/src/FederatedRoundLedger.sol, core/api/src/eth_rpc.rs
surfaces: [SC-abi, CHAIN-rpc-eth]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Find accepted training rounds in a range of blocks, then check a round's current status. These reads use the public testnet and require no signing key.

## 1. Select the ledger

Complete [Find the ledger](/contracts/tutorials/read-a-contract#1-find-the-ledger) in Bash. Keep the same terminal open so `RPC` and `LEDGER` stay set. You will use `cast`, `curl`, and `jq`.

## 2. Set a block range

Query the last 100 blocks up to the executed head. The node can store headers beyond the range available to event queries. If it has no executed head yet, wait for sync and try again.

```bash
TO=$(curl -fsS "$RPC" -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"citrate_executedHead","params":[]}' |
  jq -er 'if .error then error(.error.message) else .result.number | select(test("^0x[0-9a-fA-F]+$")) end')
FROM=$(printf '0x%x' "$((TO > 99 ? TO - 99 : 0))")
```

## 3. Read acceptance events

The ledger emits `RoundAccepted(bytes32 indexed roundId, bytes32 recordDigest)` when a committed round passes its challenge window and someone finalizes it. The first topic identifies the event. The second holds the round ID.

```bash
TOPIC=$(cast keccak 'RoundAccepted(bytes32,bytes32)')
REQUEST=$(jq -cn --arg addr "$LEDGER" --arg from "$FROM" --arg to "$TO" --arg topic "$TOPIC" \
  '{jsonrpc:"2.0",id:1,method:"eth_getLogs",
    params:[{address:$addr,fromBlock:$from,toBlock:$to,topics:[$topic]}]}')
REPLY=$(curl -fsS "$RPC" -H 'content-type: application/json' -d "$REQUEST")
jq 'if .error then error(.error.message) else
  [.result[] | {blockNumber,blockHash,roundId:.topics[1],recordDigest:.data,transactionHash}] end' <<<"$REPLY"
```

An empty array means the filter found no matching events in that range. Try a different range or stop here. If the node reports `-32005`, use a smaller range.

## 4. Confirm a round's status

For a nonempty result, call the contract with the round ID from the first event.

```bash
if ROUND=$(jq -er '.result[0].topics[1] // empty' <<<"$REPLY"); then
  cast call "$LEDGER" 'isAccepted(bytes32)(bool)' "$ROUND" --rpc-url "$RPC"
  cast call "$LEDGER" 'recordDigest(bytes32)(bytes32)' "$ROUND" --rpc-url "$RPC"
fi
```

For an accepted round, expect `true` and the same digest as the event's `recordDigest`. If they differ, repeat the query against the same endpoint and check the [selected chain](/chain/tutorials/read-the-dag). Keep the block hash and transaction hash when indexing events so you can identify records affected by a reorganization.

## Source and verification

[FederatedRoundLedger.sol](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/contracts/src/FederatedRoundLedger.sol) defines the event, `isAccepted`, and `recordDigest`. The [RPC handler](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/core/api/src/eth_rpc.rs) implements `eth_getLogs`. Implemented on testnet 40204.
