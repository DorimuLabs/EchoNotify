import type { MDXComponents } from 'mdx/types'
import defaults from 'fumadocs-ui/mdx'
import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import { Endpoint } from '@/components/endpoint'

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return { ...defaults, Endpoint, Tab, Tabs, ...components }
}
