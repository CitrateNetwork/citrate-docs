---
title: Python SDK
codex_slug: /sdks/python
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-python/citrate_sdk/
surfaces: [SDK-PY-client, SDK-PY-managers, SDK-PY-cli]
audited_against_sha: 869694b
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
---

> **Network status.** Some contracts named on this page are not on the current network. The current network's book lists every contract that exists there ([contract addresses](/chain/addresses)); what this page says about any other contract describes the source code.

The Python client for Citrate, for data and ML teams who already live in Python. It reads account state,
deploys models, runs inference, and drives the economic and education managers against a Citrate node. It
is a secondary client. The canonical, fullest SDK is the JavaScript one at [JavaScript SDK](/sdks/js); read
this page when Python is where your work already is, and expect it to lag.

## What it is

`citrate-labs-sdk` is a thin Python layer over a Citrate node's JSON-RPC. You create one `CitrateClient`,
bound to an RPC endpoint and, for writes, a private key. The client speaks JSON-RPC to the node and exposes
the model, inference, and account methods directly. The economic and education surfaces, learning, staking,
classroom, compute, treasury, and farming, are separate manager classes you construct yourself, passing the
client's RPC callable and the relevant contract addresses.

Two facts about maturity belong up front, because the package states them about itself. The SDK is
non-canonical: its own `pyproject.toml` description and its `NON_CANONICAL.md` say the canonical SDK is the
JavaScript `@citratelabs/sdk`, that features land there first, and that Python may lag by an unbounded amount. And
it is early: the `pyproject.toml` classifier is `Development Status :: 2 - Pre-Alpha`. Treat every surface
here as pre-audit and subject to change. New work should start on the [JavaScript SDK](/sdks/js); reach for
Python when a Python codebase is the reason you are here.

## How to use it

1. Install the package. The distribution is `citrate-labs-sdk`; the import name is `citrate_sdk`.

   ```bash
   pip install citrate-labs-sdk
   ```

2. Point the client at a node. Without a private key the client is read-only, which is all you need for
   balances, nonces, and model listings.

   ```python
   from citrate_sdk import CitrateClient

   client = CitrateClient(rpc_url="https://rpc.example")
   print("chain id:", client.get_chain_id())
   ```

3. Supply a key for writes. Pass it through the environment, never in source. A remote `http://` endpoint
   raises a cleartext-transport warning, because a signed transaction would cross the wire in the clear;
   `localhost` http is allowed silently. Pass `allow_insecure_http=True` only when you mean plaintext to a
   remote host.

   ```python
   import os
   from citrate_sdk import CitrateClient

   client = CitrateClient(
       rpc_url=os.environ["CITRATE_RPC_URL"],
       private_key=os.environ["CITRATE_PRIVATE_KEY"],
   )
   ```

4. Use a manager when you need an economic or education surface. Managers are not attributes of the client;
   you construct them with the client's `_rpc_call` callable and the addresses they act on.

   ```python
   from citrate_sdk import FarmingManager

   farming = FarmingManager(
       client._rpc_call,
       contract_addresses={"farming": "0xFarmingContract"},
   )
   for row in farming.get_leaderboard(count=10):
       print(row)
   ```

The full install-to-inference walkthrough is in [Python quickstart](/sdks/python/tutorials/python-quickstart).

## Reference

The surface below is verified against `citrate-sdk-python` at `869694b`. Distribution name `citrate-labs-sdk`,
version `0.6.1`, `requires-python >= 3.10`. Runtime dependencies, from `pyproject.toml`: `requests~=2.33`,
`cryptography>=48.0.1,<51`, `eth-account~=0.9`, `web3~=7.15`, `numpy~=2.0`, `typing-extensions~=4.0`. Optional
extras: `dev`, `docs`. Configuration reads `CITRATE_RPC_URL`, `CITRATE_CHAIN_ID`, and `CITRATE_PRIVATE_KEY`
in the examples and tests.

### CitrateClient

Source: `citrate_sdk/client.py` (class `CitrateClient`), exported from `citrate_sdk/__init__.py`.

| Method | Signature | Notes |
|---|---|---|
| `__init__` | `(rpc_url="http://localhost:8545", private_key=None, allow_insecure_http=False, timeout=30.0, chain_id=None)` | `client.py`. Read-only without a key. `timeout` is the per-request timeout in seconds; `chain_id` pins the chain every signature is bound to (default 40204). |
| `get_chain_id()` | `-> int` | `eth_chainId`, `client.py`. |
| `get_balance(address)` | `-> int` | wei, `eth_getBalance`, `client.py`. |
| `get_nonce(address)` | `-> int` | pending nonce, `eth_getTransactionCount`, `client.py`. |
| `deploy_model(model_path, config)` | `-> ModelDeployment` | needs a key; hashes, optionally encrypts, uploads to IPFS, deploys via precompile `0x...0100`, `client.py`. |
| `inference(model_id, input_data, encrypted=False, max_gas=1000000, recipient_public_key=None)` | `-> InferenceResult` | precompile `0x...0101`; the encrypted path fails closed without `recipient_public_key`, `client.py`. |
| `get_model_info(model_id)` | `-> Dict` | `citrate_getModel`, raises `ModelNotFoundError`, `client.py`. |
| `list_models(owner=None, limit=100)` | `-> List[Dict]` | `citrate_listModels`, `client.py`. |
| `purchase_model_access(model_id, payment_amount)` | `-> str` | Fails closed: always raises `CitrateError` and moves no funds, because no on-chain access-purchase route exists yet. `client.py`. |

