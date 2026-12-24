import "server-only";
import { rpcCall } from "@/lib/sandbox/rpc";
import networks from "@/content/chain/networks.json";

export const testnetChainId = networks.chainId;
const genesis = networks.networks.find((network) => network.id === networks.current)?.genesisHash;
const unavailable = { live: false, chainId: testnetChainId } as const;

// The testnet keeps its chain ID across resets. Only show a height for the
// deployment in the address book, even if the configured endpoint changes.
export async function getChainStatus() {
  if (!genesis) return unavailable;
  try {
    const [chain, first, head] = await Promise.all([
      rpcCall("eth_chainId"),
      rpcCall("eth_getBlockByNumber", ["0x0", false]),
      rpcCall("eth_blockNumber"),
    ]);
    if (!chain.ok || !first.ok || !head.ok) return unavailable;
    if (typeof chain.result !== "string" || chain.result.toLowerCase() !== "0x" + testnetChainId.toString(16))
      return unavailable;
    const block = first.result;
    if (!block || typeof block !== "object" || !("hash" in block) ||
        typeof block.hash !== "string" || block.hash.toLowerCase() !== genesis.toLowerCase())
      return unavailable;
    if (typeof head.result !== "string" || !/^0x(?:0|[1-9a-f][0-9a-f]*)$/i.test(head.result))
      return unavailable;
    const height = Number(head.result);
    if (!Number.isSafeInteger(height)) return unavailable;
    return { live: true, chainId: testnetChainId, height } as const;
  } catch {
    return unavailable;
  }
}
