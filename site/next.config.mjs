import { createMDX } from 'fumadocs-mdx/next'
import { prepareGuides } from './scripts/guides.mjs'

const withMDX = createMDX()
export const assetPrefix = '/echo-docs'

export default function config(phase) {
  const dev = phase === 'phase-development-server'
  prepareGuides(dev)
  return withMDX({
    output: 'export',
    // Platform owns /_next/ on the shared origin. Only prefix the docs bundles.
    assetPrefix: dev ? undefined : assetPrefix,
    trailingSlash: true,
    images: { unoptimized: true },
    devIndicators: false,
  })
}
