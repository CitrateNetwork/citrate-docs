import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (page: string) =>
  readFileSync(new URL(`../content/sdks/${page}.md`, import.meta.url), "utf8");
const reference = read("_generated/api-reference");

describe("committed SDK reference", () => {
  it.each(["js", "python"])("uses the reviewed %s revision", (language) => {
    const sha = read(language).match(/^audited_against_sha: ([a-f\d]{7,40})$/m)?.[1];
    expect(sha).toBeDefined();
    expect(reference).toContain(`citrate-sdk-${language}@${sha}`);
  });

  it("keeps the recovery example read-only and separates operation and transaction hashes", () => {
    const example = read("js").split("### Recover a transfer receipt")[1]?.split("## Deploy contracts")[0] ?? "";
    expect(example).toContain("aa.memberReceipt(bundler, pending, { chain, fromBlock, toBlock })");
    expect(example).toContain("receipt.userOpHash");
    expect(example).toContain("receipt.txHash");
    expect(example).toContain("receipt.success");
    expect(example).not.toMatch(/sendMemberTransfer|eth_sendUserOperation/);
    expect(read("bundler")).toContain("/sdks/js#recover-a-transfer-receipt");
  });

  it("includes member calls, multiline Python declarations and actual CLI help", () => {
    for (const symbol of ["deriveMemberAccount", "inspectMemberAccount", "sendMemberTransfer",
      "memberReceipt", "MemberReceiptRecovery", "verify_id_token", "MemoryClient"]) {
      expect(reference).toContain("| `" + symbol + "` |");
    }
    expect(reference).toMatch(/^usage: citrate .*doctor/m);
    expect(reference).toMatch(/^    doctor\s+Check RPC/m);
    expect(reference).toMatch(/### Legacy identity wallets[^#]*predictWalletAddress/);
  });

  it("places Python identity helpers under their importable modules", () => {
    const sections = reference.split(/^### /m);
    for (const [module, symbol] of [
      ["pkce", "create_pkce"],
      ["jwt", "verify_id_token"],
      ["client", "build_siwe_message"],
    ]) {
      const matches = sections.filter((section) => section.includes("| `" + symbol + "` |"));
      expect(matches.map((section) => section.split("\n")[0])).toEqual([`citrate_sdk.identity.${module}`]);
    }
  });

  it("distinguishes local permit refusal from the legacy server response", () => {
    const guide = read("identity");
    for (const method of ["requestDeployPermit", "request_deploy_permit"]) {
      expect(guide).toContain(`IdentityClient.${method}`);
    }
    expect(guide).toContain("NotOnThisNetworkError");
    expect(guide).toContain("before sending an HTTP request");
    expect(guide).toContain("HTTP 410");
  });
});
