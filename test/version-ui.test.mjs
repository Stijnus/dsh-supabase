import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')
const PACKAGE = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const PACKAGE_NAME = PACKAGE.name
const CURRENT = PACKAGE.version
const NEXT = CURRENT.replace(/(\d+)$/, (patch) => String(Number(patch) + 1))
const PREVIOUS = CURRENT.replace(/(\d+)$/, (patch) => String(Math.max(0, Number(patch) - 1)))
const VERSION_PATH = '/supabase/version'
const SUBJECT = { kind: 'bundle', pkg: { name: PACKAGE_NAME } }
const RAIL_SELECTOR = '[data-plugin-detail="' + PACKAGE_NAME + '"] [data-package-info]'

const CHECKED_AT = Date.UTC(2027, 0, 1, 14, 2)
const UP_TO_DATE = {
  name: PACKAGE_NAME,
  current: CURRENT,
  latest: CURRENT,
  status: 'up-to-date',
  registry: 'https://registry.npmjs.org',
  npmUrl: 'https://www.npmjs.com/package/' + PACKAGE_NAME,
  releaseUrl: 'https://github.com/Stijnus/dsh-supabase/releases/latest',
  checkedAt: CHECKED_AT,
}
const UPDATE = {
  ...UP_TO_DATE,
  latest: NEXT,
  status: 'update-available',
  releaseUrl: 'https://github.com/Stijnus/dsh-supabase/releases/tag/v' + NEXT,
}
const FIELD_VALUES = { projectRef: '', readOnly: false, features: '', toolLoading: 'on-demand', skills: true }

/** Load client.js with a tiny hook runtime, a fake rail, and slot capture. */
async function mount({ version = UP_TO_DATE, versionFail = false } = {}) {
  let definition
  const registrations = new Map()
  const requests = []
  const portals = []
  const created = []
  const effects = []
  const state = []
  const refs = []
  const effectStates = []
  const mutations = []
  const formIds = []
  const queried = []
  const subscribers = new Set()
  let index = 0
  let refIndex = 0
  let effectIndex = 0

  const react = {
    Fragment: 'fragment',
    createElement: (type, props, ...children) => ({ type, props, children }),
    useState: (initial) => {
      const at = index++
      if (!(at in state)) state[at] = typeof initial === 'function' ? initial() : initial
      return [state[at], (value) => {
        state[at] = typeof value === 'function' ? value(state[at]) : value
      }]
    },
    useEffect: (fn, deps) => {
      const at = effectIndex++
      const previous = effectStates[at]
      const same = previous !== undefined && deps !== undefined && previous.deps !== undefined
        && previous.deps.length === deps.length
        && deps.every((dep, position) => Object.is(dep, previous.deps[position]))
      if (same) return
      effectStates[at] = { deps }
      effects.push(fn)
    },
    useId: () => 'id',
    useRef: () => {
      const at = refIndex++
      if (!(at in refs)) refs[at] = { current: null }
      return refs[at]
    },
    useSyncExternalStore: (_subscribe, read) => read(),
  }

  const aside = {
    children: [],
    append(node) { node.parent = this; this.children.push(node) },
  }
  const document = {
    querySelector: (selector) => {
      queried.push(selector)
      return selector === RAIL_SELECTOR ? aside : null
    },
    createElement: (tag) => {
      const node = {
        tagName: tag.toUpperCase(),
        className: '',
        attrs: {},
        setAttribute(name, value) { this.attrs[name] = value },
        append(child) { (this.children ??= []).push(child) },
        remove() {
          const at = this.parent?.children.indexOf(this) ?? -1
          if (at >= 0) this.parent.children.splice(at, 1)
        },
      }
      created.push(node)
      return node
    },
  }
  const reactDom = {
    createPortal: (children, container) => {
      const portal = { type: 'portal', props: {}, children, container }
      portals.push(portal)
      return portal
    },
  }

  const fetch = async (path) => {
    requests.push(path)
    if (path.startsWith(VERSION_PATH)) {
      if (versionFail) throw new Error('offline')
      return Response.json(version)
    }
    throw new Error('Unexpected request to ' + path)
  }

  const sharedState = {
    status: 'ready',
    value: { ...FIELD_VALUES },
    base: { ...FIELD_VALUES },
    user: undefined,
    writable: true,
    revision: 1,
  }
  const sharedForm = {
    getSnapshot: () => sharedState,
    subscribe: (listener) => {
      subscribers.add(listener)
      return () => { subscribers.delete(listener) }
    },
    mutate: async (ops, revision) => {
      mutations.push({ ops, revision })
      return true
    },
  }

  const window = {
    __ModuleLoader__: { load: (value) => { definition = value } },
  }
  vm.runInNewContext(source, {
    window,
    document,
    fetch,
    Response,
    AbortController,
    setTimeout: () => 0,
    clearTimeout() {},
  })
  const module = definition.factory((id) => {
    if (id === 'react') return react
    if (id === 'react-dom') return reactDom
    return {}
  })
  const configForms = {
    get: (id) => {
      formIds.push(id)
      assert.equal(id, 'supabase')
      return sharedForm
    },
  }
  module.apply({
    locale: {
      register() {},
      bind: () => (key) => key,
    },
    effect: (fn) => { fn() },
    get: (name) => name === 'configForms' ? configForms : undefined,
    configForms,
    slots: {
      inject: (_name, fn) => fn(),
      register: (spec, component) => {
        registrations.set(spec.name, { spec, component })
        registrations.set(spec.name + '#' + (spec.id ?? spec.key ?? ''), { spec, component })
        return () => {}
      },
    },
  })
  await new Promise((resolve) => setImmediate(resolve))

  function expand(node) {
    if (node === null || node === undefined || typeof node !== 'object') return node
    if (Array.isArray(node)) return node.map(expand)
    if (typeof node.type === 'function') return expand(node.type(node.props))
    return {
      ...node,
      children: node.children === undefined
        ? node.children
        : Array.isArray(node.children) ? node.children.map(expand) : expand(node.children),
    }
  }
  function render(name, props) {
    index = 0
    refIndex = 0
    effectIndex = 0
    effects.length = 0
    const { component } = registrations.get(name)
    const element = component(props)
    if (element === null || element === undefined) return null
    return expand(element)
  }
  function runEffects() {
    for (const fn of [...effects]) fn()
  }
  return {
    registrations,
    requests,
    portals,
    created,
    aside,
    queried,
    effects,
    mutations,
    formIds,
    subscribers,
    render,
    runEffects,
  }
}

