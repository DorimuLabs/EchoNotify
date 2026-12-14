import type { Metadata } from 'next'
import { RootProvider } from 'fumadocs-ui/provider/next'
import { GuideSearch } from '@/components/guide-search'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Echo酱 · EchoNotify 使用指南与开发者文档', template: '%s | Echo酱' },
  description: 'Echo酱多端消息推送，支持 Android、HarmonyOS、iOS 和网页端。',
  icons: { icon: '/favicon.png' },
}

const translations = {
  'Search(search trigger)': '搜索文档',
  'Search(search dialog)': '搜索文档',
  'Open Search(search trigger)(aria-label)': '打开搜索',
  'Close Search(search dialog)(aria-label)': '关闭搜索',
  'No results found(search dialog)': '没有找到相关内容',
  'Next Page(pagination)': '下一页',
  'Previous Page(pagination)': '上一页',
  'On this page(table of contents)': '本页目录',
  'No Headings(table of contents)': '本页暂无小节',
  'Table of Contents(inline table of contents)': '本页目录',
  'Skip to Content(skip link)': '跳到正文',
  'Open Sidebar(sidebar)(aria-label)': '打开文档导航',
  'Close Sidebar(sidebar)(aria-label)': '关闭文档导航',
  'Close Sidebar(aria-label)': '关闭文档导航',
  'Collapse Sidebar(sidebar)(aria-label)': '切换左侧导航',
  'Options(aria-label)': '更多操作',
  'Theme(site menu)': '主题',
  'Copy Markdown(page actions)': '复制 Markdown',
  'Copied Markdown(page actions)': '已复制 Markdown',
  'Hide Sidebar(sidebar)': '隐藏侧栏',
  'Show Sidebar(sidebar)': '显示侧栏',
  'Toggle Menu(home layout header)(aria-label)': '网站导航',
  'Toggle Theme(theme switcher)(aria-label)': '切换外观',
  'Light(theme switcher)(aria-label)': '浅色',
  'Dark(theme switcher)(aria-label)': '深色',
  'System(theme switcher)(aria-label)': '跟随系统',
  'Copy Text(code block)(aria-label)': '复制代码',
  'Copied Text(code block)(aria-label)': '已复制代码',
  'Copy Anchor Link(heading anchor)(aria-label)': '复制本节链接',
  'Copied Anchor Link(heading anchor)(aria-label)': '已复制本节链接',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <RootProvider i18n={{ locale: 'zh-CN', translations }} search={{ SearchDialog: GuideSearch }}>
          {children}
        </RootProvider>
      </body>
    </html>
  )
}
