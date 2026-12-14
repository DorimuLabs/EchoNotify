import { DocsLayout } from 'fumadocs-ui/layouts/spacious'
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger'
import { PanelsTopLeft } from 'lucide-react'
import { apiMenu, layoutOptions, sections, tree } from '@/lib/navigation'
import { GuideActions, GuideSearchTools } from '@/components/guide-toolbar'

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsLayout
      tree={tree}
      nav={layoutOptions.nav}
      tabs={sections}
      githubUrl="https://github.com/DorimuLabs/EchoNotify"
      links={[
        { ...apiMenu, on: 'nav' },
        {
          type: 'icon', icon: <PanelsTopLeft />, label: '网页工作台', text: '网页工作台',
          url: 'https://echo.dorimu.cn/dashboard/user/', external: true,
        },
      ]}
      themeSwitch={{ mode: 'light-dark-system' }}
      slots={{ actions: GuideActions, searchTrigger: { sm: SearchTrigger, full: GuideSearchTools } }}
    >
      {children}
    </DocsLayout>
  )
}
