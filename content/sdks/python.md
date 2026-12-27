---
title: Python SDK
codex_slug: /sdks/python
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-python/citrate_sdk/
surfaces: [SDK-PY-client, SDK-PY-managers, SDK-PY-cli]
audited_against_sha: d050356
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-27T05:50:00Z
---

The **unreleased `citrate-labs-sdk 0.10.0rc1` candidate** targets TOK1B. Start with the [account quickstart](/sdks/python/tutorials/python-quickstart).

## Install

Use Python 3.10 or later in a virtual environment. Build a wheel from a reviewed `citrate-sdk-python` candidate checkout, then install that wheel in your project.

```bash
python -m pip wheel --no-deps --wheel-dir dist .
python -m pip install dist/citrate_labs_sdk-0.10.0rc1-py3-none-any.whl
python -m pip show citrate-labs-sdk
```

### Migrating documentation builds

Remove `[docs]` from `citrate-labs-sdk[docs]` when upgrading. The candidate retires
that extra. Atlas generates the [API reference](/sdks/api-reference) from the SDK
source and CLI help. If your own documentation uses Sphinx, declare it and its
extensions in your documentation project's dependencies.

### Migrating chart scripts

Numeric simulations run without Matplotlib. If your scripts relied on `[dev]` to install it, manage Matplotlib and its image dependencies, including Pillow, in a separate charting environment. Review that environment's lockfile before use. The eight plotting functions load Matplotlib on demand and render PNGs without changing the process-wide plotting backend.

## Verify the network

Version `0.9.0` targets an earlier genesis. Choose a trusted HTTPS endpoint and check both chain ID and block zero.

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
| `network_report()` | Cross-checks the RPC chain ID, block zero and `citrate_nodeIdentity` against the packaged book |

`list_models(limit=10)` sends `[null, 10]`. For details, pass a summary's `model_id` to `get_model_info`. The method returns the inner model object.

## Identity

Configure `citrate_sdk.identity.IdentityClient` with `pq_pin` for first-party sign-in. Pass the verified token set to `MemoryClient(origin, tokens=tokens)` with a trusted HTTPS gateway. Keep the detached `citrate_pq_sig` paired with its ID token. See [identity](/sdks/identity).

With the signed-in user's access token, `pq_account(access_token)` reads the account binding and `starter_salt_status(access_token)` checks eligibility or progress. Neither call deploys an account or claims SALT.

## Contract managers

Check the [address book](/chain/addresses) and [runtime code](/contracts/reference#check-the-deployment) before selecting a manager. A bundled ABI alone gives no deployment guarantee. Handle `NotOnThisNetworkError` by disabling the unavailable action.

Direct deployment and legacy signed writes are unavailable on TOK1B. Remove `deploy_contract` and `deploy_and_verify` from this network's workflow. Use a supported [PQAccount and bundler](/sdks/bundler) for approved writes. A Kernel address prediction cannot replace an identity-bound PQAccount.

## Command line

The Python package installs `citrate` in the virtual environment. Use the explicit path on macOS or Linux to avoid a collision with the [node executable](/operators/run-a-node). On Windows use `.venv\Scripts\citrate.exe`.

```bash
.venv/bin/citrate contract --section chain
.venv/bin/citrate doctor --rpc-url https://rpc.citrate.ai
```

`contract` reads the packaged book offline. `doctor` queries the node and reports its build and sync state. It does not inspect deployed bytecode. The separate Rust CLI exposes `citrate-cli devx contract`.

## Source and verification

Review `citrate_sdk/client.py` and `citrate_sdk/cli.py` in the [candidate source](https://github.com/CitrateNetwork/citrate-sdk-python/tree/d050356/citrate_sdk).
