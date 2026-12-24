import { afterEach, describe, expect, it, vi } from "vitest";
import { getChainStatus } from "@/lib/chain-status";
import networks from "@/content/chain/networks.json";

const genesis = networks.networks.find((entry) => entry.id === networks.current)!.genesisHash;

function rpc(head: unknown, hash = genesis, chain = "0x9d0c") {
  const entries: Record<string, unknown> = {
    eth_chainId: chain,
    eth_getBlockByNumber: { hash },
    eth_blockNumber: head,
  };
  vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => {
    const request = JSON.parse(String(init.body));
    return Response.json({ result: entries[request.method] });
  }));
}

afterEach(() => vi.unstubAllGlobals());

describe("Almanac network readout", () => {
  it("reads the current deployment before displaying a height", async () => {
    rpc("0xf0711");
    expect(await getChainStatus()).toEqual({ live: true, chainId: 40204, height: 984849 });
    expect(vi.mocked(fetch).mock.calls.map(([, init]) => JSON.parse(String(init?.body)).params))
      .toContainEqual(["0x0", false]);
  });
  it.each([["0x1", genesis], ["0x9d0c", "0xdeadbeef"]])("rejects a different network %s", async (chain, hash) => {
    rpc("0x10", hash, chain);
    expect(await getChainStatus()).toEqual({ live: false, chainId: 40204 });
  });
  it.each(["0x1oops", "0x", "0x01", "0x20000000000000", null, 100])("omits invalid height %s", async (head) => {
    rpc(head);
    expect(await getChainStatus()).toEqual({ live: false, chainId: 40204 });
  });
  it("does not invent a block number during an outage", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await getChainStatus()).toEqual({ live: false, chainId: 40204 });
  });
});
