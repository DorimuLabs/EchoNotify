import { readFile } from 'node:fs/promises'
import { source } from '@/lib/source'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return source.getPages().map(({ slugs }) => ({ file: (slugs.join('/') + '.md').split('/') }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const { file } = await params
  const pages: Record<string, string> = JSON.parse(await readFile('.generated/markdown.json', 'utf8'))
  const markdown = pages[file.join('/').replace(/\.md$/, '')]
  if (!markdown) return new Response(null, { status: 404 })
  return new Response(markdown, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
