import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { expect, test } from 'vitest'
import * as texts from '../lib/reading/texts'

const files = [...readdirSync('.'), ...readdirSync('docs').map((name) => `docs/${name}`)].filter((name) => name.endsWith('.md'))
const read = (file: string) => readFileSync(file, 'utf8')
const anchors = (markdown: string) =>
  [...markdown.matchAll(/^#+ (.+)$/gm)].map(([, heading]) => heading.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replace(/ /g, '-'))

test('links between documents work', () => {
  for (const file of files) {
    for (const [, link] of read(file).matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
      const [path, anchor] = link.split('#')
      const target = path ? join(dirname(file), path) : file
      expect(existsSync(target), `${file} links to ${link}`).toBe(true)
      if (anchor) expect(anchors(read(target)), `${file} links to ${link}`).toContain(anchor)
    }
  }
})

test('documents name commands and counts that match the code', () => {
  const { scripts } = JSON.parse(read('package.json'))
  for (const file of files) for (const [, name] of read(file).matchAll(/npm run ([\w:-]+)/g)) expect(scripts, file).toHaveProperty(name)
  const total = Object.values(texts).reduce((sum, list) => sum + Object.values(list).length, 0)
  for (const file of ['docs/READINGS.md', 'docs/BUILDING.md']) expect(read(file), file).toContain(`${total} `)
  const places = JSON.parse(read('public/cities.json')).rows.length.toLocaleString('en-US')
  expect(read('docs/BUILDING.md')).toContain(`${places} places`)
})
