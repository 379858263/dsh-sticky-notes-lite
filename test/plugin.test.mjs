import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const React = require('react')
const TestRenderer = require('react-test-renderer')
const { act } = TestRenderer

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const originalConsoleError = console.error
console.error = (...args) => {
  if (String(args[0]).includes('react-test-renderer is deprecated')) return
  originalConsoleError(...args)
}

const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
const STORAGE_KEY = 'dsh.sticky-notes:v1'
const DRAFT_KEY = 'dsh.sticky-notes:draft:v1'
const EDIT_DRAFT_KEY = 'dsh.sticky-notes:edit-draft:v1'
const RECOVERY_KEY = 'dsh.sticky-notes:recovery:v1'
const NS = 'sticky-notes'

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  let failReads = false
  let failWrites = false
  return {
    getItem(key) {
      if (failReads) throw new Error('storage blocked')
      return data.has(key) ? data.get(key) : null
    },
    setItem(key, value) {
      if (failWrites) throw new Error('quota exceeded')
      data.set(key, String(value))
    },
    removeItem(key) {
      if (failWrites) throw new Error('quota exceeded')
      data.delete(key)
    },
    setFailReads(value) { failReads = value },
    setFailWrites(value) { failWrites = value },
    snapshot() { return Object.fromEntries(data) },
  }
}

function translate(dictionaries, locale, key, params) {
  const template = dictionaries[locale]?.[key] ?? dictionaries.en[key] ?? key
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name) => (
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  ))
}

function createHarness(options = {}) {
  const storage = memoryStorage(options.initialStorage)
  if (options.failWrites) storage.setFailWrites(true)
  if (options.failReads) storage.setFailReads(true)
  const clipboardWrites = []
  const focusCalls = []
  const draftNodes = []
  const resizeObservers = []
  const clipboard = {
    writeText: async text => { clipboardWrites.push(text) },
  }
  const listeners = new Map()
  let uuid = 0
  const window = {
    localStorage: storage,
    crypto: {
      randomUUID: () => `00000000-0000-4000-8000-${String(++uuid).padStart(12, '0')}`,
    },
    setTimeout: (callback, delay) => setTimeout(callback, delay),
    clearTimeout: handle => clearTimeout(handle),
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(listener)
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener)
    },
  }
  if (options.withResizeObserver) {
    window.ResizeObserver = class {
      constructor(callback) {
        this.callback = callback
        this.disconnected = false
        this.target = null
        resizeObservers.push(this)
      }
      observe(target) { this.target = target }
      disconnect() { this.disconnected = true }
    }
  }
  let definition
  window.__ModuleLoader__ = { load(value) { definition = value } }
  const sandbox = {
    window,
    navigator: { clipboard },
    console,
    setTimeout,
    clearTimeout,
  }
  const context = vm.createContext(sandbox)
  vm.runInContext(source, context, { filename: 'client.js' })

  const plugin = definition.factory(name => {
    if (name === 'react') return React
    throw new Error(`unexpected runtime import: ${name}`)
  })

  const dictionaries = {}
  let locale = options.locale ?? 'zh'
  const effects = []
  const injections = []
  const registrations = []
  let disposer
  const ctx = {
    effect(callback, label) {
      const result = callback()
      effects.push({ label, result })
      return result
    },
    locale: {
      register(namespace, dicts) {
        dictionaries[namespace] = dicts
        return () => { delete dictionaries[namespace] }
      },
      bind(namespace) {
        return (key, params) => translate(dictionaries[namespace], locale, key, params)
      },
    },
    slots: {
      inject(name, callback) {
        injections.push(name)
        disposer = callback()
        return () => {}
      },
      register(options, component) {
        registrations.push({ options, component })
        return () => {}
      },
    },
  }
  plugin.apply(ctx)

  return {
    definition,
    plugin,
    storage,
    window,
    clipboard,
    clipboardWrites,
    focusCalls,
    draftNodes,
    resizeObservers,
    dictionaries,
    effects,
    injections,
    registrations,
    ctx,
    get disposer() { return disposer },
    t: (key, params) => translate(dictionaries[NS], locale, key, params),
    setLocale(next) { locale = next },
    dispatchStorage(event) {
      for (const listener of listeners.get('storage') ?? []) listener(event)
    },
  }
}

