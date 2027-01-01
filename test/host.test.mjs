import assert from 'node:assert/strict'
import test from 'node:test'

import { apply } from '../src/index.js'

/** Build volatile config references over one mutable value object. */
function configOf(values) {
  return Object.fromEntries(Object.entries(values).map(([key, initial]) => [
    key,
    { get: () => values[key], initial },
  ]))
}

/** The Host services apply() touches, recording the interesting calls. */
function harness(values) {
  const registered = []
  const withdrawn = []
  const handlers = new Map()
  let providerFactory
  let provider = undefined
  const promptSections = []
  const ctx = {
    mcpManager: {
      register(name, entry) {
        registered.push({ name, entry })
        return () => { withdrawn.push(name) }
      },
    },
    effect(callback) {
      const disposer = callback()
      return typeof disposer === 'function' ? disposer : () => {}
    },
    on(event, callback) {
      handlers.set(event, callback)
      return () => {}
    },
    systemPrompt: {
      section(options) { promptSections.push(options) },
      getSectionOrder() { return 0 },
    },
    skills: {
      registerProvider(factory) {
        providerFactory = factory
        return () => {}
      },
    },
    connection: { admit: () => ({ peer: { principal: { kind: 'owner' } } }) },
    webServer: {
      register({ path }) {
        handlers.set(`route:${path}`, () => {})
        return () => { handlers.delete(`route:${path}`) }
      },
    },
    inject() {},
  }
  apply(ctx, configOf(values))
  let invalidations = 0
  const control = {
    invalidate() { invalidations += 1 },
  }
  provider = providerFactory(control)
  return {
    registered,
    withdrawn,
    handlers,
    promptSections,
    get invalidations() { return invalidations },
    get provider() { return provider },
  }
}

test('the skills setting is on by default and toggles the provider without touching the MCP server', async () => {
  const values = { projectRef: '', readOnly: false, features: '', toolLoading: 'on-demand', skills: true }
  const state = harness(values)

  assert.equal((await state.provider.list()).length, 2)
  assert.equal(state.registered.length, 1)

  values.skills = false
  state.handlers.get('loader/volatile-update')()
  assert.equal((await state.provider.list()).length, 0)
  assert.equal(state.invalidations, 1)
  assert.equal(state.registered.length, 1)
  assert.equal(state.withdrawn.length, 0)

  values.skills = true
  state.handlers.get('loader/volatile-update')()
  assert.equal((await state.provider.list()).length, 2)
  assert.equal(state.invalidations, 2)
  assert.equal(state.registered.length, 1)
})

test('changing toolLoading re-registers the server with the same URL; changing scope changes the URL', () => {
  const values = { projectRef: '', readOnly: false, features: '', toolLoading: 'on-demand', skills: true }
  const state = harness(values)

  values.toolLoading = 'eager'
  state.handlers.get('loader/volatile-update')()
  assert.equal(state.registered.length, 2)
  assert.equal(state.withdrawn.length, 1)
  assert.equal(state.registered[1].entry.toolLoading, 'eager')
  assert.equal(state.registered[1].entry.url, state.registered[0].entry.url)

  values.projectRef = 'abcdefghijklmnopqrst'
  values.readOnly = true
  state.handlers.get('loader/volatile-update')()
  assert.equal(state.registered.length, 3)
  assert.equal(new URL(state.registered[2].entry.url).searchParams.get('project_ref'), 'abcdefghijklmnopqrst')
  assert.equal(new URL(state.registered[2].entry.url).searchParams.get('read_only'), 'true')
})

test('the agent guidance points Auth admin and email-template requests to the upstream discussion', () => {
  const values = { projectRef: '', readOnly: false, features: '', toolLoading: 'on-demand', skills: true }
  const state = harness(values)

  assert.equal(state.promptSections.length, 1)
  const { text } = state.promptSections[0]
  assert.match(text, /Auth admin and email-template management are not available in Supabase MCP yet/)
  assert.match(text, /upstream feature request/)
  assert.match(text, /https:\/\/github\.com\/supabase\/mcp\/discussions\/756/)
  assert.match(text, /Do not invent a tool for it/)
})
