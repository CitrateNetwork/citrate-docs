---
title: Deploy a contract with the CLI
codex_slug: /chain/tutorials/deploy-a-contract-with-the-cli
tier: public
org_scope: ~
source_kind: authored
source: citrate-chain/cli/src/commands/{contract.rs,signer.rs,network.rs}
surfaces: [CHAIN-cli-citrate, CHAIN-cli-contract]
audited_against_sha: bcffc385
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Deploy a small Solidity contract to Citrate testnet, check the receipt, and read its value back. The deployment spends testnet SALT for gas. For a free read using an existing contract, [inspect the round ledger](/contracts/tutorials/read-a-contract).

You'll need [citrate-cli](/chain/cli), Bash, the Solidity compiler `solc` 0.8.20 or later in the 0.8 series, and a funded testnet account in your CLI keystore.

## 1. Check the network and account

```bash
export CITRATE_RPC=https://rpc.citrate.ai
citrate-cli network status
citrate-cli account list
read -r -p "Public deployer address: " ACCOUNT
citrate-cli account balance "$ACCOUNT"
```

Check chain ID `40204` and the [genesis hash](/chain/addresses). Use the public address of your funded test account. If you need a new account, run `citrate-cli account create` and fund the resulting address before continuing.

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
citrate-cli contract deploy build/Answer.bin --account "$ACCOUNT"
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

[Contract commands](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/cli/src/commands/contract.rs) and [transaction signing and receipts](https://github.com/CitrateNetwork/citrate-chain/blob/bcffc385/cli/src/commands/signer.rs) at `bcffc385`.