function collectText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(collectText).join('\n')
  if (node.type === 'style') return ''
  return collectText(node.children ?? [])
}

function instanceText(instance) {
  return instance.children.map(child => (
    typeof child === 'string' ? child : instanceText(child)
  )).join('')
}

function makeNodeMock(element, harness) {
  if (element.type === 'textarea') {
    const node = {
      style: {},
      value: element.props.value ?? '',
      scrollHeight: 120,
      clientWidth: 500,
      focus() {
        harness.focusCalls.push(element.props.id === 'dsh-notes-draft' ? 'composer' : 'editor')
      },
      setSelectionRange() {},
    }
    if (element.props.id === 'dsh-notes-draft') harness.draftNodes.push(node)
    return node
  }
  if (element.type === 'button') {
    return {
      focus() {
        harness.focusCalls.push(element.props.className?.includes('toast-action') ? 'undo' : 'button')
      },
    }
  }
  if (element.type === 'section') {
    return { querySelector() { return null } }
  }
  return {}
}

async function render(harness) {
  let renderer
  await act(async () => {
    renderer = TestRenderer.create(
      React.createElement(harness.registrations.find(entry => entry.options.name === 'main').component, {
        t: harness.t,
      }),
      { createNodeMock: element => makeNodeMock(element, harness) },
    )
  })
  return renderer
}

function text(renderer) {
  return collectText(renderer.toJSON())
}

function draft(renderer) {
  return renderer.root.findByProps({ id: 'dsh-notes-draft' })
}

async function change(renderer, value) {
  await act(async () => {
    draft(renderer).props.onChange({ target: { value } })
  })
}

async function pressKey(renderer, key, overrides = {}) {
  let prevented = false
  await act(async () => {
    draft(renderer).props.onKeyDown({
      key,
      shiftKey: false,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      keyCode: key === 'Enter' ? 13 : key === 'Escape' ? 27 : 0,
      nativeEvent: { isComposing: false },
      preventDefault() { prevented = true },
      ...overrides,
    })
  })
  return prevented
}

async function editKey(renderer, key, overrides = {}) {
  let prevented = false
  const input = renderer.root.find(node => node.type === 'textarea' && node.props['aria-label'] === '编辑便签')
  await act(async () => {
    input.props.onKeyDown({
      key,
      shiftKey: false,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      keyCode: key === 'Enter' ? 13 : key === 'Escape' ? 27 : 0,
      nativeEvent: { isComposing: false },
      preventDefault() { prevented = true },
      ...overrides,
    })
  })
  return prevented
}

function buttons(renderer) {
  return renderer.root.findAllByType('button')
}

function buttonByTitle(renderer, title) {
  const button = buttons(renderer).find(candidate => candidate.props.title === title)
  assert.ok(button, `button titled ${title}`)
  return button
}

function buttonByText(renderer, label) {
  const button = buttons(renderer).find(candidate => instanceText(candidate) === label)
  assert.ok(button, `button labelled ${label}`)
  return button
}

async function addNote(renderer, value) {
  await change(renderer, value)
  const prevented = await pressKey(renderer, 'Enter')
  assert.equal(prevented, true)
}

test('registers the sidebar entry, main panel, and localized labels', () => {
  const harness = createHarness()
  assert.equal(harness.definition.id, 'dsh-sticky-notes-lite')
  assert.deepEqual([...harness.plugin.inject], ['slots', 'locale'])
  assert.deepEqual(harness.injections, ['sidebar.panellist', 'main'])
  assert.equal(harness.registrations.length, 2)
  assert.deepEqual(Object.keys(harness.dictionaries[NS]).sort(), ['en', 'zh'])
  assert.deepEqual(Object.keys(harness.dictionaries[NS].en).sort(), Object.keys(harness.dictionaries[NS].zh).sort())
  assert.deepEqual(harness.effects.map(effect => effect.label), ['dsh-sticky-notes: dictionaries'])

  const sidebar = harness.registrations.find(entry => entry.options.name === 'sidebar.panellist')
  assert.equal(sidebar.options.id, 'sticky-notes')
  assert.equal(sidebar.options.order, 5)
  assert.equal(sidebar.options.locale, NS)
  assert.equal(sidebar.options.label(), '便签墙')
  harness.setLocale('en')
  assert.equal(sidebar.options.label(), 'Sticky notes')
  assert.equal(typeof sidebar.component, 'function')

  const main = harness.registrations.find(entry => entry.options.name === 'main')
  assert.equal(main.options.name, 'main')
  assert.equal(main.options.key, 'sticky-notes')
  assert.equal(main.options.locale, NS)
  assert.equal(typeof main.component, 'function')
})