async function flush() {
  await new Promise((resolve) => setImmediate(resolve))
}

function textOf(node) {
  if (node === null || node === undefined || node === false) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (typeof node === 'object') {
    if (node.type === 'style') return ''
    return textOf(node.children)
  }
  return ''
}

function findNode(node, predicate) {
  if (node === null || node === undefined || typeof node !== 'object') return null
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = findNode(child, predicate)
      if (hit !== null) return hit
    }
    return null
  }
  if (predicate(node)) return node
  return findNode(node.children, predicate)
}

/** Render the bundle-settings slot, attach the rail card, and settle its first check. */
async function mountRail(view, versionPromise = Promise.resolve()) {
  const t = (key) => key
  assert.equal(view.render('plugins.bundle.settings#supabase-version', { subject: SUBJECT, t }), null)
  view.runEffects()
  assert.equal(view.aside.children.length, 1, 'one rail container is appended')
  const container = view.aside.children[0]
  assert.equal(container.className, 'sbx-version-rail')
  assert.equal(container.attrs['data-plugin-version-rail'], '')
  const loading = view.render('plugins.bundle.settings#supabase-version', { subject: SUBJECT, t })
  assert.match(textOf(loading), /versionRailTitle/)
  assert.match(textOf(loading), /versionChecking/)
  view.runEffects()
  await flush()
  await versionPromise
  const tree = view.render('plugins.bundle.settings#supabase-version', { subject: SUBJECT, t })
  return { container, tree }
}

test('the bundle settings slot reuses the existing settings form through the shared entry form', async () => {
  const view = await mount()
  assert.equal(view.registrations.has('plugins.bundle.config'), false, 'never shadows the built-in Supabase account config')
  const settingsEntry = view.registrations.get('plugins.bundle.settings#supabase-settings')
  assert.equal(settingsEntry.spec.id, 'supabase-settings')
  assert.equal(settingsEntry.spec.locale, 'supabasePlugin')
  const versionEntry = view.registrations.get('plugins.bundle.settings#supabase-version')
  assert.equal(versionEntry.spec.id, 'supabase-version')
  assert.equal(versionEntry.spec.locale, 'supabasePlugin')
  assert.equal(versionEntry.spec.label(), 'versionTitle')

  const t = (key) => key
  const firstPage = view.render('plugins.bundle.settings#supabase-settings', { subject: SUBJECT, t })
  assert.ok(findNode(firstPage, (node) => node.type === 'input'), 'the page renders the settings form')
  view.runEffects()
  const page = view.render('plugins.bundle.settings#supabase-settings', { subject: SUBJECT, t })
  assert.deepEqual(view.formIds, ['supabase'], 'the bundle tab reads the shared supabase entry form')
  const text = textOf(page)
  assert.match(text, /skillsLabel/)
  assert.match(text, /projectRef/)
  assert.match(text, /readOnlyLabel/)
  assert.match(text, /features/)
  assert.match(text, /toolLoading/)
  assert.match(text, /reconnectNote/)
  assert.match(text, /save/)

  const input = findNode(page, (node) => node.type === 'input' && node.props?.id === 'id-project-ref')
  assert.ok(input, 'project ref input is rendered')
  input.props.onChange({ target: { value: 'abcdefghijklmnopqrst' } })
  const dirty = view.render('plugins.bundle.settings#supabase-settings', { subject: SUBJECT, t })
  const save = findNode(dirty, (node) => node.type === 'button' && node.props?.className === 'sbx-save')
  assert.ok(save)
  assert.equal(save.props.disabled, false)
  save.props.onClick()
  await flush()
  await flush()
  assert.equal(view.mutations.length, 1)
  assert.equal(view.mutations[0].revision, 1)
  // The ops were created inside the VM realm, so compare their plain JSON shape.
  assert.deepEqual(JSON.parse(JSON.stringify(view.mutations[0].ops)), [
    { op: 'set', path: ['projectRef'], value: 'abcdefghijklmnopqrst' },
  ])
})

