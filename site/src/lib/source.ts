import { defineDocs } from 'fumadocs-mdx/macro'
import { loader } from 'fumadocs-core/source'

const guides = defineDocs({
  dir: '.generated/guide',
})
export const source = loader({
  baseUrl: '/guide',
  source: guides.toFumadocsSource(),
})
