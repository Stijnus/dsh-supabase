/**
 * Supabase plugin for DeepSeek Harness: registers Supabase's hosted MCP server
 * with the shared MCP manager for this plugin's lifetime, serves the official
 * Supabase skills, tells the model to call the integration the Supabase plugin,
 * and shows its account on the Plugins page while the account registry runs.
 * The manager owns the connection, OAuth authorization, saved grant, and sign-out.
 * @module @stijnus/dsh-supabase
 */

import z from '@deepseek-ai/schemastery'
import { COPY } from './locales.js'
import { createSkillProvider } from './skills.js'
import { buildServerUrl } from './url.js'

/** Cordis plugin name; matches the row id in cordis.patch.yml. */
export const name = 'supabase'
/** Host services this plugin needs; a profile without them reports the missing name. */
export const inject = ['mcpManager', 'systemPrompt', 'skills']

const PACKAGE_NAME = '@stijnus/dsh-supabase'
const SERVER_NAME = 'supabase'
const CREDENTIAL_KEY = 'mcp-client/supabase'
const AUTH_UPSTREAM_DISCUSSION = 'https://github.com/supabase/mcp/discussions/756'
const GUIDANCE = 'Tools named `mcp__supabase__*` come from the Supabase plugin. In user-facing replies, call it the Supabase plugin (Supabase 插件 in Chinese), not MCP.'
  + ' If no `mcp__supabase__*` tool appears in your tool list, Supabase is not connected yet; ask the user to connect it on the Supabase plugin page in Plugins.'
  + ` Auth admin and email-template management are not available in Supabase MCP yet; \`auth\` is not a valid feature group. If the user asks for them, say this is an upstream feature request and point them to ${AUTH_UPSTREAM_DISCUSSION}. Do not invent a tool for it; the Supabase Dashboard or the Management API is the workaround.`

/**
 * Supabase MCP scope and tool loading for the managed server entry. Every field
 * is a live (volatile) reference read with `.get()`: the Plugins page form
 * exposes only volatile fields, and saving a change does not restart the plugin.
 * @typedef {object} Config
 * @property {{ get: () => string }} projectRef - project ref to scope the connection to; empty allows every accessible project
 * @property {{ get: () => boolean }} readOnly - run database SQL as a read-only Postgres user and refuse write tools
 * @property {{ get: () => string }} features - comma-separated Supabase MCP feature groups; empty uses the server defaults
 * @property {{ get: () => 'eager' | 'on-demand' }} toolLoading - send every tool definition, or load tools when the agent asks
 * @property {{ get: () => boolean }} skills - expose the bundled official Supabase skills to agents
 */

/** Runtime configuration schema for the Supabase plugin. */
export const Config = z.object({
  projectRef: z.string().default('').description('Supabase project ref to scope the connection to one project. Leave empty to use every project your account can access.').volatile(),
  readOnly: z.boolean().default(false).description('Run database SQL as a read-only Postgres user and refuse write tools.').volatile(),
  features: z.string().default('').description('Comma-separated Supabase MCP feature groups, such as database,docs. Leave empty for the server defaults.').volatile(),
  toolLoading: z.union(['eager', 'on-demand']).default('on-demand').description('on-demand lets each agent load the tools it needs; eager sends every tool definition with every request.').volatile(),
  skills: z.boolean().default(true).description('Install the official Supabase agent skills (supabase and supabase-postgres-best-practices) for use in conversations.').volatile(),
})

/**
 * Register the Supabase MCP server, its naming guidance, the bundled skills, and,
 * while the account registry runs, its Plugins page account. All are withdrawn
 * when the plugin unloads.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host context with the MCP manager, prompt, skills, and account registry
 * @param {Config} config - Supabase scope, read-only mode, feature groups, and tool loading
 * @throws when another configured or registered server already uses the `supabase` name or credential key
 */
export function apply(ctx, config) {
  const values = () => ({
    projectRef: config.projectRef.get(),
    readOnly: config.readOnly.get(),
    features: config.features.get(),
    toolLoading: config.toolLoading.get(),
  })
  const entryFor = (value) => ({
    transport: 'streamable-http',
    url: buildServerUrl(value),
    oauth: { credentialKey: CREDENTIAL_KEY },
    toolLoading: value.toolLoading,
  })
  let entry = entryFor(values())
  let withdrawServer = ctx.mcpManager.register(SERVER_NAME, entry)
  let refreshSkills = () => {}
  ctx.effect(() => () => { withdrawServer() }, 'supabase: MCP server')
  ctx.on('loader/volatile-update', () => {
    const next = entryFor(values())
    if (next.url !== entry.url || next.toolLoading !== entry.toolLoading) {
      withdrawServer()
      entry = next
      withdrawServer = ctx.mcpManager.register(SERVER_NAME, next)
    }
    refreshSkills()
  })
  // Sections at one order sort by name, so `supabase` precedes the `mcp…` server sections.
  ctx.systemPrompt.section({
    name: SERVER_NAME,
    order: ctx.systemPrompt.getSectionOrder('MCP_SERVERS'),
    text: GUIDANCE,
  })
  ctx.skills.registerProvider((control) => {
    refreshSkills = () => { control.invalidate() }
    return createSkillProvider(ctx, () => config.skills.get())
  })
  ctx.inject(['mcpAccounts'], (scope) => {
    scope.effect(
      () => scope.mcpAccounts.register({ server: SERVER_NAME, packageName: PACKAGE_NAME, copy: COPY }),
      'supabase: Plugins page account',
    )
  })
  // This plugin ships its own settings form in the Plugins page row-config
  // slot; keep Settings from also auto-generating a page for the same entry.
  ctx.inject(['settings'], (scope) => {
    scope.effect(() => scope.settings.configure({ auto: false }, ctx.fiber), 'supabase: custom settings page')
  })
}
