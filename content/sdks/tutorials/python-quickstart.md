---
title: Python quickstart
codex_slug: /sdks/python/tutorials/python-quickstart
tier: public
org_scope: ~
source_kind: authored
source: citrate-sdk-python/citrate_sdk/client.py
surfaces: [SDK-PY-client]
audited_against_sha: 237b164
status: Implemented
created: 2026-06-17T00:00:00Z
author: Citrate team
branch: codex/ecosystem-almanac
---

Read a public address's testnet balance and pending nonce with Python. This script works without a signing key or funded account.

## 1. Install the client

Use Python 3.10 or later. In a new project directory on macOS or Linux, create and activate a virtual environment.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install citrate-labs-sdk
```

The distribution is `citrate-labs-sdk`. Import it as `citrate_sdk`.

## 2. Read an account

Save the script as `account.py`.

```python
import json
import os
import re
import sys

from citrate_sdk import CitrateClient

if len(sys.argv) != 2 or not re.fullmatch(r"0x[0-9a-fA-F]{40}", sys.argv[1]):
    raise SystemExit("Pass a public 20-byte address beginning with 0x")

address = sys.argv[1]
client = CitrateClient(rpc_url=os.getenv("CITRATE_RPC_URL") or "https://rpc.citrate.ai")
chain_id = client.get_chain_id()
if chain_id != 40204:
    raise SystemExit("Expected Citrate testnet")

print(json.dumps({
    "chainId": chain_id,
    "address": address,
    "balanceWei": str(client.get_balance(address)),
    "nonce": client.get_nonce(address),
}, indent=2))
```

## 3. Run it

Copy a public address from Core or the [address book](/chain/addresses). Run these commands in Bash.

```bash
read -r -p "Public address: " ADDRESS
python account.py "$ADDRESS"
```

`balanceWei` is the latest balance in base units. The script writes it as a string so JSON consumers can preserve large integers. The nonce includes pending transactions. Both values can be zero.

To use a local node, run `CITRATE_RPC_URL=http://127.0.0.1:8545 python account.py "$ADDRESS"`. If you get a connection error, check that [the node is running](/operators/run-a-node) and listening on the specified port.

## Next steps

Compare the output with the [JavaScript example](/sdks/tutorials/first-app-with-sdk-js) for the same address. Before adding a signer, check the [network identity](/chain/genesis) and review the [Python SDK](/sdks/python).

## Source and verification

[Python client](https://github.com/CitrateNetwork/citrate-sdk-python/blob/237b164/citrate_sdk/client.py) and [package metadata](https://github.com/CitrateNetwork/citrate-sdk-python/blob/237b164/pyproject.toml) at `237b164`.
