---
title: Contracts reference
codex_slug: /contracts/reference
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/contracts/addresses/40204.json, contracts/foundry.toml
surfaces: [SC-abi]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Use the [contract address book](/chain/addresses) to find a deployment on Citrate testnet. Each application contract has a name and address in the book's `contracts` table. The `precompiles` table lists functions built into the node.

## Find a contract

For example, `FederatedRoundLedger` records the outcome of each federated training round. These Bash commands use `curl`, `jq`, and Foundry's `cast` to look it up.

```bash
export RPC=https://rpc.citrate.ai
BOOK=$(curl -fsSL https://raw.githubusercontent.com/CitrateNetwork/citrate-chain/main/contracts/addresses/40204.json)
LEDGER=$(jq -er '.contracts.FederatedRoundLedger | select(test("^0x[0-9a-fA-F]{40}$"))' <<<"$BOOK")
printf '%s\n' "$LEDGER"
```

If the lookup returns no address, stop. Choose a name listed in the [current book](/chain/addresses).

## Check the deployment

Check both the chain ID and the genesis hash. Different testnet deployments can use the same chain ID, `40204` (`0x9d0c`).

```bash
test "$(cast chain-id --rpc-url "$RPC")" = "$(jq -er '.chainId' <<<"$BOOK")" &&
test "$(cast block 0 --json --rpc-url "$RPC" | jq -er '.hash')" = "$(jq -er '.genesisHash' <<<"$BOOK")" &&
cast code "$LEDGER" --rpc-url "$RPC" | grep -Eq '^0x[0-9a-fA-F]{2,}$' &&
echo "Ledger found on the expected network"
```

Continue only if the confirmation appears. A nonempty code response establishes that code exists at the address. To verify its implementation, compare the deployed runtime code with the build for the same source, compiler settings, linked libraries, and immutable values.

## Get the ABI

The ABI describes the contract's functions, errors, and events. In a checkout of [citrate-chain](https://github.com/CitrateNetwork/citrate-chain), run the following commands with Foundry installed.

```bash
cd contracts
forge build
jq '.abi' out/FederatedRoundLedger.sol/FederatedRoundLedger.json
```

If you already know a function's signature, `cast` can call it directly. Start with [Read a contract](/contracts/tutorials/read-a-contract) or [Read round events](/contracts/tutorials/interact-read-only).

## Contract families

| Task | Reference |
|---|---|
| Identify a model and its access rules | [Models](/contracts/models) |
| Inspect compute jobs and verification | [Compute](/contracts/compute) |
| Work with accounts, factories, and sponsorship | [Account abstraction](/aa/contracts) |
| Review treasury and staking mechanisms | [Economics](/contracts/economics) |
| Review voting and dispute procedures | [Governance](/contracts/governance) |
| Explore monitoring and attestation | [Security](/contracts/security) |
| Understand HTTP payment authorization | [x402](/contracts/x402) |

## Source and verification

[Address book](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/contracts/addresses/40204.json) and [Foundry settings](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/contracts/foundry.toml) at `bcffc385`. Implemented on testnet 40204.
