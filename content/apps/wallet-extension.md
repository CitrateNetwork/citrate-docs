---
title: The Citrate Keyring extension
codex_slug: /apps/wallet-extension
tier: public
org_scope: ~
source_kind: authored
source: citrate-wallet-extension/manifest.json, js/, popup/
surfaces: [APP-wallet-ext]
audited_against_sha: a2c7eb1
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

The Citrate Keyring browser extension holds a local key account, connects approved pages to a Citrate node and asks for confirmation before signing. It supports Chrome, Edge and Brave.

## What it is

The Manifest V3 service worker holds the encrypted key. Pages interact through the `window.ethereum` provider. A site must request permission to see the account. Connection permission alone cannot authorize a signature.

## TOK1B account limits

The extension checks the connected node's chain ID and [block zero](/chain/genesis). On TOK1B a plain key account cannot send or receive SALT. The only direct calls the network allows from that account are zero-value, zero-fee calls to the PQAccount factory or EntryPoint. The factory call must be the sender's first transaction.

The extension's legacy Kernel link and sponsored send are not on the current network. A browser account is separate from a [hybrid member account](/aa/contracts). For supported member transfers, use [Citrate Core](/core/getting-started) or review the [JavaScript SDK requirements](/sdks/js).

## How to use it

1. Follow [the extension installation guide](/apps/tutorials/install-the-wallet-extension).
2. On a trusted page, review its connection request. A page can discover the provider through EIP-6963 or `window.ethereum` and request `eth_requestAccounts`.
3. Check the [network](/chain/genesis) before using an address. For message signing, review the origin and complete message. Decline unexpected requests. An approval cannot override the network's account limits.

## Reference

The surfaces below are read from the extension source at the SHA noted in the last section.

| Surface | What it does | Source |
|---|---|---|
| Background service worker | Holds keys, signs, gates approvals, forwards RPC | `js/background.js` |
| Page provider, MAIN world | Defines `window.ethereum` and `window.citrate`, announces over EIP-6963 | `js/provider.js` |
| Content relay, ISOLATED world | Validates and relays page requests across the trust boundary | `js/content.js` |
| Account abstraction helpers | Checks whether the legacy Kernel contracts exist | `js/aa.js` |
| Popup | Account view, network availability and settings | `popup/index.html`, `popup/js/app.js` |
| Connect window | Per-origin connection approval | `popup/connect.html`, `popup/js/connect.js` |
| Confirm window | Per-action approval, fails closed on timeout | `popup/confirm-tx.html`, `popup/js/confirm-tx.js` |

Manifest V3 permissions, from `manifest.json`:

| Permission | Why it is requested |
|---|---|
| `storage` | Store the encrypted account and settings in `chrome.storage.local` |
| `activeTab` | Interact with the page the user is on |
| `identity` | Run the Citrate Keyring identity sign-in through `chrome.identity.launchWebAuthFlow` |
| `alarms` | Drive the service-worker lock and session timers |

Content scripts inject only on `https://*/*`, `http://localhost/*`, and `http://127.0.0.1/*`, so the
provider never appears on `chrome://` pages or `file://` URLs. The content security policy `connect-src`
limits the worker's network reach to the Citrate RPC, faucet, auth, and bundler hosts plus localhost. The
worker enforces a stricter allow-list in `RPC_URL_ALLOWLIST` (`js/background.js`), and a CI parity check
holds that allow-list as a subset of the manifest policy.

Provider methods, handled in `js/background.js`:

| Method | Behaviour |
|---|---|
| `eth_chainId`, `net_version` | Return configured chain ID in hex (`0x9d0c`) and decimal (`40204`) respectively |
| `eth_requestAccounts`, `eth_accounts` | Return the account after a per-origin approval |
| `eth_sendTransaction` | Checks the network and transaction limits before signing. Ordinary TOK1B transfers are unavailable |
| `personal_sign` | Opens a confirmation window, then signs an EIP-191 message |
| `wallet_sendUserOperation` | Legacy Kernel operation, unavailable on TOK1B |
| `wallet_switchEthereumChain`, `wallet_addEthereumChain` | Handled, but the chain is fixed to 40204 |
| `eth_call`, `eth_getBalance`, `eth_blockNumber`, and other reads | Forwarded to the allow-listed node for an approved origin |
| `eth_sign` | Disabled; it is an arbitrary-data signing primitive |
| `eth_signTypedData`, `eth_signTypedData_v3`, `eth_signTypedData_v4` | Unsupported. Never silently replace typed-data signing with message signing |

Account creation derives a 32-byte key, computes the address as the keccak256 of the public key in EIP-55
checksum form, and stores it encrypted with AES-256-GCM under an Argon2id key derivation (version 2,
m=64 MiB, t=3, p=1). The Argon2 step runs in a small WebAssembly module from the `citrate-wallet-sdk`
crate; an older PBKDF2 path remains read-only so existing accounts still unlock (`js/crypto.js`,
`wasm/build.md`). The decrypted key is zeroed immediately after each signature.

## Design rationale

The extension is built so the page can never reach a key. The provider that a page sees runs in the MAIN
world and does no cryptography and no extension messaging; it posts narrow, origin-scoped messages to the
ISOLATED-world relay, which forwards them to the worker that holds the keys. This is why `window.ethereum`
is visible to a page while the key never is. The same caution explains the fixed network and the fixed
network allow-list: an account that can only ever talk to Citrate Network and a known set of hosts cannot
be quietly pointed at a destination that would see every signed transaction. The cost is that the
extension is single-purpose, it is not a general account for other networks, and we think that is the
right trade for the account a person uses on Citrate.

## Failure modes

This is a key-holding surface, so the relevant failures are the ones where it must fail closed.

- A signature or transaction with no approval is rejected. If the confirmation window times out, the
  request is rejected, not held. A CI tripwire fails the build if a signing path stops gating on the
  approval check.
- `eth_sign` is refused outright, because it signs attacker-chosen bytes. Legitimate message signing goes
  through `personal_sign`, which is gated by its own confirmation.
- An unapproved origin cannot forward arbitrary methods to the node. Read methods are proxied only for an
  origin you have approved, which closes a confused-deputy path to a private node.
- A request to point the account at an RPC outside the allow-list is rejected with the allowed set named.
- The service worker locks the account on suspend, and the in-memory session ticket is lost when the
  worker is killed, so an idle browser does not leave the account unlocked.

There is no seed-phrase recovery for the local account. If you forget the password you lose that account.
[Core recovery guardians](/core/recovery-guardians) apply only to a configured member account. They cannot recover the extension's local key.

## Access and canon

Public. This is the account a developer or a person uses to reach Citrate Network from a browser, and it is
open by design. No keys, credentials, or private endpoints appear here. The only sensitive values, your
password and your key, are created and held on your device and never leave it. The hosts in the manifest
content security policy are public endpoints, not secrets.

## Source and verification

The [background worker](https://github.com/CitrateNetwork/citrate-wallet-extension/blob/a2c7eb1/js/background.js) checks the live network and transaction eligibility. The [account helpers](https://github.com/CitrateNetwork/citrate-wallet-extension/blob/a2c7eb1/js/aa.js) use the generated book. Treat `KEY_ACCOUNT_SEND_NOT_ON_THIS_NETWORK` and `NOT_ON_THIS_NETWORK` as feature restrictions. For `NETWORK_IDENTITY_UNKNOWN`, restore RPC connectivity and check the node before proceeding.
