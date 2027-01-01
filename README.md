# dsh-supabase

[English](./README.md) · [中文](./README_zh-CN.md)

[![npm](https://img.shields.io/npm/v/@stijnus/dsh-supabase?style=flat)](https://www.npmjs.com/package/@stijnus/dsh-supabase)
[![GitHub stars](https://img.shields.io/github/stars/Stijnus/dsh-supabase?style=flat&logo=github)](https://github.com/Stijnus/dsh-supabase)
[![release](https://github.com/Stijnus/dsh-supabase/actions/workflows/release.yml/badge.svg)](https://github.com/Stijnus/dsh-supabase/actions/workflows/release.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![topic](https://img.shields.io/badge/topic-dsh--plugin-blue)](https://github.com/topics/dsh-plugin)

Connect **[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)** to
**[Supabase](https://supabase.com)** with Supabase's official hosted MCP server
and its two official agent skills.

One install adds an OAuth-backed account on the plugin's page in **Plugins**,
the `mcp__supabase__*` tools, both official skills, and a live settings form for
project scope, read-only mode, feature groups, tool loading and the skills switch.
The same form is available on the plugin's **Settings** tab, and the right-hand
rail shows whether this build matches the latest npm release.

**Current release: [latest on npm](https://www.npmjs.com/package/@stijnus/dsh-supabase)** · [Install](#install) · [Usage](#connect) · [Configuration](#configuration) · [Changelog](CHANGELOG.md)

## What you get

- **Supabase MCP tools** — the server at `https://mcp.supabase.com/mcp` exposes
  `mcp__supabase__*` tools for projects, databases, SQL and migrations, logs and
  advisors, Edge Functions, docs and the remaining feature groups enabled for
  your connection.
- **Official skills** — `supabase` and `supabase-postgres-best-practices`, copied
  unchanged from [supabase/agent-skills](https://github.com/supabase/agent-skills)
  (MIT). The **Supabase skills** switch, on by default, adds or removes them from
  the skill catalog.
- **Account UI** — a **Supabase account** section on the plugin page with
  **Connect Supabase**, **Authorize again**, **Sign out** and retry. Sign-in uses
  Supabase OAuth with dynamic client registration, so no personal access token
  is needed.
- **Settings form** — **Plugins → Supabase → Configure Supabase** edits
  `projectRef`, `readOnly`, `features`, `toolLoading` and `skills` without
  touching the profile patch. Edits are staged; **Save** writes them, **Discard
  changes** resets the draft, and a stale save becomes a clear conflict with a
  **Reload values** recovery.
- **Settings tab and version check** — **Plugins → Supabase → Settings** shows
  the same staged form for the bundle, reading and writing the same shared
  `supabase` entry. In the right-hand **Version information** rail, below the
  native Current version / Code source / Package name facts, a **Latest release**
  card compares this build with the latest npm release and offers **Check again**,
  the last-checked time, and up-to-date, update-available, ahead, not-published
  and unreachable states.
- **Live settings** — saving reconfigures the running plugin. Endpoint-changing
  fields re-register the MCP server; `toolLoading` and `skills` do not need a
  reconnect. A change that no longer matches the saved OAuth grant shows
  **Reconnect**.

The tools are reachable from every conversation on the Host once an account is
connected.

## Demo

![The Configure Supabase settings form in DeepSeek Harness: the Supabase skills switch, project ref, read-only mode, feature groups and tool loading](https://raw.githubusercontent.com/Stijnus/dsh-supabase/main/docs/settings-form.png?v=2)

<sub>The **Configure Supabase** form on the plugin page, shown connected in DeepSeek Harness desktop.</sub>

## Requirements

- DSH `>=0.4.0-rc.1 <0.5.0-0` in the **Web** or **Desktop** composition: the
  `mcpManager`, `systemPrompt`, `skills`, `connection` (with
  `connection:authentication`) and `webServer` services, plus `settings` for the
  form. A profile without them, such as `headless`, cannot run this plugin.
- A Supabase account and at least one project.
- A browser on the computer running DSH for the OAuth sign-in.

## Install

In DSH: open **Plugins**; if **Discover** is not visible, turn on **Custom
plugin indexes** under **Experimental plugins**. Then open **Discover → Add
index source** and paste the Stijnus suite index:

```
https://raw.githubusercontent.com/Stijnus/dsh-composer-predictions/main/market-index.json
```

Search for **Supabase** and choose **Install**. This package's own index lists
the same plugin with just this one entry:

```
https://raw.githubusercontent.com/Stijnus/dsh-supabase/main/market-index.json
```

Or install from a terminal with a DSH profile:

```sh
dsh plugin --profile <profile> add @stijnus/dsh-supabase
```

The Desktop app can also install it with **Plugins → Add plugin** and the
package name. A local checkout is a `link:` dependency:

```sh
git clone https://github.com/Stijnus/dsh-supabase.git
cd dsh-supabase
pnpm install
dsh plugin --profile <profile> add link:$PWD
```

Use your own profile name instead of `<profile>` (`web` and `desktop` are the
usual choices). A newly added plugin applies on the next boot; with the profile
recomposed in a running Harness it loads immediately.

> **Same-day releases:** a bare `add` can skip versions published in the last
> 24 hours because of pnpm's `minimumReleaseAge` policy. Pin the version shown
> on the npm page when you need it immediately:
> `dsh plugin --profile <profile> add @stijnus/dsh-supabase@<version>`.

## Connect

1. Open **Plugins → Supabase**.
2. Choose **Connect Supabase**. The browser opens Supabase's authorization page;
   confirm the organization, projects and permissions, then approve.
3. Return to DSH. The account section reads **Connected**, and the plugin's
   tools become available.

The first request may show `mcp__supabase__load_tools` instead of the full tool
list: tools load on demand by default. Ask the agent to use Supabase and it
loads the definitions it needs, for example:

- “List my Supabase projects.”
- “Show the tables and RLS policies in project `<ref>`.”
- “Check the security and performance advisors for project `<ref>`.”

The page also shows the two bundled skills under **Settings → Skills → Available
→ From plugins**. They are read-only there because they come from the plugin,
not from a file in a local skill root; the **Supabase skills** switch in the
settings form controls them.

Authorization has to be completed in a browser on the computer running DSH,
because the OAuth callback is served by the Host's own web server. Signing out
deletes the local grant but keeps the OAuth client registration and does not
revoke the connection on Supabase's side; revoke it in your Supabase account
settings if needed. Switching the plugin off or uninstalling it withdraws the
tools and skills but keeps the saved grant, so reinstalling reuses it.

## Configuration

Open **Plugins → Supabase → Configure Supabase** (row configuration) or
**Plugins → Supabase → Settings** (bundle tab). Both render the same form over
the same shared `supabase` entry, so edits from either place are staged, saved
and conflict-checked identically. The form edits the plugin's live fields;
**Save** writes every staged change through DSH's configuration editor, and the
Supabase MCP server is re-registered from the new values without restarting DSH.

| Field | Default | Meaning |
|---|---|---|
| `projectRef` | empty | Scope the connection to one Supabase project with `project_ref`. Empty exposes every project your account can access. Project scoping disables the account-level tools. A ref is 20 lowercase letters/digits. |
| `readOnly` | `false` | Sends `read_only=true`: database SQL runs as a read-only Postgres user and write tools are refused. Recommended for production diagnostics. |
| `features` | empty | Comma-separated Supabase MCP feature groups such as `database,docs` (sent as `features`). Empty leaves the server defaults. Known groups include `database`, `debugging`, `development`, `functions`, `account`, `docs`, `branching`, `feedback`, `storage` and `notebooks`. |
| `toolLoading` | `on-demand` | `on-demand` lets each agent load the tools it needs; `eager` sends every tool definition with every request. |
| `skills` | `true` | Install the bundled official `supabase` and `supabase-postgres-best-practices` skills in the agent skill catalog. Off hides both skills without affecting the MCP connection. |

Clearing a text field or switching back to a default and saving removes that
override, returning the field to its default. The same values can still be set
by hand in the profile patch:

```yaml
- id: supabase
  config:
    projectRef: abcdefghijklmnopqrst
    readOnly: true
    features: database,docs
    toolLoading: on-demand
    skills: true
```

The generated endpoint is `https://mcp.supabase.com/mcp` plus only the parameters
you configured. The saved OAuth grant is bound to that URL, so when a change
makes the endpoint differ from the authorized URL the plugin shows **Reconnect**
and the account section asks you to choose **Connect again**. Reverting to the
authorized URL reuses the saved grant and reconnects automatically.

The **Supabase skills** switch follows the same staged-save pattern: flip it,
choose **Save**, and the change lands with a **Saved** status. It never needs a
reconnect.

### Saving, conflicts and errors

- **Save** is enabled only when the draft actually differs from the saved values
  and every field is valid. A successful save shows **Saved**; an
  endpoint-changing save says so explicitly.
- **Discard changes** resets the draft to the Host's current values.
- If a save is rejected because the settings changed elsewhere, the form keeps
  your draft, disables editing, explains the conflict and replaces **Save** with
  **Reload values**. Reload adopts the latest Host snapshot so you can reapply
  the edit.
- A Host refusal and a transport failure have separate messages. Leaving the
  page drops unsaved edits.

## How it works

- `src/index.js` registers the hosted server with `ctx.mcpManager.register('supabase', …)`,
  the fixed OAuth credential key `mcp-client/supabase`, the model naming and Auth-scope guidance,
  the skill provider and the **Supabase account** section. Its config fields are
  `.volatile()` so the Plugins page form can edit them; `loader/volatile-update`
  re-registers the server with the new URL/tool-loading and refreshes the skill
  catalog.
- `src/url.js` builds the endpoint from `projectRef`, `readOnly` and `features`.
- `src/skills.js` serves the vendored `skills/` directory through the Host skill
  registry. The **Supabase skills** setting decides whether candidates are listed.
 - `client.js` is the browser half. It registers a `plugins.row.config` entry for
   `@stijnus/dsh-supabase#supabase` and a `plugins.bundle.settings` entry
   (`supabase-settings`, order 50) that renders the same form over the Plugins
   page's shared `configForms` entry and its revision-fenced `mutate`, with no
   separate settings backend. The built-in Supabase account UI already owns the
   `plugins.bundle.config` key for this package, so the plugin must not shadow
   it. It also registers `plugins.bundle.settings` id `supabase-version`,
   which mounts the **Latest release** card as the last child of the page's
  native `[data-package-info]` rail through a `react-dom` portal; the main
  column renders no version card. Its styles use DSH theme tokens and it
  imports no DSH client package.
- `lib/version-check.js` compares semantic versions, asks the npm registry
  (then the npmmirror fallback) for the latest release, and caches successful
  answers for five minutes; `src/index.js` serves it at `GET /supabase/version`
  with owner-only admission and `?refresh=1` bypass.
- `src/locales.js` carries the Plugins page account copy in the eight shipped
  languages; `locale/` carries the plugin title and description.

The package ships as a normal DSH bundle (`dsh.bundle.patch`) with a browser
client (`dsh.client`). It contains no build step: the Host half is plain ESM and
`client.js` is a self-contained module-loader bundle.

## Auth admin and email templates

The official Supabase MCP server does not expose Auth admin tools: there is no
`auth` feature group, and it cannot manage Auth users, Auth configuration or
Auth email templates through the Auth Admin / Management APIs. The
email-template capability is an **upstream feature request**, tracked in
[supabase/mcp discussion #756](https://github.com/supabase/mcp/discussions/756);
the related Auth URL configuration request is
[#751](https://github.com/supabase/mcp/discussions/751).

Until upstream adds those tools, use **Supabase Dashboard → Authentication →
Email Templates**, or call the Management API's
`PATCH /v1/projects/{ref}/config/auth` with a personal access token. See the
[email templates guide](https://supabase.com/docs/guides/auth/auth-email-templates).

On projects created on or after 2026-06-03, the Free plan requires a custom SMTP
provider before email templates can be customised
([changelog](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier)).

## Privacy and limits

- The OAuth grant lets the agent act with your Supabase account's permissions on
  the projects you approve. For production projects prefer `projectRef`,
  `readOnly: true` and only the feature groups you need. Review the
  [Supabase MCP security guidance](https://supabase.com/docs/guides/ai-tools/mcp#security-risks).
- The plugin adds no telemetry and no extra data store. Conversations call the
  official Supabase MCP endpoint directly; the OAuth grant lives in DSH's
  credentials store under `mcp-client/supabase`.
- The **Latest release** card asks `registry.npmjs.org` (falling back to
  `registry.npmmirror.com`) for the latest version when the plugin page opens or
  **Check again** is pressed; successful answers are cached for five minutes. It
  sends no account data and no OAuth token.
- Signing out deletes the local grant only. Disabling or uninstalling the plugin
  withdraws the tools and skills but keeps the grant for a later reinstall.
- The bundled skills are a pinned copy of `supabase/agent-skills` at commit
  `c9be0e931b7930f7d02126d04774d904c381e7d7` (release 0.1.9); its MIT license is
  in `skills/LICENSE`. They do not update themselves — bump the pin and
  republish the plugin when Supabase ships new skills.
- The settings form and the skills provider are DSH Web/Desktop features. The
  plugin does not load in a `headless` profile.
- This is an unofficial community plugin, not published or endorsed by Supabase.
  Supabase and the Supabase logo are trademarks of Supabase, Inc.

## Troubleshooting

| Symptom | What to check |
|---|---|
| No **Supabase account** section | The plugin row must be enabled and the profile must include the Web/Desktop account services. **Plugins → Supabase** shows the row and its status. |
| Tools missing after connecting | The account badge should read **Connected**. Tool loading is on demand; call `mcp__supabase__load_tools` for the tool you need or ask the agent to use Supabase. |
| Badge reads **Reconnect** after saving | The new endpoint no longer matches the authorized URL. Return to the Supabase page and choose **Connect again**. Reverting the endpoint to the previously authorized URL reconnects automatically. |
| Skills do not appear in **Skills Studio → Installed** | Plugin-provided skills are not files in a local root. Look under **Available → From plugins** (search `supabase`), or check that **Supabase skills** is on in **Configure Supabase**. |
| Version card says **Not published on npm** or **Couldn’t check for updates** | The card compares this build with the npm registry. A private build shows **Not published on npm**; a blocked network shows the unreachable state — try **Check again**, or confirm the Host can reach `registry.npmjs.org`. |
| Settings form says **Loading settings…** forever | Confirm the DSH version is at least `0.4.0-rc.1`, the row is running, and the profile has the `settings` service. Reload the window or turn the plugin row off and on once. |
| Saving says settings changed elsewhere | Another writer changed the same entry. Choose **Reload values**, then reapply your change. |
| Save says the host refused the change | Check `projectRef` is 20 lowercase letters/digits, feature groups are comma-separated lowercase names, and no other plugin uses the server name `supabase` or credential key `mcp-client/supabase`. |
| `dsh plugin add` installed an older version | A bare `add` can skip versions younger than 24 hours. Pin the exact version from the npm page. |
| A manifest-only edit did not add the settings form | Turn the plugin row off and on once so the Host reads `package.json` again, then reload the Plugins page. |
| No tool for Auth admin or email templates | Supabase MCP does not expose these tools yet. It is an upstream feature request: [discussion #756](https://github.com/supabase/mcp/discussions/756). Use the Supabase Dashboard or Management API in the meantime. |
| OAuth sign-in does not open or complete | Authorization needs a browser on the computer running DSH; a headless or remotely hosted Host cannot run the browser callback. |

## Verification

`npm test` runs the plugin's unit and component tests:

- URL construction from `projectRef`, `readOnly` and `features`
- vendored skill frontmatter and the skills-enabled predicate
- Host config change handling: tool-loading restart, scope URL change, skills
  toggle not re-registering the MCP server
- browser module registration into `plugins.row.config`
 - browser module registration into `plugins.bundle.settings` (settings form and
   version check) and absence of a conflicting `plugins.bundle.config` key
- settings reuse through the shared `configForms` entry, and a fake-rail portal
  test for the version card's states, **Check again** refresh, and absent main-
  column duplicate
- semver compare, registry fallback, probe cache/refresh, and the owner-only
  `GET /supabase/version` route
- React component test for the stale-revision conflict state and **Reload values**

End-to-end checks performed against DSH `0.3.0-rc.4` on macOS:

- OAuth sign-in completed in the browser; the plugin page showed **Connected**;
  a live `mcp__supabase__list_projects` call returned the account's projects.
- Both official skills appeared in the session skill catalog; switching
  **Supabase skills** off removed them and switching it on restored them while
  the MCP connection stayed **Connected**.
- Saving `toolLoading → Eager` wrote `toolLoading: eager` to the profile patch;
  saving back to `On demand` removed the override and the badge stayed
  **Connected**.
- Temporarily saving a valid `projectRef` switched the badge to **Reconnect**
  and showed the conditional reconnect message; saving the field back to empty
  returned the badge to **Connected** and restored the MCP tools without a new
  OAuth.
- A disposable `dsh_skill_demo` schema with RLS policies, grants, a
  `security_invoker` view, an invoker trigger and role-switch tests was applied
  with MCP `execute_sql` and then dropped; cross-user selects, updates, deletes
  and forged inserts were blocked as expected.

### Provenance

0.1.0 was the manual bootstrap release and has no npm provenance attestation.
Trusted publishing is configured for this repository's `.github/workflows/release.yml`;
later versions publish from a `v*` tag with npm OIDC and SLSA provenance. Verify
with:

```sh
npm view @stijnus/dsh-supabase@<version> dist.attestations
```

## Development

```sh
pnpm install
npm test
npm pack --dry-run
```

Install a linked checkout with
`dsh plugin --profile desktop add link:$PWD`. The profile links the directory, so
a recomposed Harness reloads changed Host files and the client module graph
updates the open page. A manifest-only change that adds the client half takes
effect after switching the plugin row off and on once.

The Host tests use Node's built-in test runner. The browser tests use
`react-test-renderer` only to drive the settings component's state machine; it
is never loaded at runtime.

## Uninstall

Sign out from the plugin page first if you want to remove the local OAuth grant,
then remove the bundle and restart:

```sh
dsh plugin --profile <profile> remove @stijnus/dsh-supabase
```

The profile patch may keep a `config` row for `id: supabase`; it becomes inert
when the plugin is gone and can be deleted. The saved OAuth grant and the
`mcp-client/supabase` credential record stay until you sign out or delete them.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## Contributing

Issues and pull requests are welcome. For bug reports include your DSH version,
plugin version, profile (`web` or `desktop`), the plugin page's account badge and
the exact error shown by the settings form. Do not paste OAuth tokens or `.env`
contents.

## More DSH plugins by Stijnus

Install any of these the same way: `dsh plugin add <name>` (the npm package name,
or from the [Stijnus suite index](https://raw.githubusercontent.com/Stijnus/dsh-composer-predictions/main/market-index.json)).

| Plugin | What it does |
| --- | --- |
| [`dsh-composer-predictions`](https://github.com/Stijnus/dsh-composer-predictions) | Tab autocomplete in the composer: next-message ghost text, inline draft continuation, candidate cycling. |
| [`dsh-composer-snippets`](https://github.com/Stijnus/dsh-composer-snippets) | Reusable prompt, command and example snippets, inserted from the `/` menu or a trigger word. |
| [`dsh-prompt-rewrite`](https://github.com/Stijnus/dsh-prompt-rewrite) | Rewrites the composer draft into a structured prompt, with a preview before it replaces anything. |
| [`dsh-workspace-studio`](https://github.com/Stijnus/dsh-workspace-studio) | Collapsible sidebar sections, a background AI organizer, and conversation moves between workspaces. |
| [`dsh-workspace-status`](https://github.com/Stijnus/dsh-workspace-status) | Status marks on workspace rows, a pinned-conversation section, and pinned-only notifications. |
| [`dsh-skills-studio`](https://github.com/Stijnus/dsh-skills-studio) | A Skills page in Settings: inspect what the registry serves, install, edit and validate `SKILL.md` files. |
| [`dsh-rev-eng`](https://github.com/Stijnus/dsh-rev-eng) | The REA and BAMA agent skill packs for reverse engineering apps and building native Mac apps. |
| [`dsh-moodboard`](https://github.com/Stijnus/dsh-moodboard) | Visual reference boards and pinned style guides the agent reads before it generates or restyles UI. |
| [`dsh-ds-kanban`](https://github.com/Stijnus/dsh-ds-kanban) | A live Kanban board over the sessions, goals and subagents Harness already tracks. |
| [`dsh-local-router`](https://github.com/Stijnus/dsh-local-router) | Local-first provider routing: cloud by default, a local model only when a rule matches. |
| [`dsh-supabase`](https://github.com/Stijnus/dsh-supabase) | Supabase's hosted MCP server with OAuth, official Supabase skills and a live settings form. |

<sub>⭐ If this saves you a step, <a href="https://github.com/Stijnus/dsh-supabase">a star on GitHub helps the next DSH user find it</a>.</sub>

## License

MIT for the plugin. The bundled skills are MIT-licensed by Supabase; see
[`skills/LICENSE`](skills/LICENSE) and [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