test('opens on a friendly empty wall and preserves a draft across remounts', async () => {
  const harness = createHarness()
  let renderer = await render(harness)
  assert.match(text(renderer), /灵感便签墙/)
  assert.match(text(renderer), /0 张便签/)
  assert.match(text(renderer), /把第一个念头贴上来/)
  assert.match(text(renderer), /仅保存在本机/)
  assert.equal(draft(renderer).props.autoFocus, true)
  assert.equal(buttonByText(renderer, '贴到墙上').props.disabled, true)

  await change(renderer, '第一张便签\n第二行')
  assert.equal(harness.storage.getItem(DRAFT_KEY), '第一张便签\n第二行')
  assert.equal(buttonByText(renderer, '贴到墙上').props.disabled, false)
  await act(async () => { renderer.unmount() })

  renderer = await render(harness)
  assert.equal(draft(renderer).props.value, '第一张便签\n第二行')
  assert.equal(harness.storage.getItem(DRAFT_KEY), '第一张便签\n第二行')
  const prevented = await pressKey(renderer, 'Enter')
  assert.equal(prevented, true)
  assert.match(text(renderer), /1 张便签/)
  assert.match(text(renderer), /第一张便签\n第二行/)
  assert.equal(draft(renderer).props.value, '')
  assert.equal(harness.storage.getItem(DRAFT_KEY), null)
  assert.deepEqual(JSON.parse(harness.storage.getItem(STORAGE_KEY)), {
    version: 1,
    notes: [{
      id: '00000000-0000-4000-8000-000000000001',
      text: '第一张便签\n第二行',
      createdAt: JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes[0].createdAt,
      updatedAt: JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes[0].updatedAt,
      tone: JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes[0].tone,
    }],
  })
  await act(async () => { renderer.unmount() })
})

test('Enter submits, while Shift+Enter, IME composition, blank text, and clicks also behave', async () => {
  const harness = createHarness()
  const renderer = await render(harness)

  await change(renderer, 'Idea one')
  assert.equal(await pressKey(renderer, 'Enter', { shiftKey: true }), false)
  assert.equal(renderer.root.findAllByType('article').length, 0)

  await act(async () => { draft(renderer).props.onCompositionStart() })
  assert.equal(await pressKey(renderer, 'Enter', { nativeEvent: { isComposing: true }, keyCode: 229 }), false)
  assert.equal(renderer.root.findAllByType('article').length, 0)
  await act(async () => { draft(renderer).props.onCompositionEnd() })

  assert.equal(await pressKey(renderer, 'Enter', { nativeEvent: { isComposing: true } }), false)
  assert.equal(renderer.root.findAllByType('article').length, 0)
  assert.equal(await pressKey(renderer, 'Enter'), true)
  assert.equal(renderer.root.findAllByType('article').length, 1)

  await change(renderer, '   \n  ')
  assert.equal(buttonByText(renderer, '贴到墙上').props.disabled, true)
  await pressKey(renderer, 'Enter')
  assert.equal(renderer.root.findAllByType('article').length, 1)

  await change(renderer, 'Submitted with the button')
  let prevented = false
  await act(async () => {
    renderer.root.findByType('form').props.onSubmit({ preventDefault() { prevented = true } })
  })
  assert.equal(prevented, true)
  assert.equal(renderer.root.findAllByType('article').length, 2)
  assert.match(text(renderer), /2 张便签/)
  assert.ok(renderer.root.findAllByType('article')[0].findAll(node => node.type === 'p')[0].children.join('') === 'Submitted with the button')
  const stored = JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes
  assert.deepEqual(stored.map(note => note.text), ['Submitted with the button', 'Idea one'])
  await act(async () => { renderer.unmount() })
})

