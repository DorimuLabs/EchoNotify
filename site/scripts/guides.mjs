import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, watch, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'

const docs = join(process.cwd(), '..', 'docs')
const output = join(process.cwd(), '.generated', 'guide')

// GitHub 按主题分目录，网站保持原来的 /guide/<slug> 地址。
function slugOf(file) {
  return file.replace(/^[^/]+\//, '').replace(/\/README\.md$/, '').replace(/\.md$/, '')
}

function tabGroup(block) {
  const labels = []
  const tabs = block.trim().replace(/<details(?: open)?>\n<summary>(.+?)<\/summary>\n+([\s\S]*?)\n+<\/details>/g, (_, label, code) => {
    labels.push(label)
    return `<Tab value="${label}">\n\n${code}\n\n</Tab>`
  })
  const group = labels[0] === 'Bash' ? 'terminal' : labels[0] === 'Python' ? 'language' : undefined
  const sync = group ? ` groupId="echo-docs-${group}" persist` : ''
  return `<Tabs items={${JSON.stringify(labels)}}${sync}>\n\n${tabs}\n\n</Tabs>\n\n`
}

function renderPage(file, text, files) {
  const slug = slugOf(file)
  const [heading, ...lines] = text.trim().split('\n')
  if (!heading.startsWith('# ')) throw new Error(`${file} 缺少一级标题`)

  // 保持代码围栏内的示例原样，只增强正文中的标准 Markdown。
  const blocks = []
  const raw = lines.join('\n').trim()
    .replace(/^```[^\n]*\n[\s\S]*?^```$/gm, code => `@@CODE${blocks.push(code) - 1}@@`)
    .replace(/\n+---\n+\[返回文档目录\]\(.+?\)$/, '')
    // GitHub 从仓库根目录读取图片，导出站点使用 public 下的同一份文件。
    .replace(/\]\((?:\.\.\/)+site\/public\/echo-docs\//g, '](/echo-docs/')
    .replace(/\]\(([^):#\s]+\.md)(#[^)]*)?\)/g, (_, href, hash) => {
      const dest = posix.join(posix.dirname(file), href)
      if (!files.has(dest)) throw new Error(`${file} 引用了不存在的文档 ${href}`)
      return `](/guide/${slugOf(dest)}${hash ?? ''})`
    })
  const restore = body => body.replace(/@@CODE(\d+)@@/g, (_, id) => blocks[id])
  let body = raw
    .replace(/^<a name="([^"]+)"><\/a>\n\n(#+ .+)$/gm, '$2 [#$1]')
    .replace(/^<a name="([^"]+)"><\/a>$/gm, '<span id="$1"></span>')
    .replace(/^`(POST|GET|DELETE) (\/[^`]+)`$/gm, '<Endpoint method="$1" path="$2" />')
    .replace(/^\| 字段 \| 类型 \|.*(?:\n\|.*)+/gm, table => `<div className="api-fields">\n\n${table}\n\n</div>`)
    .replace(/^> \[!(WARNING|NOTE)\]\n> \*\*(.+?)\*\*\n>\n((?:> .+(?:\n(?=> )|$))+)/gm,
      (_, kind, title, note) => `<Callout type="${kind === 'WARNING' ? 'warn' : 'info'}" title="${title}">\n\n${note.replace(/^> /gm, '')}\n\n</Callout>`)
    // 允许各示例在代码前单独写一行说明，例如只在 CMD 页签提示令牌会回显。
    .replace(/(?:^<details(?: open)?>\n<summary>.+?<\/summary>\n+(?:[^\n<>@]+\n+)?@@CODE\d+@@\n+<\/details>\n*)+/gm, tabGroup)

  if (slug === 'playground') {
    body = "import WebhookPlayground from '@/components/webhook-playground'\n\n" +
      body.replace(/^\[打开在线调试\]\(.+\)\n\n(?:\d+\. .+\n)+/m, '<WebhookPlayground />\n')
  }
  const markdown = (heading + '\n\n' + restore(raw)).replace(/\]\(\/(guide|echo-docs)\//g, '](https://echo.dorimu.cn/$1/')
  return { slug, title: heading.slice(2).trim(), body: restore(body).trim(), markdown }
}

function sync() {
  const files = new Set(readdirSync(docs, { recursive: true }).map(file => file.replaceAll('\\', '/'))
    .filter(file => file.endsWith('.md') && file.includes('/')))
  const pages = new Map()
  for (const file of files) {
    const page = renderPage(file, readFileSync(join(docs, file), 'utf8').replaceAll('\r\n', '\n'), files)
    if (pages.has(page.slug)) throw new Error(`重复的文档地址 ${page.slug}`)
    pages.set(page.slug, page)
  }

  // 两页共用快速开始中的发送示例。GitHub 版通过相对链接前往示例。
  const first = pages.get('getting-started').body.match(/<Tabs [\s\S]*?<\/Tabs>/)?.[0]
  if (first) {
    const api = pages.get('api')
    api.body = api.body.replace(/^\[.+?\]\(\/guide\/getting-started#推送消息\)$/m, () => first)
  }

  mkdirSync(output, { recursive: true })
  const stale = new Set(readdirSync(output, { recursive: true }).filter(file => file.endsWith('.mdx')).map(file => join(output, file)))
  for (const { slug, title, body } of pages.values()) {
    const dest = join(output, slug + '.mdx')
    const content = `---\ntitle: ${JSON.stringify(title)}\n---\n\n${body}\n`
    stale.delete(dest)
    mkdirSync(dirname(dest), { recursive: true })
    if (!existsSync(dest) || readFileSync(dest, 'utf8') !== content) writeFileSync(dest, content)
  }
  for (const dest of stale) unlinkSync(dest)
  const raw = join(output, '..', 'markdown.json')
  const json = JSON.stringify(Object.fromEntries([...pages].map(([slug, page]) => [slug, page.markdown])))
  if (!existsSync(raw) || readFileSync(raw, 'utf8') !== json) writeFileSync(raw, json)
}

export function prepareGuides(dev) {
  sync()
  if (!dev) return
  let timer
  watch(docs, { recursive: true, persistent: false }, () => {
    clearTimeout(timer)
    timer = setTimeout(sync, 100)
  })
}
