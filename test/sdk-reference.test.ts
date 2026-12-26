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

  it("includes member calls, multiline Python declarations and actual CLI help", () => {
    for (const symbol of ["deriveMemberAccount", "inspectMemberAccount", "sendMemberTransfer",
      "memberReceipt", "verify_id_token", "MemoryClient"]) {
      expect(reference).toContain("| `" + symbol + "` |");
    }
    expect(reference).toMatch(/^usage: citrate .*doctor/m);
    expect(reference).toMatch(/^    doctor\s+Check RPC/m);
    expect(reference).toMatch(/### Legacy identity wallets[^#]*predictWalletAddress/);
  });
});
