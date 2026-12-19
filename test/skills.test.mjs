import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { createSkillProvider, parseSkillFile } from '../src/skills.js'

const NAMES = ['supabase', 'supabase-postgres-best-practices']

for (const name of NAMES) {
  test(`vendored skill ${name} parses with a name and description`, async () => {
    const text = await readFile(new URL(`../skills/${name}/SKILL.md`, import.meta.url), 'utf8')
    const parsed = parseSkillFile(text, name)
    assert.equal(parsed.name, name)
    assert.ok(parsed.description.length > 50)
    assert.ok(parsed.body.includes('#'))
    assert.equal(parsed.body.includes('\n---\nname:'), false)
  })
}

test('rejects a mismatched directory name', () => {
  assert.throws(() => parseSkillFile('---\nname: one\ndescription: "x"\n---\nbody\n', 'two'), /does not match/)
})

test('the provider lists nothing while the skills setting is off', async () => {
  const provider = createSkillProvider({}, () => false)
  assert.deepEqual(await provider.list(), [])
  assert.equal(await provider.get({ name: 'supabase' }), undefined)
})
