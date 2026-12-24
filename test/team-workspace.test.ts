import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { teamWorkspace, useTeamWorkspace } from "@/lib/ecosystem/team-workspace";

describe("team workspace navigation", () => {
  beforeEach(() => {
    vi.stubEnv("ALMANAC_STORE_MODE", undefined);
    vi.stubEnv("ALMANAC_METADATA_TOKEN", undefined);
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "docs-preview.vercel.app");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("sends only an explicit team visit to the registered origin", () => {
    expect(teamWorkspace).toBe("https://citrate-atlas.vercel.app/ecosystem?view=team");
    for (const host of ["docs.citrate.ai", "docs-preview.vercel.app"]) {
      expect(useTeamWorkspace(host, "team")).toBe(true);
      expect(useTeamWorkspace(host, "public")).toBe(false);
      expect(useTeamWorkspace(host, undefined)).toBe(false);
      expect(useTeamWorkspace(host, ["team", "public"])).toBe(false);
    }
  });
  it("leaves local workspaces and unrelated origins alone", () => {
    for (const host of ["citrate-atlas.vercel.app", "docs.citrate.ai.example", "localhost:3000", null])
      expect(useTeamWorkspace(host, "team")).toBe(false);
  });
  it.each(["ALMANAC_STORE_MODE", "ALMANAC_METADATA_TOKEN"])("keeps the binding for %s", (name) => {
    vi.stubEnv(name, "configured");
    expect(useTeamWorkspace("docs.citrate.ai", "team")).toBe(false);
  });
});
