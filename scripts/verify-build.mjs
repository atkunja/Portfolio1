import { readFile, stat } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

// The preserved site's HTML still references some photos from the site root.
// Verify those assets in the actual output, not just in the source directory.
let checked = 0
for (const route of ['index.html', 'classic/index.html', 'classic/projects/index.html']) {
  const html = await readFile(resolve('dist', route), 'utf8')
  const assets = [...html.matchAll(/(?:src|href|poster)="(\/[^"#?]+\.[a-z\d]+)(?:[?#][^"]*)?"/gi)].map(m => m[1])
  for (const asset of new Set(assets)) {
    assert.ok((await stat(resolve('dist', `.${asset}`))).isFile(), `${route}: missing ${asset}`)
    checked++
  }
}
const index = await readFile('dist/index.html', 'utf8')
assert.ok(index.includes('<h1>Ayush Kunjadia</h1>'))
for (const url of [
  'https://verdeluxecleaning.com/',
  'https://github.com/atkunja/cuda_force',
  'https://x.com/ayush_kunjadia',
  'https://github.com/atkunja',
  'https://www.linkedin.com/in/ayushkunjadia/',
  'mailto:ayushkun@umich.edu'
]) {
  assert.ok(index.includes(`href="${url}"`), `Missing homepage link: ${url}`)
}
console.log(`Production asset verification passed for ${checked} references.`)
