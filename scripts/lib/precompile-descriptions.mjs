// The one hand-written input to the generated precompile table (scripts/gen-precompiles.mjs).
//
// Keyed by the chain constant name (the last path segment of an element of PURE_PRECOMPILE_ADDRESSES /
// AGENT_FORK_PRECOMPILE_ADDRESSES in citrate-chain core/execution/src/precompiles/mod.rs, or of the
// constant in the module that defines a hosted-inference address). Addresses are NOT kept here: they come
// from the chain arrays and the address book. `book` is the entry's key in the book's `precompiles` block
// (contracts/addresses/40204.json) when the book lists it. `does` is a one-line summary of the chain doc
// comment for that constant (or docs/precompiles/AGENT_PRECOMPILES.md for the agent family); keep it to
// what the source says.
//
// `call` is the call reference (input layout, output, gas) read from the module named in `source`
// (core/execution/src/precompiles/<source>); keep it to what the code parses and charges.
//
// The generator fails if the chain or the book has a precompile this map lacks, or if this map has an
// entry that neither the chain arrays nor the book carry. When the chain adds a precompile, add it here.
export const PRECOMPILE_DESCRIPTIONS = {
  // Hosted inference family (core/execution/src/precompiles/inference.rs, `addresses`). Node-hosted and
  // not bridged into the EVM.
  MODEL_DEPLOY: { book: "ModelDeploy", family: "Hosted inference", does: "Model deployment and registration.", call: { input: 'model_size (32 bytes), metadata_size (32), metadata, weights; the total length must match', output: '32-byte model id; an error on malformed input', gas: '1,000 + 100 per full KiB of input', source: 'inference.rs' } },
  MODEL_INFERENCE: { book: "ModelInference", family: "Hosted inference", does: "Model inference execution; returns a signed, attestation-gated receipt, not a proof of correctness.", call: { input: 'model_id (32 bytes), caller (20), f32 little-endian input data', output: 'f32 little-endian outputs; fails while the attestation gate is strict', gas: '5,000 + 10 per input element + 10 per output element', source: 'inference.rs' } },
  BATCH_INFERENCE: { book: "BatchInference", family: "Hosted inference", does: "Batch inference over several inputs in one call.", call: { input: 'model_id (32 bytes), batch_size (32), input data', output: 'f32 little-endian outputs; fails while the attestation gate is strict', gas: '5,000 x batch_size x 80 / 100', source: 'inference.rs' } },
  MODEL_METADATA: { book: "ModelMetadata", family: "Hosted inference", does: "Model metadata query.", call: { input: 'model_id (32 bytes), nothing else', output: 'JSON bytes; an error if the model is unknown', gas: '500', source: 'inference.rs' } },
  MODEL_BENCHMARK: { book: "ModelBenchmark", family: "Hosted inference", does: "Model performance benchmarking.", call: { input: 'model_id (32 bytes), nothing else', output: 'JSON bytes', gas: '20,000', source: 'inference.rs' } },
  MODEL_ENCRYPTION: { book: "ModelEncryption", family: "Hosted inference", does: "Model encryption operations.", call: { input: 'op (1 byte), model_id (32), address (20), and a user address (20) for op 2 and 3', output: 'op 0: the model id; op 1 to 3: one byte 0x01', gas: '1,000, plus 100 per KiB (op 0), 20 (op 1) or 1,000 (op 2 and 3)', source: 'inference.rs' } },

  // Verification (verify.rs).
  TENSOR_COMMIT: { book: "TensorCommit", family: "Verification", does: "Poseidon commitment over a canonical-format tensor; returns a 32-byte field element.", call: { input: 'one canonical tensor (rank, shape, dtype 0x01 or 0x02, data), no trailing bytes', output: '32-byte Poseidon digest over the BN254 scalar field; an error on a format error', gas: '3,000 + 30 per 32-byte word of input', source: 'verify.rs' } },
  INFERENCE_PROOF_VERIFY: { book: "InferenceProofVerify", family: "Verification", does: "Halo2-KZG verification of an inference proof; live where the node build carries the verifier.", call: { input: 'public inputs, circuit version, chain id, proof', output: 'none on this network: every call fails', gas: '500,000 + 50 per byte (not charged on this network: the call fails)', source: 'verify.rs' } },
  MERKLE_VERIFY_TENSOR: { book: "MerkleVerifyTensor", family: "Verification", does: "Merkle inclusion check over a Poseidon-committed tensor.", call: { input: 'root (32 bytes), leaf_index (32), leaf_value (32), depth (1 byte, at most 32), depth x 32-byte siblings; exact length', output: '32-byte word: 1 if the path is valid, 0 if not; an error on a bad length or depth', gas: '3,000 + 200 per level of depth', source: 'verify.rs' } },

  // Deterministic Q16.16 compute (compute.rs).
  TENSOR_MATMUL_Q16: { book: "TensorMatmulQ16", family: "Q16.16 compute", does: "Fixed-point matrix multiply.", call: { input: 'Q16 tensors A [r, c] then B [c, k]; each dimension at most 256', output: 'Q16 tensor [r, k]', gas: '5,000 + 4 x r x c x k', source: 'compute.rs' } },
  TENSOR_DOT_Q16: { book: "TensorDotQ16", family: "Q16.16 compute", does: "Fixed-point dot product.", call: { input: 'two rank-1 Q16 tensors of equal length, at most 1,024', output: 'Q16 tensor [1]', gas: '2,000 + 4 per element', source: 'compute.rs' } },
  TENSOR_SOFTMAX_Q16: { book: "TensorSoftmaxQ16", family: "Q16.16 compute", does: "Fixed-point softmax.", call: { input: 'one rank-1 Q16 tensor, length at most 1,024', output: 'Q16 tensor of the same length', gas: '5,000 + 30 per element', source: 'compute.rs' } },
  TENSOR_RELU_Q16: { book: "TensorReluQ16", family: "Q16.16 compute", does: "Fixed-point ReLU.", call: { input: 'one rank-1 Q16 tensor, length at most 1,048,576', output: 'Q16 tensor of the same length', gas: '1,000 + 1 per element', source: 'compute.rs' } },
  TENSOR_LINEAR_Q16: { book: "TensorLinearQ16", family: "Q16.16 compute", does: "Fixed-point linear layer.", call: { input: 'Q16 tensors W [o, i], x [i], b [o]; o and i at most 256', output: 'Q16 tensor [o]', gas: '5,000 + 4 x o x i + 1 x o', source: 'compute.rs' } },
  TENSOR_TRANSPOSE_Q16: { book: "TensorTransposeQ16", family: "Q16.16 compute", does: "Fixed-point transpose.", call: { input: 'one rank-2 Q16 tensor, at most 65,536 elements', output: 'Q16 tensor [cols, rows]', gas: '1,000 + 1 per element', source: 'compute.rs' } },

  // Learning (q16/belnap.rs, q16/routing.rs).
  BELNAP_AGGREGATE: { book: "BelnapAggregate", family: "Learning", does: "Belnap-q16 aggregation of per-validator contributions into a Q16 value and a Belnap state per dimension.", call: { input: 'dim and n (u32, big-endian, each 1 to 1,024), then n x dim embeddings, n x dim confidences, n weights, a positive and a negative threshold, all i64 big-endian; exact length', output: 'dim i64 values then dim one-byte Belnap states', gas: '2,000 + 50 x dim x n', source: 'q16/belnap.rs' } },
  ROUTING_INFERENCE: { book: "RoutingInference", family: "Learning", does: "Routing-model inference: a fixed Q16 MLP that maps a query embedding to a mentor, an adapter and a confidence.", call: { input: 'the fixed shape 2, 768, 128, 3 (u32 big-endian), then the input and the weights and biases of three layers as i64 big-endian; exactly 928,808 bytes', output: '16 bytes: mentor id (u32), adapter id (u32), confidence (i64)', gas: '5,000 + 4 per parameter (465,324 at the fixed shape)', source: 'q16/routing.rs' } },

  // Agent precompiles (lora.rs, memory_anchor.rs, agent_ops.rs; docs/precompiles/AGENT_PRECOMPILES.md).
  LORA_APPLY: { family: "Agent", does: "Applies one LoRA adapter to one Q16.16 weight tile: W + (alpha / r) (B . A).", call: { input: 'Q16 tensors W [d, k], B [d, r], A [r, k], and a rank-0 alpha; d and k at most 256, r 1 to 64', output: 'Q16 tensor [d, k]', gas: '3,000 + 4 x d x r x k + 3 x d x k', source: 'lora.rs' } },
  LORA_MERGE: { family: "Agent", does: "Merges up to 16 LoRA adapters on one Q16.16 tile, for spot checks of a federated-learning aggregate.", call: { input: 'n (1 byte, 1 to 16), then n x (B, A, alpha, weight) over one d x k tile', output: 'Q16 tensor [d, k]', gas: '3,000 + the sum over adapters of (4 x d x r x k + 4 x d x k)', source: 'lora.rs' } },

  // Signature verification (ed25519.rs).
  ED25519_VERIFY: { book: "Ed25519Verify", family: "Signature verification", does: "Ed25519 (RFC 8032) signature verification with strict acceptance.", call: { input: 'public key (32 bytes), signature (64), message (at most 8 KiB)', output: '32-byte word: 1 if valid, 0 for an invalid or malformed input', gas: '2,000 flat', source: 'ed25519.rs' } },

  MEMORY_ANCHOR_VERIFY: { family: "Agent", does: "Checks a nightly decision-anchor inclusion proof and returns the day commitment to look up in AnchorRegistry.", call: { input: 'a 117-byte fixed header (version, day, sequence range, count, tree root, sequence, leaf index, record hash, path length at most 64), then path length x 32-byte nodes; big-endian', output: 'the 32-byte day commitment if valid, else a zero word', gas: '1,500 + 150 per path node', source: 'memory_anchor.rs' } },
  AGENT_OPS: { family: "Agent", does: "Checks member DeviceLink and DeviceRevocation signatures, matching the mesh's own rules.", call: { input: 'op (1 byte): 0x01 DeviceLink (member, device, wallet, index, issued_at, label, three 65-byte signatures) or 0x02 DeviceRevocation (member, device, revoked_at, one signature)', output: '32-byte word: 1 if valid, 0 if not; an error on an unknown op or a wrong length', gas: '1,000 + 3,000 per signature + 6 per 32-byte word of the rebuilt message', source: 'agent_ops.rs' } },

  // Post-quantum verification (mldsa65.rs, stark_verify.rs). Bridged on the TOK1B network only.
  MLDSA65_VERIFY: { book: "Mldsa65Verify", family: "Post-quantum verification", does: "ML-DSA-65 (FIPS 204) signature verification.", call: { input: 'public key (1,952 bytes), signature (3,309), context length (1), context, message (at most 8 KiB)', output: '32-byte word: 1 if valid, 0 for an invalid or malformed input', gas: '14,000 + 12 per 32-byte word of input', source: 'mldsa65.rs' } },
  STARK_VERIFY: { book: "StarkVerify", family: "Post-quantum verification", does: "Hash-based STARK proof verification.", call: { input: 'AIR id (u32 big-endian; only id 2 is registered), 43 public values (u32 big-endian), proof (at most 1 MiB)', output: '32-byte word: 1 if valid, 0 for anything invalid, an unknown AIR id included', gas: '350,000 + 1 per byte of input', source: 'stark_verify.rs' } },

  // Recursive-fold verification (commd_fold_verify.rs).
  FOLD_COMMD_VERIFY: { family: "Recursive-fold verification", does: "Recursive-fold CommD proof verifier; feature-gated, so the default build returns a feature-absent error.", call: { input: 'ABI-encoded verifyCommDFold(bytes,uint256,uint256,uint256[])', output: 'none on this network: every call fails', gas: '2,000,000 + 50 per byte (not charged on this network: the call fails)', source: 'commd_fold_verify.rs' } },

  // x402 payments (x402.rs).
  EIP712_VERIFY: { book: "X402Eip712Verify", family: "x402 payments", does: "Recovers the signer of an EIP-712 typed-data signature.", call: { input: 'domain separator (32 bytes), struct hash (32), v (1), r (32), s (32)', output: 'the recovered address in a 32-byte word; a zero word on failure or a high-s signature', gas: '3,450 flat', source: 'x402.rs' } },
  TRANSFER_AUTH_VERIFY: { book: "X402TransferAuthVerify", family: "x402 payments", does: "Verifies an EIP-3009 transferWithAuthorization signature and checks signer equals from.", call: { input: 'domain (32 bytes), from (20), to (20), value, validAfter, validBefore, nonce (32 each), v, r, s', output: '32 bytes: byte 0 is 1 when the signer is from, bytes 12 to 31 the signer; a zero word on failure. The time window and the nonce are not checked', gas: '4,200 flat', source: 'x402.rs' } },
  BATCH_PAYMENT_VERIFY: { book: "X402BatchPaymentVerify", family: "x402 payments", does: "Verifies several transferWithAuthorization signatures in one call.", call: { input: 'domain (32 bytes), count (u16 big-endian), count x 233-byte authorizations', output: 'verified count (u16), then one 32-byte word per authorization', gas: '2,000 + 3,800 per authorization', source: 'x402.rs' } },
};

// The standard Ethereum precompiles, for the status table on the generated page. Whether one is retired on the
// current network comes from TOK1B_RETIRED_PRECOMPILE_ADDRESSES in the chain source, not from here.
export const STANDARD_PRECOMPILES = [
  [0x01, "ecrecover"],
  [0x02, "sha256"],
  [0x03, "ripemd160"],
  [0x04, "identity"],
  [0x05, "modexp"],
  [0x06, "BN254 ecAdd (EIP-196)"],
  [0x07, "BN254 ecMul (EIP-196)"],
  [0x08, "BN254 ecPairing (EIP-197)"],
  [0x09, "blake2f"],
  [0x0a, "KZG point evaluation (EIP-4844)"],
];
