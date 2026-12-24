import "server-only";

// The Blob SDK resolves Vercel's rotating project identity per request. A
// developer may instead provide an explicit token for an isolated store.
// Never let the SDK fall back to an unrelated default read/write credential.
export function blobCredentials(): { storeId: string } | { token: string } | null {
  const dedicated = process.env.ALMANAC_BLOB_READ_WRITE_TOKEN?.trim();
  if (dedicated) return { token: dedicated };
  // The CLI's managed integration may issue a store-specific access token
  // instead of workload OIDC. Require an explicit pin to the intended store.
  const pinned = process.env.ALMANAC_BLOB_STORE_ID?.trim();
  const managed = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (pinned) {
    if (!/^store_[A-Za-z0-9]{16}$/.test(pinned)) return null;
    if (managed) return managed.startsWith("vercel_blob_rw_" + pinned.slice(6) + "_")
      ? { token: managed } : null;
    if (process.env.BLOB_STORE_ID !== pinned) return null;
  }
  const storeId = process.env.BLOB_STORE_ID?.trim();
  if (!storeId || !/^(?:store_)?[A-Za-z0-9]{16}$/.test(storeId)) return null;
  if (managed) return null;
  return { storeId };
}
