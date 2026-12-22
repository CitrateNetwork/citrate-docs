---
title: Precompile addresses
codex_slug: /chain/precompile-addresses
tier: public
org_scope: ~
source_kind: transcluded
source: citrate-chain/core/execution/src/precompiles/mod.rs
surfaces: [CHAIN-precompile-addresses]
audited_against_sha: db6981ac
status: Implemented
created: 2026-10-04T00:00:00Z
author: Citrate team
nav_order: 6
---

This is the canonical list of Citrate precompile addresses on chain 40204 (Citrate Network). It is generated
from the chain source at commit `db6981ac`: the bridged sets `PURE_PRECOMPILE_ADDRESSES` and
`AGENT_FORK_PRECOMPILE_ADDRESSES` in `core/execution/src/precompiles/mod.rs`, the release pin in
`core/execution/src/agent_fork.rs`, and the `precompiles` block of the address book
(`contracts/addresses/40204.json`). Only the one-line descriptions are written by hand. Precompiles are fixed
addresses and do not move across re-rolls.

The 4 agent precompiles are **active from genesis** on 40204: the release pin `AGENT_PRECOMPILES_PINS` sets their fork height to 0.

On this network `0x0123` and `0x0131` are bridged from block 0 (`PQ_PRECOMPILE_ADDRESSES`). `0x0108` and `0x0130` are retired on this network (`TOK1B_RETIRED_PRECOMPILE_ADDRESSES`): a call to a retired address always fails.

"From contracts" says whether contract code can call the address. The hosted inference family is served by the
node and is not bridged into the EVM, so a contract call to it does not reach the model runtime. Of the standard Ethereum precompiles, `0x06`, `0x07`, `0x08` and `0x0a` are retired on this network and always fail; the others are unchanged and not listed. For how to call these, see
[precompiles](/chain/precompiles).