test('edits persist across remounts, save with Ctrl+Enter, cancel with Escape, and undo deletion accessibly', async () => {
  const harness = createHarness()
  let renderer = await render(harness)
  await addNote(renderer, 'First idea')

  await act(async () => { buttonByTitle(renderer, '编辑便签').props.onClick() })
  let editor = renderer.root.find(node => node.type === 'textarea' && node.props['aria-label'] === '编辑便签')
  assert.equal(editor.props.value, 'First idea')
  await act(async () => { editor.props.onChange({ target: { value: 'Updated idea' } }) })
  assert.equal(JSON.parse(harness.storage.getItem(EDIT_DRAFT_KEY)).text, 'Updated idea')
  assert.equal(draft(renderer).props.autoFocus, false)

  await act(async () => { renderer.unmount() })
  renderer = await render(harness)
  editor = renderer.root.find(node => node.type === 'textarea' && node.props['aria-label'] === '编辑便签')
  assert.equal(editor.props.value, 'Updated idea')
  assert.doesNotMatch(text(renderer), /First idea/)
  assert.equal(await editKey(renderer, 'Enter', { ctrlKey: true }), true)
  assert.match(text(renderer), /Updated idea/)
  assert.match(text(renderer), /便签已更新/)
  assert.equal(renderer.root.findAll(node => node.type === 'textarea').length, 1)
  assert.equal(harness.storage.getItem(EDIT_DRAFT_KEY), null)
  assert.equal(JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes[0].text, 'Updated idea')

  await act(async () => { buttonByTitle(renderer, '编辑便签').props.onClick() })
  editor = renderer.root.find(node => node.type === 'textarea' && node.props['aria-label'] === '编辑便签')
  await act(async () => { editor.props.onChange({ target: { value: 'Discard me' } }) })
  assert.equal(JSON.parse(harness.storage.getItem(EDIT_DRAFT_KEY)).text, 'Discard me')
  assert.equal(await editKey(renderer, 'Escape'), true)
  assert.match(text(renderer), /Updated idea/)
  assert.doesNotMatch(text(renderer), /Discard me/)
  assert.equal(harness.storage.getItem(EDIT_DRAFT_KEY), null)
  assert.equal(JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes[0].text, 'Updated idea')

  await act(async () => { buttonByTitle(renderer, '删除便签').props.onClick() })
  assert.match(text(renderer), /0 张便签/)
  assert.match(text(renderer), /把第一个念头贴上来/)
  assert.match(text(renderer), /便签已删除/)
  assert.equal(harness.focusCalls.at(-1), 'undo')
  assert.equal(JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes.length, 0)
  await act(async () => { buttonByText(renderer, '撤销').props.onClick() })
  assert.match(text(renderer), /1 张便签/)
  assert.match(text(renderer), /Updated idea/)
  assert.equal(harness.focusCalls.at(-1), 'composer')
  assert.doesNotMatch(text(renderer), /便签已删除/)
  assert.deepEqual(JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes.map(note => note.text), ['Updated idea'])
  await act(async () => { renderer.unmount() })
})

