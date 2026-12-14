'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, ArrowUpRight, BellRing, Check, Globe, MessageSquareReply, PhoneCall, Send, X } from 'lucide-react'

const examples = [
  { name: '普通通知', title: '网站已恢复', body: '首页响应时间已降至 186 ms。', href: '/guide/getting-started' },
  { name: '隐私推送', title: '你有一条新消息', body: '打开 Echo酱 查看详情。', href: '/guide/api#topic-and-privacy' },
  { name: '决策消息', title: '现在发布新版本吗？', body: '所有测试均已通过。', href: '/guide/decisions', choices: ['立即发布', '暂不发布'] },
]

const platforms = [
  { name: 'Android', icon: 'android', href: '/guide/platforms#android' },
  { name: 'HarmonyOS', icon: 'harmonyos', href: '/guide/platforms#harmonyos' },
  { name: 'iOS', icon: 'apple', href: '/guide/platforms#ios' },
  { name: '网页端', icon: 'web', href: '/guide/web-console' },
]

const features = [
  { name: '系统级推送', icon: BellRing, href: '/guide/platforms', tone: 'sky' },
  { name: '电话通知', icon: PhoneCall, href: '/guide/calls', tone: 'green' },
  { name: '决策消息', icon: MessageSquareReply, href: '/guide/decisions', tone: 'purple' },
  { name: '第三方推送', icon: Send, href: '/guide/destinations', tone: 'amber' },
]

function DecisionDemo({ choices }: { choices: string[] }) {
  const [answer, setAnswer] = useState('')
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)

  function reset() {
    setDraft('')
    setAnswer('')
    setEditing(false)
  }

  return (
    <div className="demo-options" role="group" aria-label="决策演示">
      {answer ? <>
        <span role="status"><Check size={16}/><span>{answer}</span></span>
        <button onClick={reset}>再试一次</button>
      </> : editing ? (
        <form onSubmit={e => {
          e.preventDefault()
          if (draft.trim()) setAnswer('已回复「' + draft.trim() + '」')
        }}>
          <input autoFocus value={draft} placeholder="输入回复内容" aria-label="输入回复内容" maxLength={500}
            onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') reset() }} />
          <button className="primary" disabled={!draft.trim()}>回复</button>
          <button type="button" aria-label="取消回复" onClick={reset}><X size={16}/></button>
        </form>
      ) : <>
        {choices.map((option, i) => (
          <button key={option} className={i === 0 ? 'primary' : undefined}
            onClick={() => setAnswer('已选择「' + option + '」')}>{option}</button>
        ))}
        <button onClick={() => setEditing(true)}><MessageSquareReply size={15}/>回复</button>
      </>}
    </div>
  )
}

function NotificationPreview() {
  const [index, setIndex] = useState(0)
  const sample = examples[index]
  return (
    <section className="preview" aria-label="通知样式示例">
      <div className="waves" aria-hidden="true" />
      <div className="notification">
        <Link aria-live="polite" className="notice" href={sample.href}>
          <img src="/favicon.png" alt="" width="46" height="46"/>
          <div><strong>{sample.title}</strong><p>{sample.body}</p></div>
          <span>现在</span>
        </Link>
        {sample.choices && <DecisionDemo choices={sample.choices} />}
      </div>
      <div className="modes" role="group" aria-label="切换通知示例">
        {examples.map(({name}, i) =>
          <button key={name} aria-pressed={i === index} onClick={() => setIndex(i)}>{name}</button>)}
      </div>
    </section>
  )
}

export function GuideHome() {
  return (
    <main className="echo-home">
      <div className="hero">
        <section className="hero-copy">
          <h1>Echo<span>酱</span></h1>
          <p>简单、高效的消息推送服务</p>
          <div className="home-actions">
            <Link href="/guide/getting-started">快速开始<ArrowRight size={16}/></Link>
            <Link href="/guide/playground">在线调试</Link>
          </div>
          <nav aria-label="支持的平台" className="platforms">
            {platforms.map(p => (
              <Link key={p.icon} href={p.href}>
                {p.icon === 'web' ? <Globe size={17}/> : <i className={p.icon} aria-hidden="true"/>}
                {p.name}
              </Link>
            ))}
          </nav>
        </section>
        <NotificationPreview />
      </div>
      <nav aria-label="功能指南" className="features">
        {features.map(({name, icon: Icon, href, tone}) =>
          <Link href={href} key={href}>
            <span className={tone}><Icon size={22} strokeWidth={1.85}/></span>
            {name}<ArrowUpRight size={17} className="feature-arrow"/>
          </Link>)}
      </nav>
      <footer>
        <Link href="/guide/updates">近期更新</Link>
        <Link href="/guide/account">账号与隐私</Link>
        <Link href="/guide/troubleshooting">通知问题排查</Link>
        <Link href="/guide/faq">常见问题</Link>
        <Link href="/guide/faq#feedback">提交反馈</Link>
        <a href="mailto:echo@dorimu.cn">联系支持</a>
        <a href="https://github.com/DorimuLabs/EchoNotify">GitHub <ArrowUpRight size={13}/></a>
      </footer>
    </main>
  )
}
