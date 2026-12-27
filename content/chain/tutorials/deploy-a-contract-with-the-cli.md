---
title: Deploy a contract on a development chain with the CLI
codex_slug: /chain/tutorials/deploy-a-contract-with-the-cli
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/cli/src/commands/{contract.rs,signer.rs,network.rs}
surfaces: [CHAIN-cli-citrate, CHAIN-cli-contract]
audited_against_sha: 8588781c
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: feat/tok1b-sdk-20261226
updated: 2026-12-26T00:00:00Z
---

**Development networks only.** Direct contract creation is disabled on chain `40204`. For a testnet example [read an existing contract](/contracts/tutorials/read-a-contract). The [CLI migration guide](/chain/cli) describes supported operations.

Use this example on an isolated local Citrate development network that accepts the CLI's signed transactions and contract creation. It needs its own genesis and a different chain ID. You need [citrate-cli](/chain/cli), Bash, Solidity `solc` 0.8.20 or later in the 0.8 series, and a funded development account in the CLI keystore. Use a disposable development key.

## 1. Check the network and account

```bash
export CITRATE_RPC=http://127.0.0.1:8545
citrate-cli network status
citrate-cli account list
read -r -p "Development account address: " ACCOUNT
citrate-cli account balance "$ACCOUNT"
```

Check that the endpoint, chain ID, genesis and available funds match your local setup. Stop if any value differs or the network uses the [TOK1B genesis](/chain/genesis).

## 2. Compile the contract

Run this in a new working directory. The contract returns the integer `42` and takes no constructor arguments.

```bash
mkdir -p citrate-value-example
cd citrate-value-example
cat > Answer.sol <<'SOL'
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Answer {
    function value() external pure returns (uint256) {
        return 42;
    }
}
SOL
solc --evm-version paris --bin -o build Answer.sol
```

Use the creation bytecode in `build/Answer.bin`. For a contract with constructor parameters, append the ABI-encoded arguments to its creation bytecode. The CLI rejects nonempty `--args` on `deploy`.

## 3. Deploy and check the receipt

```bash
citrate-cli contract deploy build/Answer.bin --account "$ACCOUNT" --allow-foreign-chain
```

Unlock the account at the prompt. Review the sender, network and estimated fee before confirming. The CLI signs locally, submits the signed bytes and waits for a receipt. A successful deployment has status `0x1` and a contract address.

If the CLI reports no receipt after 120 seconds, copy the transaction hash and check its status before retrying.

```bash
read -r -p "Transaction hash: " TX
citrate-cli network transaction "$TX"
```

A pending transaction can still be included. A failed receipt can still cost gas.

## 4. Verify the deployed code and read the value

Copy the contract address from the successful deployment.

```bash
read -r -p "Deployed contract address: " CONTRACT
citrate-cli contract code "$CONTRACT"
citrate-cli contract read "$CONTRACT" 'value()'
```

The address should contain runtime code. The raw value is a 32-byte word ending in `2a`, hexadecimal for `42`. Both reads are free. A method that changes state needs a separate signed [contract call](/chain/cli#work-with-contracts).

## Source and verification

[Contract commands](https://github.com/CitrateNetwork/citrate-chain/blob/8588781c/cli/src/commands/contract.rs) and [transaction signing and receipts](https://github.com/CitrateNetwork/citrate-chain/blob/8588781c/cli/src/commands/signer.rs) at `8588781c`.
