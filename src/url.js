/** The Supabase hosted MCP endpoint and its documented query parameters. */

/** Supabase's hosted Streamable HTTP MCP endpoint, without query parameters. */
export const SUPABASE_MCP_URL = 'https://mcp.supabase.com/mcp'

/**
 * Build the hosted MCP URL for one plugin configuration.
 * Empty values keep the server defaults: every accessible project, write access
 * subject to the OAuth grant's permissions, and the server's default tool groups.
 * @param {{ projectRef?: string, readOnly?: boolean, features?: string }} config - plugin configuration
 * @returns {string} the Streamable HTTP endpoint, with only the configured parameters
 */
export function buildServerUrl(config = {}) {
  const url = new URL(SUPABASE_MCP_URL)
  const projectRef = typeof config.projectRef === 'string' ? config.projectRef.trim() : ''
  if (projectRef !== '') url.searchParams.set('project_ref', projectRef)
  if (config.readOnly === true) url.searchParams.set('read_only', 'true')
  const features = typeof config.features === 'string'
    ? config.features.split(',').map((feature) => feature.trim()).filter(Boolean).join(',')
    : ''
  if (features !== '') url.searchParams.set('features', features)
  return url.toString()
}
