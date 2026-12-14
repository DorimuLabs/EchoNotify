import { source } from '@/lib/source'

export const dynamic = 'force-static'

export async function GET() {
  const sections = await Promise.all(source.getPages().map(async ({ url, data }) => {
    const { headings, contents } = await data.structuredData()
    const rows = new Map([['', { title: data.title, url, text: '' }]])
    for (const { id, content } of headings) {
      rows.set(id, { title: data.title + ' › ' + content, url: url + '#' + id, text: '' })
    }
    for (const { heading, content } of contents) {
      const row = rows.get(heading ?? '') ?? rows.get('')!
      // 去掉 Markdown 表格分隔符，保留中文、接口路径和带下划线的字段名。
      const text = content.replace(/\|\s*:?-{3,}:?(?=\s*\|)/g, ' ').replace(/[|`]/g, ' ')
      row.text += text.replace(/\s+/g, ' ').trim() + ' '
    }
    return [...rows.values()]
  }))
  return Response.json(sections.flat())
}
