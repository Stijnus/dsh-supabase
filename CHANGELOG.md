# Changelog

## Unreleased

## 0.1.6 — 2027-01-01

### Fixed

- **My Plugins → Latest release:** the Host version route now reads the installed
  `package.json` version on every request instead of the version captured when the
  Host module loaded, and a cached npm answer re-evaluates the status when that
  version changes. A version bump in a linked checkout — or a release published
  without reloading the plugin — no longer shows **Update available** for a copy
  that is already current.

## 0.1.5 — 2027-01-01

### Added

- A **Settings** tab on the plugin's **My Plugins → Supabase** page. It reuses
  the same staged `projectRef`, `readOnly`, `features`, `toolLoading` and
  `skills` form as the row configuration through the shared `configForms`
  entry; the row's **Configure Supabase** page is unchanged.
- A **Latest release** card in the right-hand **Version information** rail,
  below the native Current version / Code source / Package name facts, with
  **Check again**, last-checked time, Latest version, and up-to-date /
  update-available / ahead / not-published / unreachable states, localized in
  English and Chinese. The main column renders no version card.
- `GET /supabase/version` on the Host (`ctx.webServer`, owner-only, GET only,
  five-minute cache, `?refresh=1` bypass) backed by the new generic
  `lib/version-check.js`; `lib` is now included in the published package.
- Tests for version compare/probe/route, the bundle Settings tab reusing the
  shared entry form, and the right-rail portal card and its states.

## 0.1.4 — 2026-12-29

### Added

- A **Star on GitHub** action in the header of the Supabase plugin and settings
  pages. It opens the plugin repository in a new tab, with localized English and
  Chinese copy. On narrow headers it collapses to a 28px star-only button so it
  never crowds the plugin's built-in controls.
- A GitHub stars badge and a star link in the English and Chinese READMEs.

### Changed

- Support DeepSeek Harness 0.4.0-rc.1: `engines.dsh` now accepts
  `>=0.4.0-rc.1 <0.5.0-0`. Verified the Host plugin and the Configure form on
  0.4.0-rc.1.

## 0.1.3 — 2026-12-19

### Added

- Model guidance now points Auth admin and email-template questions to the
  upstream Supabase MCP feature request, discussion #756.
- README (English and Chinese) explains the Auth admin/email-template limitation,
  the upstream feature request, and the Dashboard/Management API workaround.
- Clearer DSH Discover installation steps for the Stijnus suite index and this
  package's own index.

## 0.1.2 — 2026-12-19

### Fixed

- README badges: replaced the flaky npm-license badge with a static MIT badge
  and refreshed the npm-version badge URL.

### Added

- A screenshot of the **Configure Supabase** settings form in the README and
  its Chinese translation.

## 0.1.1 — 2026-12-19

### Fixed

- Corrected the README **Usage** link and documented that 0.1.0 was the manual
  bootstrap release without npm provenance; trusted publishing with OIDC and
  SLSA provenance covers this and later versions.

## 0.1.0 — 2026-12-19

### Added

- Supabase's hosted MCP server (`https://mcp.supabase.com/mcp`) registered
  through DSH's shared MCP manager, with OAuth sign-in through dynamic client
  registration and no personal access token required.
- The **Supabase account** section on the plugin page: **Connect Supabase**,
  **Authorize again**, **Sign out**, and retry.
- Bundled official `supabase` and `supabase-postgres-best-practices` skills,
  pinned to `supabase/agent-skills` commit `c9be0e9` (0.1.9), MIT licensed.
- **Configure Supabase** settings form for `projectRef`, `readOnly`, `features`,
  `toolLoading`, and `skills`, with staged **Save**, **Discard changes**,
  host-rejection and transport-error states, conflict detection with
  **Reload values**, and endpoint-aware reconnect guidance.
- **Supabase skills** switch, on by default, that adds or removes both bundled
  skills from the live skill catalog without restarting the MCP server.
- Model guidance that names the Supabase plugin and points at its Plugins page
  when the account is not connected.
