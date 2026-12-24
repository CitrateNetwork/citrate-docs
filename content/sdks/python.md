---
title: Python SDK
codex_slug: /sdks/python
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-python/citrate_sdk/
surfaces: [SDK-PY-client, SDK-PY-managers, SDK-PY-cli]
audited_against_sha: 237b164
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Use `citrate-labs-sdk` to query Citrate from Python scripts and notebooks. Start with the [account quickstart](/sdks/python/tutorials/python-quickstart). For browser apps, React hooks and passkey flows, use the [JavaScript SDK](/sdks/js).

## Install

Use Python 3.10 or later in a virtual environment.

```bash
python -m pip install citrate-labs-sdk
python -m pip show citrate-labs-sdk
```

## Verify the network

SDK 0.9.0 checks the expected genesis with `verify_network()`. Choose a trusted HTTPS endpoint, then check the chain ID and genesis before signing.

```python
from citrate_sdk import CitrateClient

client = CitrateClient(rpc_url="https://rpc.citrate.ai", timeout=15.0)
if client.get_chain_id() != 40204:
    raise RuntimeError("Expected Citrate testnet")
client.verify_network()
```

The timeout is in seconds per request. If verification fails, compare the [node's genesis](/chain/genesis) with the [address book](/chain/addresses). Several networks have used chain ID 40204.

## Client reference

| Method | Result |
|---|---|
| `get_chain_id()` | Numeric chain ID |
| `get_balance(address)` | Latest balance in wei as an integer |
| `get_nonce(address)` | Pending transaction count as an integer |
| `get_model_info(model_id)` | Metadata for a model |
| `list_models(owner=None, limit=100)` | Model records, optionally filtered by owner |
| `deploy_contract(data)` | Contract address, transaction hash and block number from a successful deployment |

Public account reads need only an address. For signed transactions, supply the signer securely at runtime. Keep private keys out of scripts, exported notebooks and command history.

For `deploy_contract`, pass `0x`-prefixed creation bytecode with any encoded constructor arguments appended. The client estimates gas with 20% headroom unless `gas_limit` is specified. The default receipt timeout is 120 seconds. Check the transaction hash before retrying a timed-out deployment.

## Contract managers

Choose the manager for the contract you want to call. Confirm its deployment in the [address book](/chain/addresses) and check that the address has [runtime code](/contracts/reference#check-the-deployment) before sending a transaction.

| Manager | Scope |
|---|---|
| `LearningManager` | Learning pools, cycles and contributions |
| `ClassroomManager` | Classes, invitations and model access |
| `StakingManager` | Deposits and withdrawals |
| `ComputeManager` | Jobs, providers, pools and disputes |
| `TreasuryManager` | Compute credits and treasury balances |
| `FarmingManager` | Scores, distributions and claims |

## Command line

The package installs a `citrate` console command in the Python environment. Use a virtual environment to distinguish it from the [standalone node executable](/operators/run-a-node) of the same name.

```bash
citrate --help
citrate contract --section chain
citrate gateway --help
```

The `contract` command prints the table packaged with the SDK. For network state, query a node with the client.

## Source and verification

[Python client](https://github.com/CitrateNetwork/citrate-sdk-python/blob/237b164/citrate_sdk/client.py), [exports](https://github.com/CitrateNetwork/citrate-sdk-python/blob/237b164/citrate_sdk/__init__.py) and [console commands](https://github.com/CitrateNetwork/citrate-sdk-python/blob/237b164/citrate_sdk/cli.py) in SDK 0.9.0 at `237b164`.