| Address | Padded address | Name | Family | What it does | From contracts | Activation on 40204 |
|---|---|---|---|---|---|---|
| `0x0100` | `0x0000000000000000000000000000000000000100` | `MODEL_DEPLOY` | Hosted inference | Model deployment and registration. | no, not bridged into the EVM | node-hosted only |
| `0x0101` | `0x0000000000000000000000000000000000000101` | `MODEL_INFERENCE` | Hosted inference | Model inference execution; returns a signed, attestation-gated receipt, not a proof of correctness. | no, not bridged into the EVM | node-hosted only |
| `0x0102` | `0x0000000000000000000000000000000000000102` | `BATCH_INFERENCE` | Hosted inference | Batch inference over several inputs in one call. | no, not bridged into the EVM | node-hosted only |
| `0x0103` | `0x0000000000000000000000000000000000000103` | `MODEL_METADATA` | Hosted inference | Model metadata query. | no, not bridged into the EVM | node-hosted only |
| `0x0105` | `0x0000000000000000000000000000000000000105` | `MODEL_BENCHMARK` | Hosted inference | Model performance benchmarking. | no, not bridged into the EVM | node-hosted only |
| `0x0106` | `0x0000000000000000000000000000000000000106` | `MODEL_ENCRYPTION` | Hosted inference | Model encryption operations. | no, not bridged into the EVM | node-hosted only |
| `0x0107` | `0x0000000000000000000000000000000000000107` | `TENSOR_COMMIT` | Verification | Poseidon commitment over a canonical-format tensor; returns a 32-byte field element. | yes | bridged at every height |
| `0x0108` | `0x0000000000000000000000000000000000000108` | `INFERENCE_PROOF_VERIFY` | Verification | Halo2-KZG verification of an inference proof; live where the node build carries the verifier. | no, always fails | **retired on this network** (always fails) |
| `0x0109` | `0x0000000000000000000000000000000000000109` | `MERKLE_VERIFY_TENSOR` | Verification | Merkle inclusion check over a Poseidon-committed tensor. | yes | bridged at every height |
| `0x010A` | `0x000000000000000000000000000000000000010a` | `TENSOR_MATMUL_Q16` | Q16.16 compute | Fixed-point matrix multiply. | yes | bridged at every height |
| `0x010B` | `0x000000000000000000000000000000000000010b` | `TENSOR_DOT_Q16` | Q16.16 compute | Fixed-point dot product. | yes | bridged at every height |
| `0x010C` | `0x000000000000000000000000000000000000010c` | `TENSOR_SOFTMAX_Q16` | Q16.16 compute | Fixed-point softmax. | yes | bridged at every height |
| `0x010D` | `0x000000000000000000000000000000000000010d` | `TENSOR_RELU_Q16` | Q16.16 compute | Fixed-point ReLU. | yes | bridged at every height |
| `0x010E` | `0x000000000000000000000000000000000000010e` | `TENSOR_LINEAR_Q16` | Q16.16 compute | Fixed-point linear layer. | yes | bridged at every height |
| `0x010F` | `0x000000000000000000000000000000000000010f` | `TENSOR_TRANSPOSE_Q16` | Q16.16 compute | Fixed-point transpose. | yes | bridged at every height |
| `0x0110` | `0x0000000000000000000000000000000000000110` | `BELNAP_AGGREGATE` | Learning | Belnap-q16 aggregation of per-validator contributions into a Q16 value and a Belnap state per dimension. | yes | bridged at every height |
| `0x0111` | `0x0000000000000000000000000000000000000111` | `ROUTING_INFERENCE` | Learning | Routing-model inference: a fixed Q16 MLP that maps a query embedding to a mentor, an adapter and a confidence. | yes | bridged at every height |
| `0x0112` | `0x0000000000000000000000000000000000000112` | `LORA_APPLY` | Agent | Applies one LoRA adapter to one Q16.16 weight tile: W + (alpha / r) (B . A). | yes | **active from genesis** (pinned at height 0) |
| `0x0113` | `0x0000000000000000000000000000000000000113` | `LORA_MERGE` | Agent | Merges up to 16 LoRA adapters on one Q16.16 tile, for spot checks of a federated-learning aggregate. | yes | **active from genesis** (pinned at height 0) |
| `0x0120` | `0x0000000000000000000000000000000000000120` | `ED25519_VERIFY` | Signature verification | Ed25519 (RFC 8032) signature verification with strict acceptance. | yes | bridged at every height |
| `0x0121` | `0x0000000000000000000000000000000000000121` | `MEMORY_ANCHOR_VERIFY` | Agent | Checks a nightly decision-anchor inclusion proof and returns the day commitment to look up in AnchorRegistry. | yes | **active from genesis** (pinned at height 0) |
| `0x0122` | `0x0000000000000000000000000000000000000122` | `AGENT_OPS` | Agent | Checks member DeviceLink and DeviceRevocation signatures, matching the mesh's own rules. | yes | **active from genesis** (pinned at height 0) |
| `0x0123` | `0x0000000000000000000000000000000000000123` | `MLDSA65_VERIFY` | Post-quantum verification | ML-DSA-65 (FIPS 204) signature verification. | yes | **active from genesis** on this network |
| `0x0130` | `0x0000000000000000000000000000000000000130` | `FOLD_COMMD_VERIFY` | Recursive-fold verification | Recursive-fold CommD proof verifier; feature-gated, so the default build returns a feature-absent error. | no, always fails | **retired on this network** (always fails) |
| `0x0131` | `0x0000000000000000000000000000000000000131` | `STARK_VERIFY` | Post-quantum verification | Hash-based STARK proof verification. | yes | **active from genesis** on this network |
| `0x0200` | `0x0000000000000000000000000000000000000200` | `EIP712_VERIFY` | x402 payments | Recovers the signer of an EIP-712 typed-data signature. | yes | bridged at every height |
| `0x0201` | `0x0000000000000000000000000000000000000201` | `TRANSFER_AUTH_VERIFY` | x402 payments | Verifies an EIP-3009 transferWithAuthorization signature and checks signer equals from. | yes | bridged at every height |
| `0x0202` | `0x0000000000000000000000000000000000000202` | `BATCH_PAYMENT_VERIFY` | x402 payments | Verifies several transferWithAuthorization signatures in one call. | yes | bridged at every height |

## Call reference

Input layout, output and gas for each address, as the chain source parses and charges them (the module is
named under Source, in `core/execution/src/precompiles/`). A "Q16 tensor" is the canonical tensor format in
`tensor_format.rs`: a rank byte (0 to 4), the shape as big-endian u32 values, a dtype byte, then the data, with
each Q16.16 element an 8-byte little-endian i64. Where the output says "an error", the call frame fails: a
contract's `STATICCALL` returns 0, and a top-level `eth_call` returns JSON-RPC error -32000. A zero word is a
successful call that returns 32 zero bytes. Gas is the precompile's own charge, on top of the transaction's
intrinsic gas. The hosted inference rows describe the node's own interface: contract code cannot reach those
addresses (see "From contracts" above), and a retired row is listed for its old layout only.

