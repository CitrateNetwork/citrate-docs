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
});
