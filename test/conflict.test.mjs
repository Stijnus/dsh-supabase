import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

import React, { act } from 'react'
import TestRenderer from 'react-test-renderer'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const SOURCE = await readFile(new URL('../client.js', import.meta.url), 'utf8')

/** Materialize the settings component through the client plugin's slot registration. */
function loadSettingsComponent() {
  let definition
  runInNewContext(SOURCE, {
    window: { __ModuleLoader__: { load: (value) => { definition = value } } },
  })
  const reactDom = { createPortal: () => null }
  const plugin = definition.factory((name) => {
    if (name === 'react') return React
    if (name === 'react-dom') return reactDom
    throw new Error(`Unexpected module ${name}`)
  })
  let component
  let dictionaries
  const ctx = {
    effect(fn) {
      const disposer = fn()
      return typeof disposer === 'function' ? disposer : () => {}
    },
    locale: {
      register(namespace, value) {
        dictionaries = value
        return () => {}
      },
    },
    slots: {
      inject(name, register) { return register() },
      register(options, value) {
        if (options.name === 'plugins.row.config') component = value
        return () => {}
      },
    },
  }
  plugin.apply(ctx)
  return { component, dictionaries }
}

const FIELD_VALUES = { projectRef: '', readOnly: false, features: '', toolLoading: 'on-demand', skills: true }

test('a stale-revision save shows the conflict state; Reload values adopts the latest host snapshot', async () => {
  const { component, dictionaries } = loadSettingsComponent()
  const t = (key) => dictionaries.en[key] ?? key
  const initial = {
    status: 'ready',
    value: FIELD_VALUES,
    base: FIELD_VALUES,
    user: undefined,
    writable: true,
    revision: 1,
  }
  const host = { state: initial }
  const control = { rerender: () => {} }
  const mutate = async () => {
    // Another writer changed the same entry before this revision-1 write was accepted.
    host.state = {
      ...initial,
      value: { ...FIELD_VALUES, toolLoading: 'eager' },
      user: { toolLoading: 'eager' },
      revision: 2,
    }
    return false
  }

  function Harness() {
    const [, setTick] = React.useState(0)
    control.rerender = () => { setTick((value) => value + 1) }
    return React.createElement(component, { t, view: 'page', form: { state: host.state, mutate } })
  }

  let renderer
  await act(async () => {
    renderer = TestRenderer.create(React.createElement(Harness))
  })

  const features = () => renderer.root.findAllByType('input').find((node) => node.props.placeholder === 'database,docs')
  assert.ok(features())
  await act(async () => {
    features().props.onChange({ target: { value: 'database' } })
  })
  const save = renderer.root.findAllByType('button').find((node) => node.props.children === 'Save')
  assert.ok(save && save.props.disabled === false)

  await act(async () => {
    save.props.onClick()
    await Promise.resolve()
    control.rerender()
    await Promise.resolve()
  })

  const conflictText = 'These settings changed elsewhere while you were editing. Reload the latest values to continue.'
  assert.ok(renderer.root.findAllByType('p').some((node) => node.props.children === conflictText))
  const buttons = renderer.root.findAllByType('button')
  assert.equal(buttons.some((node) => node.props.children === 'Save'), false)
  const reload = buttons.find((node) => node.props.children === 'Reload values')
  assert.ok(reload)
  assert.equal(features().props.disabled, true)

  await act(async () => {
    reload.props.onClick()
  })

  assert.equal(features().props.disabled, false)
  assert.equal(features().props.value, '')
  assert.equal(renderer.root.findAllByType('p').some((node) => node.props.children === conflictText), false)
  const saveAfter = renderer.root.findAllByType('button').find((node) => node.props.children === 'Save')
  assert.ok(saveAfter)
  assert.equal(saveAfter.props.disabled, true)
  assert.ok(renderer.root.findAllByType('button').some((node) => node.props.children === 'Eager' && node.props['aria-pressed'] === true))
})
