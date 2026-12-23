---
created: 2026-12-22T22:20:00Z
branch: codex/ecosystem-almanac
author: Codex
status: active
---

# Ecosystem map

Open [/ecosystem](https://docs.citrate.ai/ecosystem) on a deployment that includes this branch.
Choose a topic, select a repository, then open its guide, code, issues or projects. Use the tree
to read all names without zooming. Map positions reset when you change focus. Add a repository
to Ideas to keep a sketch, annotate a node and draw a connection. The sketch describes an idea.
Only a reviewed engineering change can add a real dependency.

## Discovery and visibility

The public inventory reads all pages of the anonymous GitHub organization endpoint when
the page opens or the refresh button is pressed. Repository ownership, the two visibility
fields, the archive and disabled flags, and fork status are checked on the server.
An error on any page fails the request. GitHub's anonymous request limits apply.
There is no fallback to an old public snapshot.

The existing application and infrastructure guides are mapped in
[the catalog](lib/ecosystem/catalog.ts). Give new public repositories one of these GitHub
topics for automatic inclusion. A missing or unfamiliar category keeps the project off the
community map. Add a catalog entry to supply a custom title, guide and reading path.

| Topic | Section |
|---|---|
| citrate-app | Applications |
| citrate-infrastructure | Network |
| citrate-sdk | Developer tools |
| citrate-compute | Compute & AI |
| citrate-agents | Agents |
| citrate-identity | Identity |

A public map connection is a suggested reading path. On the team map a directed arrow points
from a consumer to a declared dependency in the reviewed snapshot. The snapshot may include
documentation and design relationships. Verify the implementation before assuming a network call.
New team projects appear under Organization after discovery, even without a review.
Direct mode reads GitHub on request. Private sync mode shows the last successful GitHub import
and its date. Reloading the page reads that stored import. It cannot trigger a new GitHub scan.
GitHub still checks each user's permission to open project links.

## Connecting the team view

1. Register the exact HTTPS callback origin for the Citrate Atlas client with Citrate Identity.
   Configure OIDC_CLIENT_ID and OIDC_AUDIENCE as citrate-atlas. Use the issuer, authorization,
   token and JWKS URLs from [.env.example](.env.example), with openid and profile scopes.
   OIDC_REDIRECT_URI must be the same deployment origin followed by /api/auth/callback.
   Use a stable, registered preview hostname. A random preview URL cannot reuse a production
   callback. Do not enable development authentication.
2. **Private sync mode.** Set ALMANAC_STORE_MODE to private-blob. Connect an isolated private
   Vercel Blob store and set ALMANAC_BLOB_STORE_ID to its exact store identifier. Use a
   project with trusted deployments only. Never bind a private store to unrestricted pull request
   builds. The server checks the store pin against the integration credential. It can also
   use the corresponding Vercel workload identity when the integration provides BLOB_STORE_ID.
   Use one store per trust boundary. The authorized publisher writes the reviewed snapshot and
   minimal GitHub metadata to almanac/v1/github-inventory.json. The board uses a separate
   almanac/v1/team-board.json object. Conditional writes protect both from replacement by
   stale writers. The team API bypasses the Blob cache and checks the identity on each request.
   A missing or invalid source fails closed. This mode requires no GitHub token on Vercel.
3. **Direct mode.** As an alternative, leave ALMANAC_STORE_MODE unset.
   Set ALMANAC_METADATA_TOKEN to a read-only organization metadata credential with access to
   all intended repositories. Give ALMANAC_REVIEW_TOKEN Contents read permission on just
   ALMANAC_REVIEW_REPO. Use only the name of the private repository in that variable. The
   server reads almanac/snapshot.json from its default branch after authentication. The private
   control-plane scanner produces this file. Never put a copy in this project.
   Configure a dedicated Upstash Redis REST database with the two server-only variables in
   [.env.example](.env.example). It must support GET and EVAL for atomic writes.
   Use distinct credentials for preview and production.
4. Redeploy the preview. Verify both accepted email domains with real test users, including a
   denied identity. Check that a change saved by one employee appears for a second employee,
   then try a conflicting save. Review snapshot coverage against current GitHub permissions
   before promotion. A passing local test suite cannot prove hosted configuration.

Every verified team member can edit the single shared board for that environment. Keep secrets
and customer records out of notes. A successful Save increments the revision. Reload to receive
another editor's work. A conflict preserves the draft for export. Without storage, team edits
last only in the tab.

The team API accepts a signed, current Citrate Identity cookie with a verified email at exactly
citrate.ai or getcitrate.ai. No local viewer selection, tier or email header grants access.
Anonymous reads of the team inventory and board return 401. Denied identities return 403.
A missing metadata source returns 503. A missing review source leaves the review explicitly
unavailable. Private responses are never cached. Team files and device drafts stay separate.
Personal ideas persist in this browser when local storage is available. Exported files can
contain private notes, so share them only with their intended recipients.

## Validation

Run npm ci, npm run typecheck, npm test, npm run build, npm run verify:bundle and
npm run content-lint -- --strict on Node 22. Check the homepage, map, reader, search
and Ideas in light and dark modes, with keyboard and touch. Use the team tab only on a
registered origin. See the test files for inventory, employee access, board and sketch
coverage. The existing private-content overlay tests require their own deployment.
