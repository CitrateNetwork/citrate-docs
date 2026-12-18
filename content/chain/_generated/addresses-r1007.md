---
title: Contract addresses: r1007 (retired)
codex_slug: /chain/addresses/r1007
tier: public
org_scope: ~
source_kind: transcluded
source: citrate-chain/contracts/addresses/r1007/40204.root.json
surfaces: [CHAIN-addresses]
network: r1007
network_status: archived
book_sha256: 1b908e56f99ef14e0fe260d27e0ce837200ee4bb0884771b5a007ec66a93ca96
book_deployed_at: 2026-11-12T14:00:00Z
status: Implemented
created: 2026-09-07T00:00:00Z
author: Citrate team
nav_order: 7
---

> **Retired network.** r1007 is no longer the live chain (retired 2026-12-11). These addresses are a record. Do not send to them on the live chain: an address with no code accepts a value transfer and strands it. The live addresses are on [Contract addresses](/chain/addresses) (tok1b).

These are the contract addresses of network **r1007** on chain 40204 (Citrate Network).
The page is rendered at build time from the published package `@citratelabs/chain-config@0.3.0` (book sha256 `1b908e56f99ef14e`), which is the canonical federation address
book `citrate-chain/contracts/addresses/r1007/40204.root.json`. The addresses are not copied by hand. The book is for the chain whose block 0 is `0xcf68634502b4fca1e977ac8dd35aa006bb40c04208d5cd55f1c2b508bba96631`. Before you trust any address, check that `eth_getBlockByNumber("0x0", false)` on your RPC returns that hash.

At block 3801 (2026-11-12T16:10:30Z), 106 of the 106 application, membership and account-abstraction entries had code on r1007; rows marked **not deployed** had none. The live RPC now serves tok1b, so a `cast code` check against it says nothing about these rows.

Programs must not read this record. The live network is tok1b; no release of `@citratelabs/chain-config` carries its book, and the release on npm today carries a retired network, so read `citrate-chain/contracts/addresses/40204.json` directly and check its `genesisHash`. The RPC endpoint is `https://rpc.citrate.ai` and the
genesis deployer was `0xE92A75519e9915E57d88E4e207e4EbcB3664cf23`.

## Networks

- [tok1b](/chain/addresses/tok1b): current, block 0 `0xe369690404ecbcaeeeca7e9706ee0398e25c8d35e49c9752ff3fa94fdcdff82e`
- [r1007](/chain/addresses/r1007): retired 2026-12-11, block 0 `0xcf68634502b4fca1e977ac8dd35aa006bb40c04208d5cd55f1c2b508bba96631`
- [r1006](/chain/addresses/r1006): retired 2026-11-12, block 0 `0xa3651a272fe411948cbb4cf7cca4cee44be4248d32ab4376cea7636821c6cdd4`
- [r1005](/chain/addresses/r1005): retired 2026-11-10

## Core contracts

