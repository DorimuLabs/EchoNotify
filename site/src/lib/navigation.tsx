import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import type { Root } from 'fumadocs-core/page-tree'
import { BookOpen, FileCode2, Info, LifeBuoy, MessagesSquare } from 'lucide-react'
import { source } from './source'

function page(slug: string) {
  const entry = source.getPage(slug.split('/'))
  if (!entry) throw new Error(`找不到文档 ${slug}`)
  return { type: 'page' as const, name: entry.data.title, url: entry.url }
}

const apis = ['api', 'message-api', 'decision-api', 'robot-api'].map(page)
export const apiMenu = {
  type: 'menu' as const,
  text: 'API 参考',
  items: apis.map(({ name, url }) => ({ text: name, url })),
}
const services = ['third-party-services'].map(page)

export const tree: Root = {
  name: 'Echo酱',
  children: [
    {
      type: 'folder', name: '开始使用', icon: <BookOpen />, defaultOpen: true,
      children: ['getting-started', 'platforms', 'app-usage', 'web-console'].map(page),
    },
    {
      type: 'folder', name: '通知与协作', icon: <MessagesSquare />, defaultOpen: true,
      children: ['calls', 'destinations', 'delivery', 'decisions', 'robot-chat'].map(page),
    },
    {
      type: 'folder', name: '开发者接入', icon: <FileCode2 />, defaultOpen: true,
      children: [
        page('integrations'), page('playground'), apis[0], page('deep-links'), page('signing'),
        ...apis.slice(1), page('mcp'),
        { type: 'folder', name: '第三方服务接入', defaultOpen: true, children: services },
      ],
    },
    {
      type: 'folder', name: '支持与反馈', icon: <LifeBuoy />, defaultOpen: true,
      children: ['account', 'troubleshooting', 'faq', 'updates'].map(page),
    },
    {
      type: 'folder', name: '关于', icon: <Info />, defaultOpen: true,
      children: ['quotas', 'community', 'author'].map(page),
    },
  ],
}

export const sections = tree.children.flatMap(group => {
  if (group.type !== 'folder') return []
  const pages = group.children.flatMap(node => node.type === 'folder' ? node.children : [node])
  const urls = pages.flatMap(item => item.type === 'page' ? [item.url] : [])
  return [{ title: group.name, icon: group.icon, url: urls[0], urls: new Set(urls) }]
})

export const layoutOptions: BaseLayoutProps = {
  nav: {
    title: <span className="brand"><img width="30" height="30" alt="" src="/favicon.png" />Echo酱</span>,
    url: '/',
  },
  links: [
    { text: '使用指南', url: page('getting-started').url },
    apiMenu,
    { text: '在线调试', url: page('playground').url },
    { text: '网页工作台', url: 'https://echo.dorimu.cn/dashboard/user/', external: true, secondary: true },
  ],
}
