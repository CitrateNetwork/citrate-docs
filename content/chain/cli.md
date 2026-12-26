---
title: The citrate-cli command-line tool
codex_slug: /chain/cli
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/cli/src/{main.rs,config.rs,commands/}
surfaces: [CHAIN-cli-citrate, CHAIN-cli-advanced]
audited_against_sha: 8588781c
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

Use `citrate-cli` to inspect a node, read contracts, manage development accounts and check TOK1B compatibility. Reading public chain state requires no account.

## Install from source

Build the CLI candidate from revision `8588781c` in the [Citrate Chain checkout](https://github.com/CitrateNetwork/citrate-chain) with the repository's Rust toolchain. Add its directory to your current shell. The [Python package](/sdks/python) installs a separate `citrate` command.

```bash
cargo build --locked --release -p citrate-cli
export PATH="$PWD/target/release:$PATH"
citrate-cli --help
```

## Choose a node

```bash
export CITRATE_RPC=https://rpc.citrate.ai
citrate-cli network doctor
citrate-cli network status
citrate-cli network block latest
citrate-cli network dag-stats
```

Use `--rpc URL` for a single command. To inspect a local node, run `citrate-cli --rpc http://127.0.0.1:8545 network status`.

The CLI reads `~/.citrate/config.json` by default. Select another file with `--config PATH` or `CITRATE_CONFIG`. On a new installation, `citrate-cli init` creates the configuration and keystore directory. Its default endpoint is `http://localhost:8545`.

## Verify TOK1B

`network doctor` compares the chain ID, genesis and `citrate_nodeIdentity` against the compiled [address book](/chain/addresses) and federation metadata. It checks for code at `PQAccount`, `PQAccountFactory`, `EntryPoint` and `Paymaster`. It exits unsuccessfully on mismatch, missing code or an unsynced node. Code presence alone cannot verify contract behavior or service availability.

```bash
citrate-cli devx contract --section aa
citrate-cli devx contract --section precompiles
```

These two commands print the bundled tables offline. Use `network status` for another network. Retire `devx predict-address` for TOK1B. A [member account](/aa/contracts) depends on the original key configuration and salt.

## Read network state

| Command after `citrate-cli` | What to check |
|---|---|
| `network status` | Network ID, height, sync and network identity |
| `network block latest` | Latest block hash and parents |
| `network dag-stats` | Tip set and DAG statistics |
| `network sync` | Sync progress |
| `network peers` | Peer count |
| `network gas-price` | Gas price |
| `network transaction HASH` | Transaction details and receipt when available |

For the fields behind these commands, see the [JSON-RPC reference](/chain/rpc).

## Work with accounts

```bash
citrate-cli account list
read -r -p "Public account address: " ACCOUNT
citrate-cli account balance "$ACCOUNT"
```

Creating a CLI account does not enroll a member. For a separate development chain, `citrate-cli account create` prompts for a password. Keep a backup of its encrypted keystore. The default directory is `~/.citrate/keystore`. To import an existing account, use the hidden prompt in `citrate-cli account import`. Keep secrets out of shell arguments and command history.

## Work with contracts

| Command after `citrate-cli contract` | Effect |
|---|---|
| `code ADDRESS` | Retrieve runtime bytecode |
| `read ADDRESS 'method()'` | Simulate a call with `eth_call` |
| `deploy FILE --account ADDRESS --allow-foreign-chain` | Create a contract on a separate development network only |
| `call CONTRACT 'method(uint256)' --args '[1]' --account ADDRESS --allow-foreign-chain` | Send a call on a separate development network only |

For `read` and `call`, pass arguments as a JSON array in signature order. The encoder accepts addresses, booleans, `bytes32` and unsigned integers in eight-bit increments up to `uint256`. For deployment, append ABI-encoded constructor arguments to the creation bytecode before submitting the file.

## Migrate existing scripts

Chain 40204 rejects the CLI's direct `account send`, `contract deploy`, `contract call` and governance writes. The CLI stops before loading a signing key. `--allow-foreign-chain` cannot override the testnet restriction. For supported sponsored actions, [review and approve the operation in Core](/core/approvals). For contract development use a [separate development network](/chain/tutorials/deploy-a-contract-with-the-cli).

| Old command or option | Replacement |
|---|---|
| `model list --model-type` | `model list --limit 10`, optionally with `--owner ADDRESS` |
| `advanced model-stats` | `model info MODEL_ID` for cumulative usage |
| `model verify` | No corresponding proof verification method |
| `model deploy`, `model update`, `wizard model-deploy` | Authenticated node operator tooling |
| `advanced benchmark`, `advanced stress-test` | `advanced monitor --count 1 --dag --mempool` for read-only metrics |

Retired commands return migration errors. `advanced topology` reports the node's own connections. `model inference` sends the input to the selected RPC for a synchronous preview. Only send data the endpoint is trusted to receive.

## Source and verification

Review the [CLI commands](https://github.com/CitrateNetwork/citrate-chain/tree/8588781c/cli/src/commands) and [local signer](https://github.com/CitrateNetwork/citrate-chain/blob/8588781c/cli/src/commands/signer.rs) at `8588781c`.
