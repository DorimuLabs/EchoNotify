'use client'

import { useEffect, useState } from 'react'
import {
  SearchDialog, SearchDialogClose, SearchDialogContent, SearchDialogHeader,
  SearchDialogIcon, SearchDialogInput, SearchDialogList, SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search'
import type { SharedProps } from 'fumadocs-ui/contexts/search'

type Section = { title: string; url: string; text: string }

function find(sections: Section[], query: string) {
  // 中文可以直接搜连续字词，同时保持 reply_text 之类的字段名完整。
  const terms = query.toLowerCase().trim().split(/\s+/)
  return sections.map(section => {
    const title = section.title.toLowerCase()
    const content = section.text.toLowerCase()
    const hit = terms.every(term => title.includes(term) || content.includes(term))
    if (!hit) return null
    const position = content.indexOf(terms[0])
    const start = Math.max(0, position - 16)
    const snippet = section.text.slice(start, start + 82).trim()
    return {
      type: 'page' as const, id: section.url, url: section.url,
      priority: terms.filter(term => title.includes(term)).length,
      content: <><strong>{section.title}</strong>
        {snippet && <span className="search-note">{start > 0 && '…'}{snippet}</span>}</>,
    }
  }).filter(item => item !== null).sort((a, b) => b.priority - a.priority).slice(0, 24)
}

export function GuideSearch(props: SharedProps) {
  const [query, setQuery] = useState('')
  const [sections, setSections] = useState<Section[]>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!props.open) { setQuery(''); return }
    if (sections) return
    const controller = new AbortController()
    setFailed(false)
    fetch('/search.json', { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(setSections)
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [props.open, sections])

  const results = query.trim() && sections ? find(sections, query) : null
  return (
    <SearchDialog {...props} search={query} onSearchChange={setQuery} isLoading={!sections && !failed}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput placeholder="搜索文档、接口或参数" />
          <SearchDialogClose />
        </SearchDialogHeader>
        {failed ? <p className="p-4">搜索加载失败，请关闭搜索框后重试。</p> :
          <SearchDialogList items={results} Empty={() => <p className="p-4 text-sm text-fd-muted-foreground">没有找到匹配的文档，请换个关键词。</p>} />}
      </SearchDialogContent>
    </SearchDialog>
  )
}
