import "server-only";
import type {Group} from "./model";

// Editorial reading paths. These describe the product surface, never eligibility,
// deployment status or a build dependency. The anonymous GitHub check comes first.
type Entry = [group: Group, title: string, summary: string, guide?: string, related?: string[]];
const catalog = new Map<string,Entry>([
  ["citrate-core", ["Applications","Citrate Core","Run a node, choose a local model and manage your wallet from the desktop.","/core/getting-started",["citrate-chain","citrate-node-agent","citrate-identity"]]],
  ["citrate-native", ["Applications","Native","Desktop wallet and agent client built with Slint.","/core/wallet",["citrate-chain","citrate-agent-runtime"]]],
  ["citrate-explorer", ["Applications","CitrateScan","Look up blocks, accounts and transactions on the network.","/chain/rpc",["citrate-chain"]]],
  ["citrate-comms", ["Applications","Comms","A team workspace for messaging and agent-assisted projects.",undefined,["citrate-identity","citrate-memories"]]],
  ["citrate-studio", ["Agents","Studio","Operate agents and inspect their work from a desktop console.","/core/agents",["citrate-agent-runtime","citrate-identity"]]],
  ["citrate-agent-runtime", ["Agents","Agent runtime","Run agent capsules with explicit capabilities.","/core/agent-sandbox",["citrate-chain"]]],
  ["citrate-quorum", ["Agents","Quorum","Route agent decisions through human review.","/core/approvals",["citrate-core"]]],
  ["citrate-memories", ["Agents","Memories","Connect agents to a shared knowledge graph over MCP.","/core/node-mcp",["citrate-agent-runtime"]]],
  ["nist-agent", ["Agents","NIST Agent","Run an agent with compliance and approval controls.",undefined,["citrate-agent-runtime"]]],
  ["citrate-inference-gateway", ["Compute & AI","Inference gateway","Send a model request through a metered API.","/sdks/inference-gateway",["citrate-chain","citrate-compute-pool"]]],
  ["citrate-compute-pool", ["Compute & AI","Compute pool","Coordinate training and inference across workers.",undefined,["citrate-cluster","nat"]]],
  ["citrate-cluster", ["Compute & AI","Cluster","Organize machines and GPUs into a compute cluster."]],
  ["nat", ["Compute & AI","NAT","Explore the model and training code for federated learning."]],
  ["citrate-identity", ["Identity","Identity","Sign in with a passkey and connect a wallet.","/sdks/identity",["citrate-bundler"]]],
  ["citrate-bundler", ["Identity","Bundler","Bundle account operations for embedded wallets.","/sdks/bundler",["citrate-chain"]]],
  ["citrate-pqc", ["Identity","PQC","Shared implementation of the network’s post-quantum primitives."]],
  ["citrate-chain", ["Network","Citrate Chain","Explore the node, consensus, execution and command-line tools.","/chain/network"]],
  ["citrate-node-agent", ["Network","Node agent","Supervise a node, send heartbeats and pin files.","/core/run-a-node",["citrate-chain"]]],
  ["citrate-coop", ["Network","Co-op contracts","Explore cooperative ownership and patronage contracts.",undefined,["citrate-chain"]]],
  ["citrate-sdk-js", ["Developer tools","TypeScript SDK","Connect a JavaScript or TypeScript application.","/sdks/js",["citrate-chain","citrate-inference-gateway"]]],
  ["citrate-sdk-python", ["Developer tools","Python SDK","Build a Python client for the network.","/sdks/python",["citrate-chain"]]],
  ["citrate-sdk-marketplace", ["Developer tools","Marketplace SDK","Integrate pay-per-call inference using x402.","/sdks/marketplace",["citrate-inference-gateway"]]],
  ["citrate-fed-types", ["Developer tools","Shared types","Use common Rust types across the federation."]],
  ["citrate-docs", ["Developer tools","Almanac","Read the documentation and try a read-only sandbox.","/sandboxes",["citrate-sdk-js","citrate-sdk-python"]]],
]);
const topics = new Map<string,Group>([
  ["citrate-app","Applications"], ["citrate-infrastructure","Network"], ["citrate-sdk","Developer tools"],
  ["citrate-compute","Compute & AI"], ["citrate-agents","Agents"], ["citrate-identity","Identity"],
]);
export function entry(name: string, tags: string[]): Entry | undefined {
  const listed = catalog.get(name);
  if (listed) return listed;
  const group = tags.map(t => topics.get(t)).find(Boolean);
  if (group) return [group, name, groupsDescription(group)];
}
function groupsDescription(group: Group) {
  return 'Published by CitrateNetwork in ' + group + '. See the repository for usage and setup.';
}
