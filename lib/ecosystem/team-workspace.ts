import "server-only";

// Team data and the registered Identity callback live on the Atlas alias.
// The public site passes no cookies, repository names or return URL to it.
const teamOrigin = "citrate-atlas.vercel.app";
export const teamWorkspace = "https://" + teamOrigin + "/ecosystem?view=team";

export function useTeamWorkspace(host: string | null, view: unknown) {
  if (view !== "team" || !host || host === teamOrigin) return false;
  if (process.env.ALMANAC_STORE_MODE || process.env.ALMANAC_METADATA_TOKEN) return false;
  return host === "docs.citrate.ai" ||
    (process.env.VERCEL_ENV === "preview" && host === process.env.VERCEL_URL);
}
