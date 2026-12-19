import assert from 'node:assert/strict'
import test from 'node:test'

import { buildServerUrl, SUPABASE_MCP_URL } from '../src/url.js'

test('defaults to the hosted endpoint with no parameters', () => {
  assert.equal(buildServerUrl({}), SUPABASE_MCP_URL)
  assert.equal(buildServerUrl(), SUPABASE_MCP_URL)
  assert.equal(buildServerUrl({ projectRef: '  ', readOnly: false, features: ' , ' }), SUPABASE_MCP_URL)
})

test('scopes to a project and enables read-only mode', () => {
  const url = new URL(buildServerUrl({ projectRef: ' abcdefghijklmnopqrst ', readOnly: true }))
  assert.equal(url.origin + url.pathname, SUPABASE_MCP_URL)
  assert.equal(url.searchParams.get('project_ref'), 'abcdefghijklmnopqrst')
  assert.equal(url.searchParams.get('read_only'), 'true')
})

test('normalizes comma-separated feature groups', () => {
  const url = new URL(buildServerUrl({ features: ' database , docs,,functions ' }))
  assert.equal(url.searchParams.get('features'), 'database,docs,functions')
})

test('omits disabled optional parameters', () => {
  const url = new URL(buildServerUrl({ readOnly: false }))
  assert.equal(url.search, '')
})