test('loads valid stored notes, ignores bad entries, syncs across tabs, and warns on corruption', async () => {
  const valid = {
    version: 1,
    notes: [
      { id: 'older', text: 'Older idea', createdAt: 1700000000000, updatedAt: 1700000000000, tone: 0 },
      { id: 'blank', text: '   ', createdAt: 1700000000001 },
      { id: 'newer', text: 'Newer idea', createdAt: 1800000000000, updatedAt: 1800000000000, tone: 2 },
      { id: 'older', text: 'Duplicate id', createdAt: 1900000000000 },
      { id: 'bad-date', text: 'Invalid date', createdAt: 'not a date' },
    ],
  }
  const harness = createHarness({ initialStorage: { [STORAGE_KEY]: JSON.stringify(valid) } })
  const renderer = await render(harness)
  assert.match(text(renderer), /2 张便签/)
  const cards = renderer.root.findAllByType('article')
  assert.equal(cards.length, 2)
  assert.equal(instanceText(cards[0]).startsWith('Newer idea'), true)
  assert.equal(instanceText(cards[1]).startsWith('Older idea'), true)

  await act(async () => {
    harness.dispatchStorage({
      key: STORAGE_KEY,
      newValue: JSON.stringify({
        version: 1,
        notes: [{ id: 'remote', text: 'From another tab', createdAt: 1900000000000, tone: 1 }],
      }),
    })
  })
  assert.match(text(renderer), /1 张便签/)
  assert.match(text(renderer), /From another tab/)
  assert.doesNotMatch(text(renderer), /Newer idea/)

  await act(async () => {
    harness.dispatchStorage({ key: STORAGE_KEY, newValue: '{not json' })
  })
  assert.match(text(renderer), /0 张便签/)
  assert.match(text(renderer), /无法读取之前保存的便签/)
  assert.match(text(renderer), /原始内容已另存一份/)
  assert.equal(harness.storage.getItem(RECOVERY_KEY), '{not json')
  await act(async () => { renderer.unmount() })

  const corrupt = createHarness({ initialStorage: { [STORAGE_KEY]: '{not json' } })
  const corruptRenderer = await render(corrupt)
  assert.match(text(corruptRenderer), /无法读取之前保存的便签/)
  assert.match(text(corruptRenderer), /原始内容已另存一份/)
  assert.equal(corrupt.storage.getItem(STORAGE_KEY), '{not json')
  assert.equal(corrupt.storage.getItem(RECOVERY_KEY), '{not json')
  await change(corruptRenderer, 'A fresh note draft')
  assert.match(text(corruptRenderer), /无法读取之前保存的便签/)
  await pressKey(corruptRenderer, 'Enter')
  assert.match(text(corruptRenderer), /1 张便签/)
  assert.doesNotMatch(text(corruptRenderer), /无法读取之前保存的便签/)
  assert.equal(corrupt.storage.getItem(RECOVERY_KEY), '{not json')
  await act(async () => { corruptRenderer.unmount() })
})

test('keeps unsaved text in the composer, survives remount, and saves after storage returns', async () => {
  const harness = createHarness()
  let renderer = await render(harness)
  await change(renderer, 'Keep this visible')
  assert.equal(harness.storage.getItem(DRAFT_KEY), 'Keep this visible')
  harness.storage.setFailWrites(true)
  assert.equal(await pressKey(renderer, 'Enter'), true)
  assert.equal(renderer.root.findAllByType('article').length, 0)
  assert.equal(draft(renderer).props.value, 'Keep this visible')
  assert.equal(harness.storage.getItem(DRAFT_KEY), 'Keep this visible')
  assert.match(text(renderer), /保存失败，内容仍留在输入框/)
  assert.match(text(renderer), /无法保存到浏览器本地存储/)
  assert.equal(harness.storage.getItem(STORAGE_KEY), null)

  await act(async () => { renderer.unmount() })
  renderer = await render(harness)
  assert.equal(draft(renderer).props.value, 'Keep this visible')
  assert.equal(renderer.root.findAllByType('article').length, 0)
  assert.match(text(renderer), /无法保存到浏览器本地存储/)

  harness.storage.setFailWrites(false)
  assert.equal(await pressKey(renderer, 'Enter'), true)
  assert.doesNotMatch(text(renderer), /无法保存到浏览器本地存储/)
  assert.equal(renderer.root.findAllByType('article').length, 1)
  assert.equal(draft(renderer).props.value, '')
  assert.equal(harness.storage.getItem(DRAFT_KEY), null)
  assert.deepEqual(JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes.map(note => note.text), ['Keep this visible'])
  await act(async () => { renderer.unmount() })
})

