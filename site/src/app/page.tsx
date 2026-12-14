import { HomeLayout } from 'fumadocs-ui/layouts/home'
import { layoutOptions } from '@/lib/navigation'
import { GuideHome } from '@/components/guide-home'

export default function Home() {
  return <HomeLayout {...layoutOptions}><GuideHome /></HomeLayout>
}