Signing binds `chainId` under EIP-155 (`_eip155_chain_id` in `client.py`) so a signature cannot be replayed
on another network. IPFS upload fails closed rather than fabricating a fallback CID (`_upload_to_ipfs` in `client.py`). A
private key creates a `KeyManager` on `client.key_manager` (`citrate_sdk/crypto.py`), which exposes
`get_address()`, `get_private_key()`, and the ECDH helpers used by encrypted inference.

Model-key threshold sharing uses `KeyManager.encrypt_model_with_key_shares(data, config)`, where `config` is an
`EncryptionConfig` with `threshold_shares`, `total_shares` and one distinct `share_holder_public_keys` entry per
share. Each share is wrapped to its holder and returned for off-chain delivery; `deploy_model` returns them as
`deployment.key_share_envelopes`, and nothing share-related is written on-chain. Holders open their share with
`unwrap_key_share(share_record, owner_public_key)` (the first argument is the whole record from
`key_share_envelopes`, with its `x`, `threshold`, `holder_public_key` and `envelope` fields) and rebuild the key with
`reconstruct_key_from_shares(shares, threshold)`. `threshold_shares=1` requires
`allow_single_holder_recovery=True`. IPFS downloads require `expected_sha256` for content addresses that cannot
verify themselves, unless you pass `verify=False` explicitly.

### Economic and education managers

These are separate classes, not attributes of `CitrateClient`. Each takes the `_rpc_call` callable, an
optional `default_account` (required for writes), `gas_limit`, `gas_price`, and the addresses it acts on.
Most take a `contract_addresses` dict; `StakingManager` and `ClassroomManager` instead take a single
`staking_address` or `classroom_address`. Writes raise `ConfigurationError` when `default_account` is unset;
read methods are `eth_call`-only and need no account. Every write first checks `eth_chainId` against the pinned
chain (40204 by default; pass `chain_id=` to target another Citrate network) and refuses to send on a mismatch.
Unknown `access`, `tier` or `mode` strings raise `ValueError`. A classroom invite is a key pair:
`ClassroomManager.create` (and `rotate_invite_code`) registers the invite key's commitment and returns the invite
secret in `last_invite_code`. Share that secret with students out of band. A student calls
`enroll_with_invite(secret)`, which signs an enrolment proof bound to the student's account, and only the invite
key and that proof go on-chain. `enroll` is deprecated.

| Manager | Source | Selected methods |
|---|---|---|
| `LearningManager` | `learning.py` | `list_pools`, `join_pool`, `leave_pool`, `create_pool`, `get_cycle_status`, `register_for_cycle`, `claim_cycle_reward`, `get_contributions`, `claim_contribution_rewards` |
| `StakingManager` | `learning.py` | `deposit`, `withdraw`, `claim_withdrawal`, `get_info`, `preview_deposit`, `preview_withdraw`, `get_withdrawal` |
| `ClassroomManager` | `learning.py` | `create`, `enroll_with_invite`, `unenroll`, `deploy_model`, `remove_model`, `rotate_invite_code`, `get_classroom`, `can_student_access_model`, `get_student_teacher` |
| `ComputeManager` | `compute.py` | `post_job`, `bid_on_job`, `get_job`, `list_jobs`, `submit_result`, `register_provider`, `get_provider_info`, `heartbeat`, `create_pool`, `join_pool`, `leave_pool`, `get_pools`, `dispute_result`, `get_dispute` |
| `TreasuryManager` | `treasury.py` | `deposit_stablecoin`, `purchase_compute_credits`, `get_credit_balance`, `estimate_calls_remaining`, `get_treasury_value`, `get_epoch_revenue`, `get_current_epoch`, `get_stablecoin_balance`, `get_total_distributed`, `get_credit_price_usd` |
| `FarmingManager` | `farming.py` | `get_my_score`, `get_my_share`, `get_leaderboard`, `claim`, `has_claimed`, `get_distribution_info`, `is_in_snapshot`, `get_claimed_amount` |

All six classes are re-exported from `citrate_sdk/__init__.py`. Shared data types (`LearningPool`,
`CycleStatus`, `ComputeJob`, `ProviderInfo`, `StakingInfo`, and the rest) live in `citrate_sdk/types.py`;
model types (`ModelConfig`, `ModelDeployment`, `InferenceResult`, `ModelType`, `AccessType`) live in
`citrate_sdk/models.py`.

### The citrate console script

