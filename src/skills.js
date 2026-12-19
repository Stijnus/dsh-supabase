/** Serves the packaged official Supabase skills through the Host skill registry. */

import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PROVIDER_NAME = 'supabase-skills'
const SKILLS_PATH = fileURLToPath(new URL('../skills/', import.meta.url))

/**
 * Same precedence as the packaged community skill packs: beats ~/.agents/skills,
 * yields to project roots and custom skill directories.
 */
const RANK = 400
const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Parse the flat YAML frontmatter the skill format uses for its header. Only the
 * two fields a skill summary needs, name and description, are read; nested
 * metadata and other top-level fields are ignored.
 * @param {string} text - the complete SKILL.md
 * @param {string} dirName - the skill directory name, which must equal the frontmatter name
 * @returns {{ name: string, description: string, body: string }} parsed skill
 */
export function parseSkillFile(text, dirName) {
  const lines = text.split(/\r?\n/)
  if (lines[0] !== '---') throw new Error(`${dirName}/SKILL.md has no frontmatter`)
  const end = lines.indexOf('---', 1)
  if (end < 0) throw new Error(`${dirName}/SKILL.md has no closing frontmatter delimiter`)

  const fields = new Map()
  for (const line of lines.slice(1, end)) {
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (match !== null && !match[1].includes(' ')) fields.set(match[1], match[2].trim())
  }
  const name = fields.get('name')
  const rawDescription = fields.get('description')
  if (!KEBAB_CASE.test(dirName)) throw new Error(`${dirName}/SKILL.md directory name is not kebab-case`)
  if (name !== dirName) throw new Error(`${dirName}/SKILL.md name ${JSON.stringify(name)} does not match its directory`)
  if (rawDescription === undefined || rawDescription === '') throw new Error(`${dirName}/SKILL.md has no description`)

  let description = rawDescription
  if (rawDescription.startsWith('"')) {
    try {
      description = JSON.parse(rawDescription)
    } catch {
      throw new Error(`${dirName}/SKILL.md description is not a valid double-quoted YAML scalar`)
    }
  } else if (rawDescription.startsWith("'")) {
    description = rawDescription.slice(1, -1).replace(/''/g, "'")
  }
  return { name, description, body: lines.slice(end + 1).join('\n') }
}

/**
 * Read every skill directory once. A malformed skill is reported and skipped so
 * one bad vendored file cannot hide the rest of the pack.
 * @param {{ logger?: { warn?: (message: string) => void } }} ctx - plugin context for warnings
 * @param {() => boolean} isEnabled - whether the user's Supabase skills setting is on
 * @returns {Promise<Array<{ name: string, description: string, body: string, dir: string, skillPath: string }>>}
 */
async function scanSkills(ctx, isEnabled) {
  if (!isEnabled()) return []
  let entries
  try {
    entries = await readdir(SKILLS_PATH, { withFileTypes: true })
  } catch (error) {
    ctx.logger?.warn?.(`supabase skills directory is not readable: ${error.message}`)
    return []
  }
  const skills = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const dir = join(SKILLS_PATH, entry.name)
    const skillPath = join(dir, 'SKILL.md')
    try {
      const parsed = parseSkillFile(await readFile(skillPath, 'utf8'), entry.name)
      skills.push({ ...parsed, dir, skillPath })
    } catch (error) {
      ctx.logger?.warn?.(`supabase skill "${entry.name}" ignored: ${error.message}`)
    }
  }
  return skills.sort((left, right) => left.name.localeCompare(right.name))
}

/**
 * Create the skill provider that the Host registry calls for listings and loads.
 * @param {{ logger?: { warn?: (message: string) => void } }} ctx - plugin context
 * @param {() => boolean} [isEnabled] - whether the skills are on; defaults to on
 * @returns {{ name: string, list: () => Promise<object[]>, get: (candidate: { name: string }) => Promise<object> }}
 */
export function createSkillProvider(ctx, isEnabled = () => true) {
  function summary(skill) {
    return {
      name: skill.name,
      description: skill.description,
      invocation: { modelInvocable: true, userInvocable: true },
      provider: PROVIDER_NAME,
      source: 'bundled',
      rank: RANK,
      resourceBase: { kind: 'directory', path: skill.dir },
      locator: skill.skillPath,
    }
  }

  return {
    name: PROVIDER_NAME,
    async list() {
      return (await scanSkills(ctx, isEnabled)).map(summary)
    },
    async get(candidate) {
      if (!isEnabled()) return undefined
      const skill = (await scanSkills(ctx, isEnabled)).find((entry) => entry.name === candidate.name)
      if (skill === undefined) throw new Error(`supabase skill "${candidate.name}" is no longer packaged`)
      return { ...summary(skill), content: skill.body }
    },
  }
}
