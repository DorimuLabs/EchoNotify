import type { MDXComponents } from 'mdx/types'
import defaults from 'fumadocs-ui/mdx'
import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import { Endpoint } from '@/components/endpoint'

// 用当前标签页唤起手机商店，避免浏览器留下空白页。
const GuideLink: typeof defaults.a = ({ href, ...props }) =>
  href && /^(?:vivo|honor)?market:\/\//.test(href)
    ? <a {...props} href={href} target="_self" />
    : <defaults.a {...props} href={href} />

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return { ...defaults, a: GuideLink, Endpoint, Tab, Tabs, ...components }
}