| Contract | Address | Status |
|---|---|---|
| `ModelRegistry` | `0x4c367f7742059b5bf39f6fbe5837ce6164afd33f` | had code on r1007 |
| `WrappedSALT` | `0xaa918302b94a4b0e75e01e019cc6b819b4f7c906` | had code on r1007 |
| `AgentDecisionRegistry` | `0x74eb3393d3be1b732adf5002334383dbfbe28f8d` | had code on r1007 |
| `SpecRegistry` | `0xba9aa1ca90de62d0857839420491899abb2826d4` | had code on r1007 |
| `IPFSIncentives` | `0xce5e13bf7c9d7320b4cafd0ef326febfba95dd52` | had code on r1007 |
| `X402Facilitator` | `0x0c5167e9b1db3423ad2c068edc51da84db03dc44` | had code on r1007 |
| `X402Paywall` | `0x30e1dcca7a222fdaeef2e1410d2d49ee8fb9ab44` | had code on r1007 |
| `ContributionAccounting` | `0x621395beb46a6f59c0e3a94ba5248db94af1896f` | had code on r1007 |
| `NematocystSlashing` | `0xce8dc4f9bd74729f275a84184cf245f5aad7cbf1` | had code on r1007 |
| `MarketMakerAllocation` | `0x63dd6c064db0c54513b6711887a2c9284b755348` | had code on r1007 |
| `ModelMarketplace` | `0xb7ea46dc2ecaed8595149b415f25e5b7d806278a` | had code on r1007 |
| `InferenceRouter` | `0x165b811cdf1edd330d3ed77b87da38e9e0c9bd0f` | had code on r1007 |
| `LoRAFactory` | `0x62e9aabec26288e60db2503f518eacf9cdcc8890` | had code on r1007 |
| `LearningPool` | `0xba5c9c886d65a969d02e40d7fbbade316ad81e66` | had code on r1007 |
| `LearningCycleManager` | `0xff400ad31c9f203d4a0a0d744833a135ac951268` | had code on r1007 |
| `ClassroomRegistry` | `0xe2b56b2bfcaeb3c8d14400184eab01bbc980cc05` | had code on r1007 |
| `MentorMatcher` | `0xa29d2ad464c579de580ce72951f1d01f48d49879` | had code on r1007 |
| `ComputeVerifier` | `0xbaa6cc72886a5958e3902470fca17d471e563449` | had code on r1007 |
| `ComputeMarketplace` | `0x2fec2ac1dde3a1a749c84d487738904cd2ed50c2` | had code on r1007 |
| `ComputePool` | `0x7fbe2cb7c983d7b732fb2b8cb91fbbb2ee841787` | had code on r1007 |
| `HeartbeatMonitor` | `0x7add85321992306e106a82345bc7867a5c557747` | had code on r1007 |
| `DisputeResolution` | `0xbc3f09bd846bdb04f70b7b905fc5d34801b1f14a` | had code on r1007 |
| `ComputePricingOracle` | `0xc3b66ef29726dfd3bb27e7c841efa664634a5027` | had code on r1007 |
| `StablecoinTreasury` | `0xb2c19472903ab7d9298ac1dabdfd37b2e3b25158` | had code on r1007 |
| `BulkComputeGateway` | `0x37a9dec7ea9b7e7ef6fd9d094540d22933ddd8d0` | had code on r1007 |
| `TestnetFarmingAccounting` | `0x866b40857af3105043c1c932f8728a3058173839` | had code on r1007 |
| `TreasuryGovernor` | `0xf3591f9ec1738508f648dfc252d4a3493a1dfd6c` | had code on r1007 |
| `InstitutionalVault` | `0x9fea5d6bcfa82fa5879a7061381b40647aa67938` | had code on r1007 |
| `ClassroomClusterV1` | `0x6015f82f95762e3a31205a4f6c391410652301f9` | had code on r1007 |
| `BudgetAllocation` | `0xcc98a91155e170bdc4d92b2d425dd13b44cdb4cf` | had code on r1007 |
| `CashoutRequest` | `0x82775eadc5803861f99d90b43dc6ebc0390edaff` | had code on r1007 |
| `AIModelRegistryPortable` | `0xda30a0408b1690afa739fb63901a6608547f4da6` | had code on r1007 |
| `AIInferenceRouterPortable` | `0x02912ede26224b5ab217f30a2b66e285d914f03d` | had code on r1007 |
| `AILearningCycleCorePortable` | `0x696e330dfca80a870dbcaf4d0b08155d0b828e2c` | had code on r1007 |
| `ModelAccessControl` | `0xb562faf611c903de86976f519401c967b8f8f97b` | had code on r1007 |
| `TEEAttestationRegistry` | `0xa6b7a6c1e6a7388a29352bd12a26cbc25c63c4da` | had code on r1007 |
| `ComputePoolTraining` | `0x736034d7a01f1e9c1812c6404564e64cf22decbc` | had code on r1007 |
| `ValidatorRegistry` | `0xf511327ef586908bc34990621e3624d5de4131cd` | had code on r1007 |
| `CitrateMemberSBT` | `0x883165132776171fbcfde2d3c789ef5bdb0d060d` | had code on r1007 |
| `MemberBond` | `0x25118a63b614901c1871fef91b447602e11e1e9b` | had code on r1007 |
| `MembershipStakeVaultImpl` | `0x46eae8b70644f5d3e0c67faa16a9f2383246f211` | had code on r1007 |
| `MembershipStakeVault` | `0xd6632ea2179d047d2460f1de90abcc519839555e` | had code on r1007 |
| `EduForwarder` | `0x9fb93ee5607accb7ac3cff7987f2ed9528caacce` | had code on r1007 |
| `GovernanceTimelock` | `0x038bc87f5c0a0204127e47f4f6cc5348094dd467` | had code on r1007 |
| `GovernanceMultisig` | `0x3975c796e3ca6825de3c8ac7dae0820a1c0b2c5c` | had code on r1007 |
| `GuardianTimelock` | `0x1f1883c468a145d3dd8771a72182e74aa4c70200` | had code on r1007 |
| `GuardianMultisig` | `0xc6ed3ed2a3a302f1ed2249fb43e94808c9fbaf1d` | had code on r1007 |
| `GuardianCanceller` | `0xf84cb95142c876d44df1ea0c817838b440a4256d` | had code on r1007 |
| `TeamVesting_team_1` | `0x2a60d582019e002dce914c8a24f28435605a47be` | had code on r1007 |
| `FederatedRoundLedger` | `0x25fc02fbfad9589d0dde84f858d0962bfa0253c5` | had code on r1007 |
| `PatronageLedger` | `0x41f68b9e710585b064459a0ec706148fbf503659` | had code on r1007 |
| `AgentDecisionRegistryV2` | `0xbd7996c4fde4116cbeaf0c796378f45828b135b2` | had code on r1007 |
| `AgentSBT` | `0xa087094ffaaf774c22d594520b39e3b1a66e32f2` | had code on r1007 |
| `AggregationChallenge` | `0x88128d3f666f46f8d6aa5aa2e72c07379d2c560e` | had code on r1007 |
| `AnchorRegistry` | `0xab87534ef027b52bb6233e889f758767127bf47a` | had code on r1007 |
| `BenchmarkRegistry` | `0x1231b7629d7febd3bf24b0ce8788b944b10242c5` | had code on r1007 |
| `CapsuleRegistry` | `0x46a3a5be60d919f30de3cb3d545709c557e9ef02` | had code on r1007 |
| `ComplianceRegistry` | `0xd504c9ac2a36b6ac13150d14315e27977971c145` | had code on r1007 |
| `ComputePoolPipeline` | `0xafa0a4a75b4e135930eff30c856612904bf3eafd` | had code on r1007 |
| `FacilitySBT` | `0x5980214bea79d4174df69d604f913bd469adca4c` | had code on r1007 |
| `FacilitySBTImpl` | `0x58ac5816c42a3d293552fe368c4db53b89edb02c` | had code on r1007 |
| `IPFSIncentivesV2` | `0x23ae921cc49ed1dd3435696a274608605335b2dd` | had code on r1007 |
| `IPFSIncentivesV3` | `0xc596caab803219f0f5b7e8639c0cfd3b3248b268` | had code on r1007 |
| `InstitutionTreeV1` | `0x539315c9f43580d67e572b9ec305f5aa167f52c1` | had code on r1007 |
| `KYCRegistry` | `0x4270895ff826b1093976f892fba8ae02fb8fdf5d` | had code on r1007 |
| `NetworkSBT` | `0x7e7a5a040efc5d7f1900ecc25e0e7f775b417345` | had code on r1007 |
| `NetworkSBTImpl` | `0x01d34046343a171ec7cd4db8978adbab095ef955` | had code on r1007 |
| `OrganizationSBT` | `0x960bc81a48f29cf1912ac29b2b15203ebd35dda6` | had code on r1007 |
| `SkillRegistry` | `0xbedad7a474785ecb27fc0aa02ca583bdb3761a49` | had code on r1007 |
| `AppRegistry` | `0xe6fa75fb5aca6b0824edd5cfd3efeaa5d82ea2e4` | had code on r1007 |
| `AuditBundleRegistry` | `0x784a6fbc97766b000998b00e38ad1110461ca984` | had code on r1007 |
| `CapabilityGrant` | `0xcc0e43ba3cee0de6a5d1942bce41d1d48584671e` | had code on r1007 |
| `ClassificationRegistry` | `0xdbf07d10f27011d0a7bbb0e73804393854c4ff11` | had code on r1007 |
| `ContradictionLedger` | `0xbe6d4e2ccb72181588c25e0689ec5a662f7fea95` | had code on r1007 |
| `CrossOrgEnvelope` | `0x5685fc31158553d7f93f01c7ee0f5871eaeb2949` | had code on r1007 |
| `CrossOrgIndex` | `0xb35adeca982129687aa07b03ad446f48bf0db010` | had code on r1007 |
| `DefensePrimeComplianceRegistry` | `0xabfe0c9d358ce8af37dc4d50aa4eaebdb250c914` | had code on r1007 |
| `DefensePrimeFLScopeIndex` | `0x9ee2bf0fac5b57ee83431ae8a76a3085d846212b` | had code on r1007 |
| `EntityRegistry` | `0x7cac6481c4352a00a443da2d07bc558282bd5099` | had code on r1007 |
| `GovernanceProtocolFactory` | `0xa37244e0097e02328fd5e32d1392e72f49edbda1` | had code on r1007 |
| `GovernanceTemplateRegistry` | `0xbbc275117f157affdf7a50c067dfa1cf73baa5bf` | had code on r1007 |
| `MeetingRegistry` | `0x3295ba290f983071fa6924a91ec6417a11fe4b4c` | had code on r1007 |
| `MoqRegistry` | `0x019b077cb8188150fa1d563e01107d13e827a574` | had code on r1007 |
| `MultiSigEnvelope` | `0x7e893a47434486f39bfa4cd157e5346315371f48` | had code on r1007 |
| `PartProvenanceRegistry` | `0x5d8362d8ebdf4a6a20a7164d7865f6ed30d40142` | had code on r1007 |
| `PolicyBinding` | `0x2e7b88f0c5ced218c9a825ef2510900aaa625923` | had code on r1007 |
| `Quorum.AnchorRegistry` | `0x902d63e13fadd0669ad8ebfc03fbfe78f8fc4a21` | had code on r1007 |
| `ReleaseManifestRegistry` | `0xd6a8b3134340ca1e78843db5eb6640b1dbbc8b20` | had code on r1007 |
| `RoleEscalation` | `0x6c3f7903d12c28b976d8170e3a5639ec420cb65c` | had code on r1007 |
| `RoleGrantTenantIndex` | `0x1309f2120e69fd9598ccf171b70d645033c358e9` | had code on r1007 |
| `Sortition` | `0xab30a3db0b5904fefe62bd7ec7292bc32f36628e` | had code on r1007 |
| `SponsorEvidenceRegistry` | `0x2d04435e49393d7816f4e35e5c8406e76ab99cf1` | had code on r1007 |
| `SupplierRegistry` | `0x8cff9083202b19a8201d5cdeadbfca41fedc5efc` | had code on r1007 |
| `TenantHierarchy` | `0x92f2bc7e1b33841de1b138fe28cf202222562cc3` | had code on r1007 |
| `TinaWorkpaperRegistry` | `0x086f128ed3babdfde8b556bb9458216e6e720b52` | had code on r1007 |
| `TripwireRegistry` | `0x6da8d9fe0647ef68930d917aebdfdd5f379af6e8` | had code on r1007 |
| `VoteAllowance` | `0xc98df3ede1d913e5c304be9e1239db90f56343a0` | had code on r1007 |