| Address | Name | Input | Output | Gas | Source |
|---|---|---|---|---|---|
| `0x0100` | `MODEL_DEPLOY` | model_size (32 bytes), metadata_size (32), metadata, weights; the total length must match | 32-byte model id; an error on malformed input | 1,000 + 100 per full KiB of input | `inference.rs` |
| `0x0101` | `MODEL_INFERENCE` | model_id (32 bytes), caller (20), f32 little-endian input data | f32 little-endian outputs; fails while the attestation gate is strict | 5,000 + 10 per input element + 10 per output element | `inference.rs` |
| `0x0102` | `BATCH_INFERENCE` | model_id (32 bytes), batch_size (32), input data | f32 little-endian outputs; fails while the attestation gate is strict | 5,000 x batch_size x 80 / 100 | `inference.rs` |
| `0x0103` | `MODEL_METADATA` | model_id (32 bytes), nothing else | JSON bytes; an error if the model is unknown | 500 | `inference.rs` |
| `0x0105` | `MODEL_BENCHMARK` | model_id (32 bytes), nothing else | JSON bytes | 20,000 | `inference.rs` |
| `0x0106` | `MODEL_ENCRYPTION` | op (1 byte), model_id (32), address (20), and a user address (20) for op 2 and 3 | op 0: the model id; op 1 to 3: one byte 0x01 | 1,000, plus 100 per KiB (op 0), 20 (op 1) or 1,000 (op 2 and 3) | `inference.rs` |
| `0x0107` | `TENSOR_COMMIT` | one canonical tensor (rank, shape, dtype 0x01 or 0x02, data), no trailing bytes | 32-byte Poseidon digest over the BN254 scalar field; an error on a format error | 3,000 + 30 per 32-byte word of input | `verify.rs` |
| `0x0108` | `INFERENCE_PROOF_VERIFY` | public inputs, circuit version, chain id, proof | none on this network: every call fails | 500,000 + 50 per byte (not charged on this network: the call fails) | `verify.rs` |
| `0x0109` | `MERKLE_VERIFY_TENSOR` | root (32 bytes), leaf_index (32), leaf_value (32), depth (1 byte, at most 32), depth x 32-byte siblings; exact length | 32-byte word: 1 if the path is valid, 0 if not; an error on a bad length or depth | 3,000 + 200 per level of depth | `verify.rs` |
| `0x010A` | `TENSOR_MATMUL_Q16` | Q16 tensors A [r, c] then B [c, k]; each dimension at most 256 | Q16 tensor [r, k] | 5,000 + 4 x r x c x k | `compute.rs` |
| `0x010B` | `TENSOR_DOT_Q16` | two rank-1 Q16 tensors of equal length, at most 1,024 | Q16 tensor [1] | 2,000 + 4 per element | `compute.rs` |
| `0x010C` | `TENSOR_SOFTMAX_Q16` | one rank-1 Q16 tensor, length at most 1,024 | Q16 tensor of the same length | 5,000 + 30 per element | `compute.rs` |
| `0x010D` | `TENSOR_RELU_Q16` | one rank-1 Q16 tensor, length at most 1,048,576 | Q16 tensor of the same length | 1,000 + 1 per element | `compute.rs` |
| `0x010E` | `TENSOR_LINEAR_Q16` | Q16 tensors W [o, i], x [i], b [o]; o and i at most 256 | Q16 tensor [o] | 5,000 + 4 x o x i + 1 x o | `compute.rs` |
| `0x010F` | `TENSOR_TRANSPOSE_Q16` | one rank-2 Q16 tensor, at most 65,536 elements | Q16 tensor [cols, rows] | 1,000 + 1 per element | `compute.rs` |
| `0x0110` | `BELNAP_AGGREGATE` | dim and n (u32, big-endian, each 1 to 1,024), then n x dim embeddings, n x dim confidences, n weights, a positive and a negative threshold, all i64 big-endian; exact length | dim i64 values then dim one-byte Belnap states | 2,000 + 50 x dim x n | `q16/belnap.rs` |
| `0x0111` | `ROUTING_INFERENCE` | the fixed shape 2, 768, 128, 3 (u32 big-endian), then the input and the weights and biases of three layers as i64 big-endian; exactly 928,808 bytes | 16 bytes: mentor id (u32), adapter id (u32), confidence (i64) | 5,000 + 4 per parameter (465,324 at the fixed shape) | `q16/routing.rs` |
| `0x0112` | `LORA_APPLY` | Q16 tensors W [d, k], B [d, r], A [r, k], and a rank-0 alpha; d and k at most 256, r 1 to 64 | Q16 tensor [d, k] | 3,000 + 4 x d x r x k + 3 x d x k | `lora.rs` |
| `0x0113` | `LORA_MERGE` | n (1 byte, 1 to 16), then n x (B, A, alpha, weight) over one d x k tile | Q16 tensor [d, k] | 3,000 + the sum over adapters of (4 x d x r x k + 4 x d x k) | `lora.rs` |
| `0x0120` | `ED25519_VERIFY` | public key (32 bytes), signature (64), message (at most 8 KiB) | 32-byte word: 1 if valid, 0 for an invalid or malformed input | 2,000 flat | `ed25519.rs` |
| `0x0121` | `MEMORY_ANCHOR_VERIFY` | a 117-byte fixed header (version, day, sequence range, count, tree root, sequence, leaf index, record hash, path length at most 64), then path length x 32-byte nodes; big-endian | the 32-byte day commitment if valid, else a zero word | 1,500 + 150 per path node | `memory_anchor.rs` |
| `0x0122` | `AGENT_OPS` | op (1 byte): 0x01 DeviceLink (member, device, wallet, index, issued_at, label, three 65-byte signatures) or 0x02 DeviceRevocation (member, device, revoked_at, one signature) | 32-byte word: 1 if valid, 0 if not; an error on an unknown op or a wrong length | 1,000 + 3,000 per signature + 6 per 32-byte word of the rebuilt message | `agent_ops.rs` |
| `0x0123` | `MLDSA65_VERIFY` | public key (1,952 bytes), signature (3,309), context length (1), context, message (at most 8 KiB) | 32-byte word: 1 if valid, 0 for an invalid or malformed input | 14,000 + 12 per 32-byte word of input | `mldsa65.rs` |
| `0x0130` | `FOLD_COMMD_VERIFY` | ABI-encoded verifyCommDFold(bytes,uint256,uint256,uint256[]) | none on this network: every call fails | 2,000,000 + 50 per byte (not charged on this network: the call fails) | `commd_fold_verify.rs` |
| `0x0131` | `STARK_VERIFY` | AIR id (u32 big-endian; only id 2 is registered), 43 public values (u32 big-endian), proof (at most 1 MiB) | 32-byte word: 1 if valid, 0 for anything invalid, an unknown AIR id included | 350,000 + 1 per byte of input | `stark_verify.rs` |
| `0x0200` | `EIP712_VERIFY` | domain separator (32 bytes), struct hash (32), v (1), r (32), s (32) | the recovered address in a 32-byte word; a zero word on failure or a high-s signature | 3,450 flat | `x402.rs` |
| `0x0201` | `TRANSFER_AUTH_VERIFY` | domain (32 bytes), from (20), to (20), value, validAfter, validBefore, nonce (32 each), v, r, s | 32 bytes: byte 0 is 1 when the signer is from, bytes 12 to 31 the signer; a zero word on failure. The time window and the nonce are not checked | 4,200 flat | `x402.rs` |
| `0x0202` | `BATCH_PAYMENT_VERIFY` | domain (32 bytes), count (u16 big-endian), count x 233-byte authorizations | verified count (u16), then one 32-byte word per authorization | 2,000 + 3,800 per authorization | `x402.rs` |

## Standard Ethereum precompiles

The standard set is served by the EVM's own Cancun precompiles, except where this network retires an address. A retired address is registered to fail every call, so no contract on this network can verify a BN254 pairing or a
KZG proof.

| Address | Name | On 40204 |
|---|---|---|
| `0x01` | ecrecover | unchanged |
| `0x02` | sha256 | unchanged |
| `0x03` | ripemd160 | unchanged |
| `0x04` | identity | unchanged |
| `0x05` | modexp | unchanged |
| `0x06` | BN254 ecAdd (EIP-196) | **retired on this network** (always fails) |
| `0x07` | BN254 ecMul (EIP-196) | **retired on this network** (always fails) |
| `0x08` | BN254 ecPairing (EIP-197) | **retired on this network** (always fails) |
| `0x09` | blake2f | unchanged |
| `0x0a` | KZG point evaluation (EIP-4844) | **retired on this network** (always fails) |
