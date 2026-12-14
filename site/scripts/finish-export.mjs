import { copyFileSync, mkdirSync, readdirSync, renameSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { assetPrefix } from '../next.config.mjs'

const out = resolve(import.meta.dirname, '../out')

// Next prefixes the URLs, but still writes the files to out/_next.
const assets = join(out, assetPrefix, '_next')
mkdirSync(dirname(assets), { recursive: true })
renameSync(join(out, '_next'), assets)

// Keep published .html links alongside the directory indexes used by OpenResty.
const guides = join(out, 'guide')
for (const name of readdirSync(guides, { recursive: true })) {
  if (basename(name) === 'index.html' && name !== 'index.html') {
    copyFileSync(join(guides, name), join(guides, dirname(name) + '.html'))
  }
}