## Membership

The membership soulbound token and stake vault are top-level entries in the book. They are deployed by
nonce rather than through the CREATE2 factory, so their addresses can change at every new genesis; always
read them from the book.

| Contract | Address | Status |
|---|---|---|
| `CitrateMemberSBT` | `0x883165132776171fbcfde2d3c789ef5bdb0d060d` | had code on r1007 |
| `MembershipStakeVault` | `0xd6632ea2179d047d2460f1de90abcc519839555e` | had code on r1007 |

## Account abstraction

The Citrate Keyring account stack (ERC-4337). See [the Keyring section](/aa/identity) for how these fit
together.

| Contract | Address | Status |
|---|---|---|
| `EntryPoint` | `0x97d5391a647429233e202f99231743c53a648f3c` | had code on r1007 |
| `CitrateWallet` | `0x2d742b98d867fc7363f530dd6d756622e4eb768d` | had code on r1007 |
| `CitrateWalletFactory` | `0x6ee3b59099c9c812cdf1c9e7e6ff166b2558434c` | had code on r1007 |
| `CitratePaymaster` | `0x5a1e2d73f8154a01a78b56e551c977cb8327ff56` | had code on r1007 |
| `WebAuthnP256Validator` | `0x0f421a99a0b8f6138dea12f45a523cb896d09fc7` | had code on r1007 |
| `CitrateECDSAValidator` | `0xd2d35421379ae5b461e216bfcdd1b7e6a64bbc40` | had code on r1007 |
| `GuardianRecoveryModule` | `0x0a909769160c1945401b8f37a9310d37dbb6a891` | had code on r1007 |

