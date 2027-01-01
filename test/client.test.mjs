import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

const SOURCE = await readFile(new URL('../client.js', import.meta.url), 'utf8')

/** Load the browser module with the minimal module-loader facade it uses. */
function loadClientDefinition() {
  let definition
  runInNewContext(SOURCE, {
    window: { __ModuleLoader__: { load: (value) => { definition = value } } },
  })
  assert.ok(definition, 'client.js registered a module-loader definition')
  return definition
}

test('client module registers the bundle settings, row settings, version rail and star action', () => {
  const definition = loadClientDefinition()
  assert.equal(definition.id, '@stijnus/dsh-supabase')

  const react = {
    createElement: () => null,
    useEffect() {},
    useId: () => 'id',
    useRef: () => ({ current: null }),
    useState: () => [null, () => {}],
  }
  const reactDom = { createPortal: () => null }
  const plugin = definition.factory((name) => {
    if (name === 'react') return react
    if (name === 'react-dom') return reactDom
    throw new Error(`Unexpected module ${name}`)
  })
  assert.deepEqual([...plugin.inject].sort(), ['locale', 'slots'])

  const registrations = {}
  const slotEntries = []
  const injections = []
  let localeRegistration
  let effects = 0
  const ctx = {
    effect(fn) {
      effects += 1
      const disposer = fn()
      return typeof disposer === 'function' ? disposer : () => {}
    },
    locale: {
      register(namespace, dictionaries) {
        localeRegistration = { namespace, dictionaries }
        return () => {}
      },
    },
    slots: {
      inject(name, register) {
        injections.push(name)
        return register()
      },
      register(options, component) {
        registrations[options.name] = { options, component }
        slotEntries.push({ options, component })
        return () => {}
      },
    },
  }
  plugin.apply(ctx)

  assert.equal(effects, 5)
  assert.equal(localeRegistration.namespace, 'supabasePlugin')
  assert.equal(typeof localeRegistration.dictionaries.en.projectRef, 'string')
  assert.equal(typeof localeRegistration.dictionaries.zh.projectRef, 'string')
  assert.equal(typeof localeRegistration.dictionaries.en.versionRailTitle, 'string')
  assert.equal(typeof localeRegistration.dictionaries.zh.versionRailTitle, 'string')
  assert.deepEqual(injections.sort(), [
    'plugins.bundle.settings',
    'plugins.bundle.settings',
    'plugins.detail.actions',
    'plugins.row.config',
  ])

  assert.equal(registrations['plugins.bundle.config'], undefined, 'never shadows the built-in Supabase account config')
  const settingsEntries = slotEntries.filter((entry) => entry.options.name === 'plugins.bundle.settings')
  assert.equal(settingsEntries.length, 2)
  const settingsRegistration = settingsEntries.find((entry) => entry.options.id === 'supabase-settings')
  assert.equal(settingsRegistration.options.locale, 'supabasePlugin')
  assert.equal(settingsRegistration.options.order, 50)
  assert.equal(typeof settingsRegistration.component, 'function')

  const formRegistration = registrations['plugins.row.config']
  assert.equal(formRegistration.options.key, '@stijnus/dsh-supabase#supabase')
  assert.equal(formRegistration.options.locale, 'supabasePlugin')
  assert.equal(typeof formRegistration.component, 'function')

  const versionRegistration = settingsEntries.find((entry) => entry.options.id === 'supabase-version')
  assert.equal(versionRegistration.options.locale, 'supabasePlugin')
  assert.equal(typeof versionRegistration.component, 'function')
  assert.equal(versionRegistration.options.label(), 'versionTitle')

  const starRegistration = registrations['plugins.detail.actions']
  assert.equal(starRegistration.options.id, '@stijnus/dsh-supabase#star')
  assert.equal(starRegistration.options.locale, 'supabasePlugin')
  assert.equal(typeof starRegistration.component, 'function')
})