test('version information mounts in the right rail below the native version facts', async () => {
  const view = await mount()
  const { container, tree } = await mountRail(view)
  assert.equal(view.portals.at(-1).container, container)
  assert.deepEqual(view.queried, [RAIL_SELECTOR])
  const text = textOf(tree)
  assert.match(text, /versionRailTitle/)
  assert.doesNotMatch(text, /versionTitle/)
  assert.match(text, /versionUpToDate/)
  assert.match(text, /versionLatest/)
  assert.doesNotMatch(text, /versionCurrent/)
  assert.match(text, /versionLastChecked/)
  assert.equal(view.requests.filter((path) => path.startsWith(VERSION_PATH)).length, 1)
  assert.equal(view.requests.at(-1), VERSION_PATH)

  const button = findNode(tree, (node) => node.type === 'button' && node.props?.className === 'sbx-version__check')
  assert.ok(button, 'Check again button is rendered')
  button.props.onClick()
  await flush()
  await flush()
  view.render('plugins.bundle.settings#supabase-version', { subject: SUBJECT, t: (key) => key })
  const checks = view.requests.filter((path) => path.startsWith(VERSION_PATH))
  assert.equal(checks.length, 2)
  assert.equal(checks[1], VERSION_PATH + '?refresh=1')
})

test('the rail card offers the release link when a newer version exists', async () => {
  const view = await mount({ version: UPDATE })
  const { tree } = await mountRail(view)
  const text = textOf(tree)
  assert.match(text, /versionAvailable/)
  assert.match(text, new RegExp(NEXT.replace(/\./g, '\\.')))
  assert.match(text, /versionLinkedNote/)
  const link = findNode(tree, (node) => node.type === 'a' && node.props?.className === 'sbx-version__link')
  assert.ok(link, 'release link is rendered')
  assert.equal(link.props.href, UPDATE.releaseUrl)
  assert.match(textOf(link), /versionRelease/)
})

test('the rail card reports every other version state', async () => {
  const cases = [
    ['ahead', /versionAhead/, { ...UP_TO_DATE, status: 'ahead', latest: PREVIOUS }],
    ['unpublished', /versionUnpublished/, { ...UP_TO_DATE, status: 'unpublished', latest: null }],
    ['unknown', /versionUnknown/, { ...UP_TO_DATE, status: 'unknown', latest: null }],
    ['unreachable', /versionUnreachable/, { ...UP_TO_DATE, status: 'unreachable', latest: null }],
  ]
  for (const [state, pattern, version] of cases) {
    const view = await mount({ version })
    const { tree } = await mountRail(view)
    assert.match(textOf(tree), pattern, state)
  }
})

test('the rail card reports an unreachable registry with a retryable button', async () => {
  const view = await mount({ versionFail: true })
  const { tree } = await mountRail(view)
  assert.match(textOf(tree), /versionUnreachable/)
  const button = findNode(tree, (node) => node.type === 'button' && node.props?.className === 'sbx-version__check')
  assert.equal(button.props.disabled, false)
})

test('the rail card renders only for its own bundle and does not touch the rail otherwise', async () => {
  const view = await mount()
  const other = view.render('plugins.bundle.settings#supabase-version', { subject: { kind: 'bundle', pkg: { name: 'other-plugin' } }, t: (key) => key })
  assert.equal(other, null)
  assert.equal(view.aside.children.length, 0)
  assert.equal(view.created.length, 0)
  assert.equal(view.queried.length, 0)
})