## Precompiles

Precompiles are fixed genesis addresses. This table is the book's own `precompiles` block; the full set,
including the agent precompiles and which addresses contract code can reach, is on
[precompile addresses](/chain/precompile-addresses).

| Contract | Address | Status |
|---|---|---|
| `ModelDeploy` | `0x0000000000000000000000000000000000000100` | precompile (no code by design) |
| `ModelInference` | `0x0000000000000000000000000000000000000101` | precompile (no code by design) |
| `BatchInference` | `0x0000000000000000000000000000000000000102` | precompile (no code by design) |
| `ModelMetadata` | `0x0000000000000000000000000000000000000103` | precompile (no code by design) |
| `ModelBenchmark` | `0x0000000000000000000000000000000000000105` | precompile (no code by design) |
| `ModelEncryption` | `0x0000000000000000000000000000000000000106` | precompile (no code by design) |
| `TensorCommit` | `0x0000000000000000000000000000000000000107` | precompile (no code by design) |
| `InferenceProofVerify` | `0x0000000000000000000000000000000000000108` | precompile (no code by design) |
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
| `X402Eip712Verify` | `0x0000000000000000000000000000000000000200` | precompile (no code by design) |
| `X402TransferAuthVerify` | `0x0000000000000000000000000000000000000201` | precompile (no code by design) |
| `X402BatchPaymentVerify` | `0x0000000000000000000000000000000000000202` | precompile (no code by design) |
