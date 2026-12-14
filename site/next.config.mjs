import { createMDX } from 'fumadocs-mdx/next'
import { prepareGuides } from './scripts/guides.mjs'

const withMDX = createMDX()

export default function config(phase) {
  prepareGuides(phase === 'phase-development-server')
  return withMDX({
    output: 'export',
    images: { unoptimized: true },
    devIndicators: false,
  })
}
