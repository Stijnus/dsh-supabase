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

test('client module registers the row settings form and the plugin page star action', () => {
  const definition = loadClientDefinition()
  assert.equal(definition.id, '@stijnus/dsh-supabase')

  const react = {
    createElement: () => null,
    useEffect() {},
    useId: () => 'id',
    useRef: () => ({ current: null }),
    useState: () => [null, () => {}],
  }
  const plugin = definition.factory((name) => {
    assert.equal(name, 'react')
    return react
  })
  assert.deepEqual([...plugin.inject].sort(), ['locale', 'slots'])

  const registrations = {}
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
        return () => {}
      },
    },
  }
  plugin.apply(ctx)

  assert.equal(effects, 3)
  assert.equal(localeRegistration.namespace, 'supabasePlugin')
  assert.equal(typeof localeRegistration.dictionaries.en.projectRef, 'string')
  assert.equal(typeof localeRegistration.dictionaries.zh.projectRef, 'string')
  assert.deepEqual(injections.sort(), ['plugins.detail.actions', 'plugins.row.config'])

  const formRegistration = registrations['plugins.row.config']
  assert.equal(formRegistration.options.key, '@stijnus/dsh-supabase#supabase')
  assert.equal(formRegistration.options.locale, 'supabasePlugin')
  assert.equal(typeof formRegistration.component, 'function')

  const starRegistration = registrations['plugins.detail.actions']
  assert.equal(starRegistration.options.id, '@stijnus/dsh-supabase#star')
  assert.equal(starRegistration.options.locale, 'supabasePlugin')
  assert.equal(typeof starRegistration.component, 'function')
})
