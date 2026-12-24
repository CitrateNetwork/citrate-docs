---
title: Connect your machines
codex_slug: /core/fleet-wizard
tier: public
source_kind: authored
source: citrate-core/src-tauri/src/fleet*.rs, src/fleet, docs/FLEET_WIZARD_RUNBOOK.md, src/net/LinkMachineSheet.tsx, src/net/ConnectChoice.tsx, src/surfaces/Cluster.tsx, src/surfaces/AddMachineSheet.tsx, src/surfaces/clusterBoard.ts
surfaces: [CORE-cluster]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-10-04T00:00:00Z
branch: codex/ecosystem-almanac
updated: 2026-12-23T00:00:00Z
author: Larry Klosowski + Claude Opus 5.5
nav_order: 12
---

Open **Machines** in the sidebar or **Node › Machines**. Pair two computers you own or select a group to see which machines are connected to its cluster.

## Pair a second computer

[Install Citrate Core](/core/install) on both computers. Keep both apps open and use a private channel to transfer the pairing link.

1. On the first computer, choose **Add a machine** and select the network both computers can use.
2. Choose **Continue**. If Core cannot reach the network, connect to it and choose **Check again**.
3. Choose **Make a pairing link**. The link works once and expires after ten minutes.
4. On the second computer, open **Machines › Join with a link**. Scan the code or paste the link. Check the machine details, then choose **Pair with this machine**.
5. Compare the six-digit codes on the two screens. If they differ, remove the unexpected machine and create a new link.

### Choose a network

| Choice | When to use it |
|---|---|
| **Use your own Tailscale** | Both computers belong to your Tailscale network. They can be in different locations. |
| **Cloudflare WARP** | Both computers belong to the same Cloudflare Zero Trust organization and it allows device-to-device traffic. |
| **Same local network** | Both computers are on a home or office network that lets devices reach one another. Guest Wi-Fi often isolates devices. |

**Check again** reads the network settings. Sign in to Tailscale or configure WARP in the corresponding app.

## Check a group cluster

Choose a **Group** and select **Join cluster** to connect this computer. Find **This machine** in the device list, then select another machine to inspect its connection and reported capacity. An unknown reading means the machine has not supplied a value.

Use **Leave cluster** to disconnect from that cluster. You can still open [group chat](/core/groups).

## If the connection fails

- Choose **Retry groups** if the group list could not load. Confirm that you joined the group with the account you are using.
- Use **Check the firewall** to inspect local connectivity. Core leaves the firewall rules as they are.
- For an expired or used link, make a fresh one on the first computer. Keep that computer awake until pairing finishes.
