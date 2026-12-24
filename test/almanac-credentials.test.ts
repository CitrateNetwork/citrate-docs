import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { blobCredentials } from "@/lib/ecosystem/blob-credentials";

beforeEach(() => {
  for (const name of ["BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN", "ALMANAC_BLOB_READ_WRITE_TOKEN", "ALMANAC_BLOB_STORE_ID"]) {
    vi.stubEnv(name, "");
  }
});

it("requires a matching store pin for managed integration credentials", () => {
  vi.stubEnv("ALMANAC_BLOB_STORE_ID", "store_0123456789abcdef");
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_differentstore01_credential");
  expect(blobCredentials()).toBeNull();
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_0123456789abcdef_credential");
  expect(blobCredentials()).toEqual({token:"vercel_blob_rw_0123456789abcdef_credential"});
});
afterEach(() => vi.unstubAllEnvs());

it("never borrows a default store token on an unrelated deployment", () => {
  expect(blobCredentials()).toBeNull();
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "other");
  vi.stubEnv("BLOB_STORE_ID", "store_0123456789abcdef");
  expect(blobCredentials()).toBeNull();
});

it("uses a project connection or explicitly dedicated credential", () => {
  vi.stubEnv("BLOB_STORE_ID", "store_0123456789abcdef");
  expect(blobCredentials()).toEqual({ storeId: "store_0123456789abcdef" });
  vi.stubEnv("ALMANAC_BLOB_READ_WRITE_TOKEN", "scoped");
  expect(blobCredentials()).toEqual({ token: "scoped" });
});

it.each(["unconfigured", "../dev", "https://example.com"])("rejects invalid store IDs", id => {
  vi.stubEnv("BLOB_STORE_ID", id);
  expect(blobCredentials()).toBeNull();
});
