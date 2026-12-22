---
title: Contract addresses: tok1b
codex_slug: /chain/addresses/tok1b
tier: public
org_scope: ~
source_kind: transcluded
source: citrate-chain/contracts/addresses/40204.json
surfaces: [CHAIN-addresses]
network: tok1b
network_status: current
book_sha256: 1496cef3522f169b6cd517f1ca7e0b8d5286bd2c34e22c7eec079a6337a20655
book_deployed_at: 2026-12-11T16:42:17Z
status: Implemented
created: 2026-09-07T00:00:00Z
author: Citrate team
nav_order: 6
---

These are the contract addresses of network **tok1b** on chain 40204 (Citrate Network).
The page is rendered at build time from a pinned copy of the chain's root book (`content/chain/address-books/tok1b.json`, sha256 `1496cef3522f169b`), which is the canonical federation address
book `citrate-chain/contracts/addresses/40204.json` (last written at citrate-chain commit `db6981ac`). The addresses are not copied by hand. The book is for the chain whose block 0 is `0xe369690404ecbcaeeeca7e9706ee0398e25c8d35e49c9752ff3fa94fdcdff82e`. Before you trust any address, check that `eth_getBlockByNumber("0x0", false)` on your RPC returns that hash.

At block 944595 (2026-12-22T18:46:35Z), 57 of the 57 contract, deployer, block-0 account and governance entries had code on tok1b; rows marked **not deployed** had none. This probe was recorded by this site (`content/chain/address-books/tok1b.code-snapshot.json`, written by `scripts/probe-address-code.mjs` with read-only `eth_getCode` calls against https://rpc.citrate.ai); the chain repository has not committed its own probe of this network yet. A call to an address with no code returns empty data, and a value transfer to one succeeds and strands the
value, so check the status column before you send anything. Re-check any address yourself with
`cast code <address> --rpc-url https://rpc.citrate.ai`.

Programs should read the book, not this page. No release of `@citratelabs/chain-config` carries this network's book; the release on npm today carries a retired network, so read `citrate-chain/contracts/addresses/40204.json` directly and check its `genesisHash`. The RPC endpoint is `https://rpc.citrate.ai` and the
genesis deployer is `0x00000000000000000000000000000000000ce2e0`.

## Networks

- [tok1b](/chain/addresses/tok1b): current, block 0 `0xe369690404ecbcaeeeca7e9706ee0398e25c8d35e49c9752ff3fa94fdcdff82e`
- [r1007](/chain/addresses/r1007): retired 2026-12-11, block 0 `0xcf68634502b4fca1e977ac8dd35aa006bb40c04208d5cd55f1c2b508bba96631`
- [r1006](/chain/addresses/r1006): retired 2026-11-12, block 0 `0xa3651a272fe411948cbb4cf7cca4cee44be4248d32ab4376cea7636821c6cdd4`
- [r1005](/chain/addresses/r1005): retired 2026-11-10

## Core contracts

Every contract in block 0 of this network. A contract that is not in this table is not on this network:
the book lists what exists and never a placeholder address.

| Contract | Address | Status |
|---|---|---|
| `AgentSBT` | `0x0efb71e3a05b97b5a4c33b9e79cd53d9006714de` | deployed |
| `AttestorRegistry` | `0x5bf351473d0cb68806325e97d617e1ff68b8e87a` | deployed |
| `Burner` | `0xe378f841d4134c2f3566c8b5e5b180500c23f621` | deployed |
| `CitrateMembershipVerifierV2` | `0x9e6f0daef9ddec7bc5b595c18448312673205abd` | deployed |
| `DatasetRegistry` | `0xc327a049a5921802c11f3489b9ab2694e2747925` | deployed |
| `EmergencyPause` | `0x9383abe68d1265ab319410cf1959cba7088e3cdb` | deployed |
| `EntryPoint` | `0x6d4179b8d1e8a0e66eefd1726782aaf7f519019c` | deployed |
| `FLRoundVerifier` | `0x4b3bb025d8ad5fa99aeb086c0cbeb314e610c070` | deployed |
| `FederatedRoundLedger` | `0x3c3c3f978cf13888d57caa63fe14b24b1470f55e` | deployed |
| `FeeRouter` | `0x9b147c1801108ad7e30ff0c73ac362865ee68888` | deployed |
| `GovernanceTimelock` | `0xa4952a887e67b01eccf68c7e56ada8e456cbf17e` | deployed |
| `GovernedParameters` | `0x431806cd3f3322623009693cb77f3e46cdb8ea78` | deployed |
| `GuardianCancellerV2` | `0xca52a654fe238ff7d9f390271be2317c7492ad35` | deployed |
| `GuardianRecoveryModule` | `0x31470b4d70b4437519169d2b07d58379757ed3bc` | deployed |
| `GuardianRecoveryModuleV2` | `0xa9c10dd0e94e0f93000958e47fd88bbcc1be1ec1` | deployed |
| `InferenceRouter` | `0x9f150242f2788d5bdea92fa61e934785574ba649` | deployed |
| `MemberSBTv2` | `0xb35848ea81b1070849641d382b6052b486c7ad3c` | deployed |
| `ModelRegistry` | `0xffaaff22a2383839ae7d7ba5e8d08c192453e5ca` | deployed |
| `NodeGrantPool` | `0xb5033704675414a784e0b82a4d8dba7e18b635cb` | deployed |
| `OrgBudgets` | `0x9d9449930b989e3216ebaedb82f3550b33b1269f` | deployed |
| `OrganizationSBT` | `0x527f1ffb5c95ab481f83e961590b84b409788cd0` | deployed |
| `PQAccount` | `0x9a3086fe346a8da51e17a2d89e36d5e74fdee4d8` | deployed |
| `PQAccountFactory` | `0x24f277ecf319748da2bf58b217b3de9009b0fa5b` | deployed |
| `Paymaster` | `0x3a515eed7191df0f8b453ecd974b6551c9a7d258` | deployed |
| `PrivilegedSunset` | `0x5e507ab74f257fe2e66b82f71d466474c8481a0f` | deployed |
| `ProviderRegistry` | `0x76e4cc001037eb6c4fcc603fd36e490dfa58c39a` | deployed |
| `SbtGovernor` | `0xf250bc1437fb71070d29885c733be92e66dd4ce6` | deployed |
| `SenderCreator` | `0x15d87fe188c2d8de351a2849275e8e6402fd9f20` | deployed |
| `StakingTiers` | `0x7d6ec9ccec16f96578c26376887987a88259175d` | deployed |
| `TaskVerifier` | `0xe4cdb77f829e719bebf49267d312ec34a2c124b3` | deployed |
| `TeamVesting` | `0x86a1399150bd7908f06f1b8b9f9049d1b91c4900` | deployed |
| `Treasury` | `0x9346ed3b72a6d91eca7ac03f7ad852b81ebd8829` | deployed |
| `UsageReceipts` | `0xe9233f894c75861c90f5b3e9f603ead4f95917b5` | deployed |
| `ValidatorRegistryV2` | `0x00076bab33b52ea8423d14074c5e26e9cf3c80b4` | deployed |
| `WorkAttestations` | `0xa051556a188401b007accbb6952aed911a5e2915` | deployed |
| `WorkMarket` | `0x8e7669f170bd20df8af7f6d73a36873d85ad6bb3` | deployed |

## Superseded contracts

These contracts of an earlier network are replaced on this network by the contract named beside them. The
earlier address is not on this network and is not listed here; it is on the retired network's page.

| Earlier contract | Superseded by | Last on |
|---|---|---|
| `GuardianCanceller` | `GuardianCancellerV2` | [r1007](/chain/addresses/r1007) (retired) |
| `ValidatorRegistry` | `ValidatorRegistryV2` | [r1007](/chain/addresses/r1007) (retired) |

## Membership

`CitrateMemberSBT` and `MembershipStakeVault` are not on this network. The membership contracts this network does have are in the core table above: `MemberSBTv2`, `CitrateMembershipVerifierV2`, `NodeGrantPool`, `OrganizationSBT`, `AgentSBT`.

## Account abstraction

This book has no `aaStack` block. An account contract of an earlier network that the core table does not
list is not on this network. The account contracts this network does have are in the core table above: `EntryPoint`, `SenderCreator`, `PQAccount`, `PQAccountFactory`, `Paymaster`, `GuardianRecoveryModule`, `GuardianRecoveryModuleV2`.

## Genesis deployer

| Contract | Address | Status |
|---|---|---|
| `ArachnidDeterministicDeployer` | `0x4e59b44847b379578588920ca78fbf26c0b4956c` | deployed |

## Block-0 accounts

The accounts created in block 0, by the name the book gives them.

| Account | Address | Status |
|---|---|---|
| `RESERVE_A` | `0xf34edc579484f89b31aa453550a91923eb164f30` | deployed |
| `RESERVE_B` | `0xe33367425f95e4aa455b39ff9abbbf6b421f32b2` | deployed |
| `RESERVE_C` | `0x46e7c6520b93663e7fed59924ebfb0fd0e156487` | deployed |
| `beneficiary:TeamVesting` | `0x3ae5031cd8fea18fd8b11413d9cbe0fb057f40c3` | deployed |
| `producer:0` | `0x87e735af7308e3564554edadb26cc647ac3b9fa3` | deployed |
| `producer:1` | `0xbac14a862140cb5c7905a1e4518b6b4acfdaf619` | deployed |
| `producer:2` | `0x886bb9ec178b126191a400f8d0f55c449ba1e490` | deployed |
| `producer:3` | `0xa97b5835ab78922cbbb81dc253786ac7b2a637f1` | deployed |
| `producer:4` | `0x8dd04050a873cf4713af494b3e4489c5a98b0f5d` | deployed |
| `producer:5` | `0xe94897c9931ffce1568810fcf6aec7a1efaaffc1` | deployed |
| `producer:6` | `0x91d8a0b61add3c44a63756fe9783206b0910bc1c` | deployed |
| `role:Emergency` | `0x914eafcdc21a5958998e980371ba9f003f9d475c` | deployed |
| `role:FLCommitter` | `0xd2417856e5058da99267491ae5bd1a26bfaf9139` | deployed |
| `role:FLCoordinator` | `0x9f121113071b8d0f8cce490b13d028f961f7679b` | deployed |
| `role:Guardian` | `0xfff40829f056cf6c9c80832852a0e6991847baae` | deployed |
| `role:InitialAttestor` | `0xc0969503a43d6369eab40c955ced6c5dd737834f` | deployed |
| `role:Orchestrator` | `0x49dfe6449a58d3ebe12abc88c4c203f8c3cb8331` | deployed |
| `role:PaymasterOwner` | `0x39bc05891e0dd181d8210f5729f1b7e110bc20e3` | deployed |

| Entry | Address | Status |
|---|---|---|
| `emissionPoolHolder` | `0x000000000000000000000000000000c17a7ee001` | holder address (not a contract) |

## Governance

| Role | Address | Status |
|---|---|---|
| `GOVERNANCE` | `0xa4952a887e67b01eccf68c7e56ada8e456cbf17e` | deployed |
| `GUARDIAN` | `0xfff40829f056cf6c9c80832852a0e6991847baae` | deployed |

## Precompiles

Precompiles are fixed genesis addresses. This table is the book's own `precompiles` block; the full set,
including the agent precompiles, which addresses contract code can reach and which are retired on this
network, is on [precompile addresses](/chain/precompile-addresses).

| Contract | Address | Status |
|---|---|---|
| `ModelDeploy` | `0x0000000000000000000000000000000000000100` | precompile (no code by design) |
| `ModelInference` | `0x0000000000000000000000000000000000000101` | precompile (no code by design) |
| `BatchInference` | `0x0000000000000000000000000000000000000102` | precompile (no code by design) |
| `ModelMetadata` | `0x0000000000000000000000000000000000000103` | precompile (no code by design) |
| `ModelBenchmark` | `0x0000000000000000000000000000000000000105` | precompile (no code by design) |
| `ModelEncryption` | `0x0000000000000000000000000000000000000106` | precompile (no code by design) |
| `TensorCommit` | `0x0000000000000000000000000000000000000107` | precompile (no code by design) |
| `MerkleVerifyTensor` | `0x0000000000000000000000000000000000000109` | precompile (no code by design) |
| `TensorMatmulQ16` | `0x000000000000000000000000000000000000010a` | precompile (no code by design) |
| `TensorDotQ16` | `0x000000000000000000000000000000000000010b` | precompile (no code by design) |
| `TensorSoftmaxQ16` | `0x000000000000000000000000000000000000010c` | precompile (no code by design) |
| `TensorReluQ16` | `0x000000000000000000000000000000000000010d` | precompile (no code by design) |
| `TensorLinearQ16` | `0x000000000000000000000000000000000000010e` | precompile (no code by design) |
| `TensorTransposeQ16` | `0x000000000000000000000000000000000000010f` | precompile (no code by design) |
| `BelnapAggregate` | `0x0000000000000000000000000000000000000110` | precompile (no code by design) |
| `RoutingInference` | `0x0000000000000000000000000000000000000111` | precompile (no code by design) |
| `Ed25519Verify` | `0x0000000000000000000000000000000000000120` | precompile (no code by design) |
| `Mldsa65Verify` | `0x0000000000000000000000000000000000000123` | precompile (no code by design) |
| `StarkVerify` | `0x0000000000000000000000000000000000000131` | precompile (no code by design) |
| `X402Eip712Verify` | `0x0000000000000000000000000000000000000200` | precompile (no code by design) |
| `X402TransferAuthVerify` | `0x0000000000000000000000000000000000000201` | precompile (no code by design) |
| `X402BatchPaymentVerify` | `0x0000000000000000000000000000000000000202` | precompile (no code by design) |
