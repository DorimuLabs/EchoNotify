import Link from 'next/link'

export default function NotFound() {
  return <main className="m-auto p-10 text-center">
    <h1 className="mb-4 text-2xl font-bold">没有找到这篇文档</h1>
    <Link href="/guide/getting-started" className="text-fd-primary">返回使用指南 →</Link>
  </main>
}
