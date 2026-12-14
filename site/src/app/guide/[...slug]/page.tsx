import { notFound } from 'next/navigation'
import { DocsBody, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/spacious/page'
import { ArticleActions } from '@/components/guide-toolbar'
import { source } from '@/lib/source'
import { getMDXComponents } from '@/mdx-components'

type Props = { params: Promise<{ slug: string[] }> }

export const dynamicParams = false
export function generateStaticParams() {
  return source.generateParams()
}

async function getGuide({ params }: Props) {
  const { slug } = await params
  return source.getPage(slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const page = await getGuide(props)
  return { title: page.data.title, description: page.data.description }
}

export default async function GuidePage(props: Props) {
  const { data, url, slugs } = await getGuide(props)
  const { body: Body, toc } = await data.load()
  const playground = url === '/guide/playground'
  return (
    <DocsPage
      full={playground}
      toc={toc}
      tableOfContent={{ single: false }}
      tableOfContentPopover={{ trigger: { 'aria-label': '本页目录' } }}
    >
      <DocsTitle id={data.title.toLowerCase().replace(/\s+/g, '-')}>{data.title}</DocsTitle>
      {!playground && url !== '/guide/author' && <ArticleActions path={'/markdown/' + slugs.join('/') + '.md'} />}
      <DocsBody className="guide-prose"><Body components={getMDXComponents()} /></DocsBody>
    </DocsPage>
  )
}