`pyproject.toml` declares a console script under `[project.scripts]`, `citrate = "citrate_sdk.cli:main"`,
and it now resolves. `citrate_sdk/cli.py` implements `main()` over the standard-library `argparse`, with four
command groups, each reading the generated federation contract so addresses and endpoints are never hand-typed:

- `citrate contract [--section all|chain|aa|identity|gateway|entitlements]`, print the canonical table.
- `citrate wallet predict (--user-id 0x… | --uuid <uuid>) [--verify]`, the embedded smart-account address;
  `--verify` checks it against the on-chain factory.
- `citrate entitlement capabilities|normalize --tier <tier>`, the canonical capability set for a tier.
- `citrate gateway models|health|chat --model M --message TEXT [--api-key-file PATH]`, the inference gateway.
  The gateway key is read from `$CITRATE_GATEWAY_API_KEY` or `--api-key-file` (a path, or `-` for stdin); it
  is never accepted as a value on `argv`, so it cannot leak through `ps` or shell history (SPY-B-012).

For example, `citrate wallet predict --user-id 0x4242…4242` prints the same address the on-chain factory
deploys. Status for this surface: Implemented (`citrate_sdk/cli.py`).

## Identity, entitlements, and gateway

Beyond the on-chain client, the Python SDK ships the same identity spine, embedded Keyring account, entitlement
capabilities, and inference-gateway client as the JavaScript SDK, at full parity. `citrate_sdk.identity`
covers OIDC PKCE and SIWE sign-in, hardened ID-token verification, and smart-account address prediction that
matches the on-chain factory byte-for-byte; `citrate_sdk.entitlements` is the canonical `normalize_tier` and
capability map; `citrate_sdk.gateway` is an OpenAI-compatible client for `infer.citrate.ai`. These use only
existing dependencies (`cryptography`, `eth_utils`, `requests`). See [identity and the embedded Keyring account](/sdks/identity)
and [entitlements](/sdks/entitlements) for the shared reference; the examples there include Python.

The SDK also ships a memory client for a `citrate-memories` gateway. `MemoryClient` (OIDC REST: recall,
search, neighbors, verify, review, assert) and `ByomMemoryClient` (the bring-your-own-model MCP path), with
`MemoryError`, live in `citrate_sdk/memory.py` and are re-exported from `citrate_sdk/__init__.py`.

## Design rationale

The managers are constructed separately, rather than hung off the client, because each binds to a contract
address that varies by deployment and that the client has no business knowing by default. Passing
`_rpc_call` keeps a single transport and a single signing path while letting a caller wire up only the
surfaces they use. The harder edges, EIP-155 chain binding on every signature and a fail-closed IPFS upload,
are there so a transaction signed for Citrate cannot be replayed elsewhere and so a deploy never reports a
fabricated content hash. The cost of being a secondary client is real: this SDK trails the JavaScript one,
and we say so rather than paper over it.

## Failure modes

- Encrypted inference without `recipient_public_key` fails closed (`inference` in `client.py`). The symmetric key is
  ECDH-wrapped to the recipient and is never shipped in cleartext on public calldata.
- A signed transaction binds `chainId` via EIP-155, so it cannot be replayed on a different network.
- IPFS upload failures propagate; `deploy_model` never invents a fallback CID (`_upload_to_ipfs` in `client.py`).
- A manager write without `default_account` raises `ConfigurationError`. Reads are `eth_call`-only and need
  no account.
- A remote `http://` RPC endpoint raises a cleartext-transport warning. Use `https://`, or set
  `allow_insecure_http=True` only when you intend plaintext to a remote host.
- The `citrate gateway` command refuses a key passed as a plain `argv` value. Supply it through
  `$CITRATE_GATEWAY_API_KEY` or `--api-key-file`, or the command reads no key at all (SPY-B-012).

## Access and canon

Public. This is open SDK reference a developer needs to build on Citrate, so no tier gate applies. No keys,
mnemonics, or private endpoints appear here; private keys are supplied at runtime through `private_key=` or
`CITRATE_PRIVATE_KEY` and must never be committed. The SDK holds no identity data.

## Source and verification

- Source repo: `citrate-sdk-python`.
- Paths: `citrate_sdk/client.py`, `citrate_sdk/learning.py`, `citrate_sdk/compute.py`,
  `citrate_sdk/treasury.py`, `citrate_sdk/farming.py`, `citrate_sdk/crypto.py`, `citrate_sdk/cli.py`,
  `citrate_sdk/memory.py`, `citrate_sdk/identity/`, `citrate_sdk/entitlements.py`, `citrate_sdk/gateway.py`,
  `citrate_sdk/types.py`, `citrate_sdk/models.py`, `citrate_sdk/__init__.py`, `pyproject.toml`, `examples/`,
  `NON_CANONICAL.md`.
- Audited against SHA: `869694b`.
- Status: Implemented, pre-audit, non-canonical (the canonical SDK is the [JavaScript SDK](/sdks/js)). The
  `citrate` console script is Implemented (`citrate_sdk/cli.py`).