test('clears only the affected write warning and keeps editing open after a failed edit write', async () => {
  const harness = createHarness()
  const renderer = await render(harness)
  harness.storage.setFailWrites(true)
  await change(renderer, 'Small draft')
  assert.match(text(renderer), /无法保存到浏览器本地存储/)
  harness.storage.setFailWrites(false)
  await change(renderer, 'Draft grows and saves')
  assert.doesNotMatch(text(renderer), /无法保存到浏览器本地存储/)
  await pressKey(renderer, 'Enter')
  assert.equal(renderer.root.findAllByType('article').length, 1)

  harness.storage.setFailWrites(true)
  await act(async () => { buttonByTitle(renderer, '编辑便签').props.onClick() })
  let editor = renderer.root.find(node => node.type === 'textarea' && node.props['aria-label'] === '编辑便签')
  await act(async () => { editor.props.onChange({ target: { value: 'Changed while storage is full' } }) })
  assert.equal(await editKey(renderer, 'Enter', { ctrlKey: true }), true)
  editor = renderer.root.find(node => node.type === 'textarea' && node.props['aria-label'] === '编辑便签')
  assert.equal(editor.props.value, 'Changed while storage is full')
  assert.match(text(renderer), /保存失败，更改未写入本机/)
  assert.doesNotMatch(text(renderer), /便签已更新/)
  assert.equal(JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes[0].text, 'Draft grows and saves')

  harness.storage.setFailWrites(false)
  await act(async () => { editor.props.onChange({ target: { value: 'Changed after recovery' } }) })
  assert.equal(await editKey(renderer, 'Enter', { ctrlKey: true }), true)
  assert.match(text(renderer), /便签已更新/)
  assert.doesNotMatch(text(renderer), /保存失败/)
  assert.equal(JSON.parse(harness.storage.getItem(STORAGE_KEY)).notes[0].text, 'Changed after recovery')
  await act(async () => { renderer.unmount() })
})

test('composer auto-height follows content and width changes without shrinking below its minimum', async () => {
  const harness = createHarness({ withResizeObserver: true })
  const renderer = await render(harness)
  await change(renderer, 'Line one\nLine two')
  const node = harness.draftNodes.at(-1)
  const activeObserver = () => harness.resizeObservers
    .filter(observer => !observer.disconnected && observer.target === node)
    .at(-1)
  assert.ok(node)
  assert.ok(activeObserver())
  assert.equal(node.style.height, '120px')
  assert.equal(node.style.overflowY, 'hidden')

  node.scrollHeight = 180
  node.clientWidth = 320
  await act(async () => { activeObserver().callback() })
  assert.equal(node.style.height, '180px')
  assert.equal(node.style.overflowY, 'hidden')

  node.scrollHeight = 320
  node.clientWidth = 300
  await act(async () => { activeObserver().callback() })
  assert.equal(node.style.height, '244px')
  assert.equal(node.style.overflowY, 'auto')
  await act(async () => { renderer.unmount() })
})

test('copy uses the clipboard and reports both outcomes; English copy is available', async () => {
  const harness = createHarness({ locale: 'en' })
  const renderer = await render(harness)
  assert.match(text(renderer), /Sticky-note wall/)
  assert.match(text(renderer), /0 notes/)
  assert.match(text(renderer), /Pin your first thought/)
  await addNote(renderer, 'Copy this thought')
  assert.match(text(renderer), /1 note/)
  await act(async () => { buttonByTitle(renderer, 'Copy note').props.onClick() })
  assert.deepEqual(harness.clipboardWrites, ['Copy this thought'])
  assert.match(text(renderer), /Note copied/)

  harness.clipboard.writeText = async () => { throw new Error('denied') }
  await act(async () => { buttonByTitle(renderer, 'Copy note').props.onClick() })
  assert.match(text(renderer), /Could not copy\. Select the text and copy it manually\./)
  await act(async () => { renderer.unmount() })
})

test('a slow copy result does not replace a newer delete notice', async () => {
  const harness = createHarness()
  const renderer = await render(harness)
  await addNote(renderer, 'Slow copy')
  let finishCopy
  harness.clipboard.writeText = () => new Promise(resolve => { finishCopy = resolve })
  await act(async () => { buttonByTitle(renderer, '复制便签').props.onClick() })
  await act(async () => { buttonByTitle(renderer, '删除便签').props.onClick() })
  assert.match(text(renderer), /便签已删除/)
  assert.ok(buttonByText(renderer, '撤销'))

  await act(async () => {
    finishCopy()
    await Promise.resolve()
  })
  assert.match(text(renderer), /便签已删除/)
  assert.doesNotMatch(text(renderer), /已复制便签内容/)
  assert.ok(buttonByText(renderer, '撤销'))
  await act(async () => { renderer.unmount() })
})
