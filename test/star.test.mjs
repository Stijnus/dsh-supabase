import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

import React, { act } from 'react'
import TestRenderer from 'react-test-renderer'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const SOURCE = await readFile(new URL('../client.js', import.meta.url), 'utf8')
const PACKAGE_NAME = '@stijnus/dsh-supabase'
const REPO_URL = 'https://github.com/Stijnus/dsh-supabase'
const PKG = { name: PACKAGE_NAME, installed: true, enabled: true, availability: 'ready', rows: [] }
const SUBJECTS = [
  { kind: 'bundle', pkg: PKG },
  { kind: 'row', pkg: PKG, row: { rowId: 'supabase', moduleName: PACKAGE_NAME, enabled: true } },
]

/** Materialize the client plugin through its slot registration with real React. */
function loadClient() {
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
  const components = {}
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
        components[options.name] = value
        return () => {}
      },
    },
  }
  plugin.apply(ctx)
  return { components, dictionaries }
}

/** Render the detail header action for a subject in one locale. */
async function renderAction(subject, locale) {
  const { components, dictionaries } = loadClient()
  const t = (key) => dictionaries[locale][key] ?? key
  let renderer
  await act(async () => {
    renderer = TestRenderer.create(React.createElement(components['plugins.detail.actions'], { t, subject }))
  })
  return { renderer, t, dictionaries }
}

test('the plugin detail header offers a localized GitHub star link on bundle and row pages', async () => {
  for (const locale of ['en', 'zh']) {
    for (const subject of SUBJECTS) {
      const { renderer, t, dictionaries } = await renderAction(subject, locale)
      const links = renderer.root.findAllByType('a')
      assert.equal(links.length, 1, `${locale} ${subject.kind}: one GitHub star link`)
      const link = links[0]
      assert.equal(link.props.href, REPO_URL)
      assert.equal(link.props.target, '_blank')
      assert.equal(link.props.rel, 'noopener noreferrer')
      assert.equal(link.props.title, t('starTitle'))
      assert.equal(link.props['aria-label'], t('starTitle'))

      const glyph = link.findAllByType('span').find((node) => node.children.join('') === '★')
      assert.ok(glyph, `${locale} ${subject.kind}: star glyph is rendered`)
      assert.equal(glyph.props['aria-hidden'], true)

      const label = link.findAllByType('span').find((node) => node.props.className === 'sbx-star-action-label')
      assert.ok(label, `${locale} ${subject.kind}: star label is rendered`)
      assert.equal(label.children.join(''), t('star'))
      assert.ok(t('starTitle').includes(t('star')), `${locale}: the accessible name keeps the visible label`)

      assert.notEqual(dictionaries.en.star, dictionaries.zh.star)
      assert.notEqual(dictionaries.en.starTitle, dictionaries.zh.starTitle)
      await act(async () => { renderer.unmount() })
    }
  }
})

test('the star action collapses to an icon-only button in narrow headers', async () => {
  const { renderer } = await renderAction(SUBJECTS[0], 'en')
  const style = renderer.root.findAllByType('style')[0].children.join('')
  assert.match(style, /@media\s*\(max-width:\s*767px\)/)
  assert.match(style, /\.sbx-star-action\s*\{[^}]*width:\s*28px[^}]*padding:\s*0/)
  assert.match(style, /\.sbx-star-action-label\s*\{[^}]*display:\s*none/)
  await act(async () => { renderer.unmount() })
})

test('the star action renders only for this plugin', async () => {
  const subjects = [
    { kind: 'bundle', pkg: { ...PKG, name: '@stijnus/another-plugin' } },
    { kind: 'item', id: 'some-official-plugin' },
    undefined,
  ]
  for (const subject of subjects) {
    const { renderer } = await renderAction(subject, 'en')
    assert.equal(renderer.toJSON(), null)
    await act(async () => { renderer.unmount() })
  }
})
