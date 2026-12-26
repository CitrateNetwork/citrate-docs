---
title: Connect your machines
codex_slug: /core/fleet-wizard
tier: public
source_kind: authored
source: citrate-core/src-tauri/src/fleet*.rs, src/fleet, docs/FLEET_WIZARD_RUNBOOK.md, src/net/LinkMachineSheet.tsx, src/net/ConnectChoice.tsx, src/surfaces/Cluster.tsx, src/surfaces/ClusterConnections.tsx, src/surfaces/meshSwitch.ts, src/surfaces/AddMachineSheet.tsx, src/surfaces/clusterBoard.ts, release/flags.json
surfaces: [CORE-cluster]
audited_against_sha: 61de002a
status: Implemented, Citrate Core 0.6.8 alpha
created: 2026-10-04T00:00:00Z
branch: codex/almanac-canonical-dec26
updated: 2026-12-26T00:00:00Z
author: Larry Klosowski + Claude Opus 5.5
nav_order: 12
---

Open **Machines** in the sidebar or **Node › Machines**. Choose **Add a machine** to pair your computers. To see which devices in a group can reach each other, select a **Group** and open **Group connections**.

![Machines on macOS shows Private mesh off, the group selector and the two buttons for pairing computers.](/images/core/0.6.8/machines.webp)

*Core 0.6.8.*

Pairing adds a computer to your device list. Direct connections between group machines use **Private mesh**, which is off by default in 0.6.8. Only an operator can enable it in this release. With the mesh off, you can still pair computers and use [group chat](/core/groups).

## Pair a second computer

[Install Citrate Core](/core/install) on both computers. Keep both apps open and use a private channel to transfer the pairing link.

### Choose a network

On the first computer, choose **Add a machine**. Select a network both computers can use.

![The Link a machine window offers Tailscale, Cloudflare WARP and a shared local network.](/images/core/0.6.8/link-machine.webp)

*Core 0.6.8.*

| Choice | When to use it |
|---|---|
| **Use your own Tailscale** | Both computers belong to your Tailscale network. They can be in different locations. |
| **Cloudflare WARP** | Both computers belong to the same Cloudflare Zero Trust organization and it allows device-to-device traffic. |
| **Same local network** | Both computers are on a home or office network that lets devices reach one another. Guest Wi-Fi often isolates devices. |

Choose **Continue**. If Core cannot reach the network, connect to it and choose **Check again**. For Tailscale or WARP, sign in to the corresponding app first.

### Make and check the pairing link

1. On the first computer, choose **Make a pairing link**, then **Copy link**. The link works once and expires after ten minutes. Leave this window open.
2. On the second computer, open **Machines › Join with a link**. Paste the pairing link and choose **Read the link** to preview the other computer's details.
3. Check the machine name, then choose **Pair with this machine**.
4. Compare the six-digit codes on the two screens. If they differ, remove the unexpected machine and create a new link.

![The second computer's Join with a link window has a field for the pairing link and a Read the link button.](/images/core/0.6.8/join-with-link.webp)

*Core 0.6.8.*

## Check a group cluster

1. Choose a **Group** and select **Join cluster** to add this computer to its cluster.
2. Under **Group connections**, choose **Refresh connections**. Check the time of the reading. If you see **Unknown**, read the reason next to it.
3. Select **This machine** or another device to inspect it. When the mesh is on, **Connected only** filters the list to online peers. One member can have multiple devices.

Use **Leave cluster** to disconnect from that cluster. You keep your group membership. Check [node peers](/core/run-a-node#check-sync) and the [training coordinator](/core/groups#check-the-three-signals) separately.

## If the connection fails

- Choose **Retry groups** if the group list could not load. Confirm that you joined the group with the account you are using.
- Use **Check the firewall** to inspect local connectivity. Core leaves the firewall rules as they are.
- For an expired or used link, make a fresh one on the first computer. Keep that computer awake until pairing finishes.
