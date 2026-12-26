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
if (!index.includes('<body></body>')) {
  assert.ok(index.includes('id="experience"') && !index.includes('arena-view'), 'Production must serve the basic portfolio')
  assert.ok(index.includes('Oceanus Marine Technologies') && index.includes('January 2027'))
  assert.ok(index.includes('Marshall Wace') && index.includes('June 2027'))
  assert.ok(index.includes('id="education"') && index.includes('id="contact"'))
  assert.ok(index.includes('href="/classic/projects/"'))
  assert.ok(index.includes('href="mailto:ayushkun@umich.edu"'))
  assert.ok(index.includes('I’ll join'), 'Future internships are clearly identified')
  assert.ok(!index.includes('self.__next_f') && !index.includes('src="/index.js"'))
}
console.log(`Production asset verification passed for ${checked} references.`)
