---
title: Citrate Chat
codex_slug: /apps/chatbot
tier: public
org_scope: ~
source_kind: authored
source: citrate-chatbot/src/components/chat-app.tsx, citrate-chatbot/src/lib/inference/index.ts, citrate-chatbot/src/app/api/relay/route.ts
surfaces: [APP-chatbot]
audited_against_sha: bd2451a
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

Citrate Chat streams replies from a configured local model endpoint or an OpenAI-compatible gateway. Sponsored writes and chat receipt anchoring are not on the current network. You do not need to sign a network transaction to send a message.

## Sign-in and chat

1. Open the app. When the deployment uses Privy, the sign-in control opens that provider. Without Privy, anonymous browsing remains available and the app can display an existing connected account.
2. Choose a model and enter a prompt you are comfortable sharing with the selected inference service. `POST /api/chat` streams the response.
3. Review the reply and any saved thread. Persistence depends on the app's storage configuration. A message in your history is separate from an on-chain receipt.

Signing in to Chat does not create a TOK1B member account. Use [Citrate Core](/core/membership) for enrollment. The [Identity SDK](/sdks/identity) describes first-party sign-in for integrations that use Citrate Identity.

## Reference

| Feature | Current behavior | Source |
|---|---|---|
| Authentication | Configured Privy provider or existing connection | `src/components/auth-provider.tsx` |
| Conversation | Streaming response, stop, copy and regenerate | `src/components/chat-app.tsx`, `src/components/conversation.tsx` |
| History | Thread list when persistence is available | `src/components/sidebar.tsx` |
| Settings | Account, chain and sponsorship availability | `src/components/settings.tsx` |
| Inference | `gateway` or `local`. Selecting `onchain` raises an error | `src/lib/inference/index.ts` |
| Receipts | TOK1B disables the sponsored write | `src/lib/citrate/sponsored.ts` |

## Migration for developers

Remove the EIP-2771 receipt step from TOK1B integrations. The app checks the current book before attempting a write. A request that passes the relay's initial checks receives HTTP 501 with code `relay_unavailable_on_network`. The route holds no signer and submits nothing. Disable the action instead of retrying or substituting addresses from an earlier network.

The [network paymaster](/aa/paymaster) handles eligible ERC-4337 operations. It does not enable the old Chat relay. See [inference gateway availability](/sdks/inference-gateway) before selecting a backend.

## Source and verification

Review the [Chat client](https://github.com/CitrateNetwork/citrate-chatbot/blob/bd2451a/src/components/chat-app.tsx), [provider selection](https://github.com/CitrateNetwork/citrate-chatbot/blob/bd2451a/src/lib/inference/index.ts) and [relay response](https://github.com/CitrateNetwork/citrate-chatbot/blob/bd2451a/src/app/api/relay/route.ts) at `bd2451a`. Service availability depends on the deployment.
