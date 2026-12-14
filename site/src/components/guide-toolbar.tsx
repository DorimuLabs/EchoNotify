'use client'

import { useState, type ComponentProps } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSpaciousLayout } from 'fumadocs-ui/layouts/spacious'
import { FullSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger'
import { HeaderActions } from 'fumadocs-ui/layouts/spacious/slots/actions'
import { MarkdownCopyButton } from 'fumadocs-ui/layouts/spacious/page'
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover'
import { ChevronDown, ChevronsUpDown, Download, FileCode2, FileText, FlaskConical } from 'lucide-react'

export function GuideSearchTools(props: ComponentProps<typeof FullSearchTrigger>) {
  const { navItems } = useSpaciousLayout()
  const menu = navItems.find(item => item.type === 'menu')
  const links = menu?.items.filter(item => item.type !== 'custom') ?? []
  const path = usePathname().replace(/\/$/, '').replace(/\.html$/, '')
  const [open, setOpen] = useState(false)
  return (
    <>
      {menu && (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger className="api-picker" aria-label="切换 API 参考">
            <FileCode2 size={16} />
            <span>{links.find(item => item.url === path)?.text ?? menu.text}</span>
            <ChevronsUpDown size={14} className="ms-auto text-fd-muted-foreground" />
          </PopoverTrigger>
          <PopoverContent align="start" className="doc-links api-links" aria-label="API 参考">
            {links.map(item => (
              <Link key={item.url} href={item.url} aria-current={path === item.url ? 'page' : undefined}
                onClick={() => setOpen(false)}>{item.text}</Link>
            ))}
          </PopoverContent>
        </Popover>
      )}
      <FullSearchTrigger {...props} />
    </>
  )
}

export function GuideActions(props: ComponentProps<'div'>) {
  return (
    <div {...props} className={`flex shrink-0 items-center gap-2 ${props.className ?? ''}`}>
      <Link href="/guide/playground" className="quick-test">
        <FlaskConical size={16} />在线调试
      </Link>
      <HeaderActions />
    </div>
  )
}

export function ArticleActions({ path }: { path: string }) {
  return (
    <div className="article-actions">
      <MarkdownCopyButton markdownUrl={path} />
      <Popover>
        <PopoverTrigger className="open-doc">打开 <ChevronDown size={14}/></PopoverTrigger>
        <PopoverContent align="start" className="doc-links" aria-label="打开文档">
          <a target="_blank" rel="noreferrer" href={path}><FileText size={15}/>查看 Markdown</a>
          <a href={path} download><Download size={15}/>下载 Markdown</a>
        </PopoverContent>
      </Popover>
    </div>
  )
}
