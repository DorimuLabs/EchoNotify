'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Check, ChevronDown, Copy, EyeOff, Plus, Send, Trash2 } from 'lucide-react'
import { sendWebhook } from '@/lib/webhook'
import { Endpoint } from './endpoint'
import { NotificationSelect } from './notification-select'
import { buildPayload, formats, initialDraft, modes, validatePayload, type Draft, type Mode } from '@/lib/notification'

export default function WebhookPlayground() {
  const [mode, setMode] = useState<Mode>('plain')
  const [pushId, setPushId] = useState('')
  const [secret, setSecret] = useState('')
  const [draft, setDraft] = useState(initialDraft)
  const { title, content, buttons } = draft
  const call = mode === 'call'
  const privatePreview = !call && draft.privacy
  const [notice, setNotice] = useState('')
  const [response, setResponse] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const request = useRef<AbortController | null>(null)
  const signed = mode !== 'plain'
  const body = JSON.stringify(buildPayload(draft, mode), null, 2)

  useEffect(() => () => request.current?.abort(), [])

  function resetResult() {
    setNotice('')
    setCopied(false)
    setResponse('')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(body)
      setCopied(true)
    } catch {
      setNotice('无法使用剪贴板，请手动复制请求体。')
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    resetResult()
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(pushId.trim())) return setNotice('请粘贴推送 ID，去掉网址和路径。')
    const message = validatePayload(draft, mode)
    if (message) return setNotice(message)
    if (signed && !/^[\da-f]{64}$/i.test(secret.trim())) return setNotice('签名密钥应为 64 个十六进制字符。')
    if (signed && !window.crypto?.subtle) return setNotice('当前浏览器无法计算签名，请使用 HTTPS 或 localhost。')
    const warning = mode === 'call'
      ? '手机可能会响铃，接听后会播报这条消息。'
      : '这条测试消息会发到所选频道。选择电话通知频道可能会触发来电。'
    if (!window.confirm(warning + '\n确认发送「' + title.trim() + '」吗？')) return

    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    const timer = window.setTimeout(() => controller.abort(), 15000)
    try {
      const start = performance.now()
      const result = await sendWebhook({
        pushId: pushId.trim(), secret: signed ? secret.trim() : '', body, signal: controller.signal,
      })
      const text = await result.text()
      const elapsed = Math.round(performance.now() - start)
      let formatted: string
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2)
      } catch {
        formatted = text.slice(0, 2000)
      }
      setResponse('HTTP ' + result.status + ' · ' + elapsed + ' ms\n' + formatted)
    } catch {
      setNotice('未收到响应。请先查看投递记录，确认未发送后再重试。')
    } finally {
      window.clearTimeout(timer)
      request.current = null
      setBusy(false)
    }
  }

  function edit(values: Partial<Draft>) {
    setDraft(prev => ({ ...prev, ...values }))
    resetResult()
  }

  function editButton(index: number, values: Partial<Draft['buttons'][number]>) {
    edit({ buttons: buttons.map((button, i) => i === index ? { ...button, ...values } : button) })
  }

  return (
    <form className="tester not-prose" autoComplete="off" onSubmit={send} onChange={resetResult}>
      <Endpoint method="POST" path="/push/{push_id}" />
      <div className="workbench">
        <fieldset disabled={busy}>
          <legend className="sr-only">通知参数</legend>
          <div className="modes" role="radiogroup" aria-label="发送方式">
            {Object.entries(modes).map(([id, name]) => (
              <label key={id}><input type="radio" name="type" value={id} checked={mode === id}
                onChange={() => { setMode(id as Mode); setSecret('') }} />{name}</label>
            ))}
          </div>
          {call && <p className="hint">电话通知需要签名，只发送标题和正文。</p>}
          <label>推送 ID<input type="password" value={pushId} onChange={e => setPushId(e.target.value)}
            placeholder="打开频道详情，复制推送 ID" autoComplete="off" required /></label>
          {signed && <>
            <label>签名密钥<input type="password" value={secret} onChange={e => setSecret(e.target.value)}
              placeholder="64 个十六进制字符" autoComplete="new-password" required /></label>
            <p className="hint">浏览器在本地计算签名，不会发送密钥。</p>
          </>}
          {!call && <div className="format-row">
            <span>消息格式</span>
            <div className="modes" role="radiogroup" aria-label="消息格式">
              {Object.entries(formats).map(([id, name]) => (
                <label key={id}><input type="radio" name="format" value={id} checked={draft.format === id}
                  onChange={() => edit({ format: id as Draft['format'] })}/>{name}</label>
              ))}
            </div>
          </div>}
          <label>标题<input required value={title} onChange={e => edit({ title: e.target.value })} /></label>
          {!call && <>
            <label>描述 <small>description</small>
              <input placeholder="选填，最多 256 个字符" value={draft.description} onChange={e => edit({description:e.target.value})}/>
            </label>
            <label>主题 <small>topic</small>
              <input placeholder="选填，用相同的主题合并显示多条消息" value={draft.topic} onChange={e => edit({topic:e.target.value})}/>
            </label>
          </>}
          <label>正文<textarea required={call || draft.format === 'normal'} rows={3} value={content}
            placeholder={call || draft.format === 'normal' ? '请输入正文' : '选填'} onChange={e => edit({content:e.target.value})} /></label>
          {!call && draft.format === 'image' && (
            <label>图片地址 <small>image_url</small>
              <input type="url" value={draft.imageUrl} required placeholder="https://…" onChange={e => edit({imageUrl:e.target.value})}/>
            </label>
          )}
          {!call && draft.format === 'button' && <div className="button-editor">
            <div><strong>自定义按钮 {buttons.length}/5</strong><Link href="/guide/deep-links">如何设置跳转链接 ↗</Link></div>
            {buttons.map((button, i) => <div key={i} className="button-line">
              <input value={button.text} aria-label={`按钮 ${i+1} 文字`} placeholder="按钮文字" required
                onChange={e => editButton(i,{text:e.target.value})} />
              <input value={button.url} aria-label={`按钮 ${i+1} 跳转地址`} placeholder="https:// 或 echoopen://" required
                onChange={e => editButton(i,{url:e.target.value})} />
              <button type="button" disabled={buttons.length === 1} aria-label={`删除按钮 ${i+1}`}
                onClick={() => edit({buttons: buttons.filter((_, j) => i !== j)})}><Trash2 size={16}/></button>
            </div>)}
            <button type="button" disabled={buttons.length >= 5} onClick={() => edit({buttons:[...buttons,{text:'',url:''}]})}>
              <Plus size={15}/> 添加按钮
            </button>
          </div>}
          {!call && <>
            <div className="privacy-setting">
              <label><EyeOff size={16}/>隐私推送
                <input type="checkbox" role="switch" checked={draft.privacy}
                  onChange={e => edit({ privacy:e.target.checked })} />
              </label>
              {privatePreview && <>
                <p className="hint">通知栏显示下方的标题和正文，消息中心保留原文。</p>
                <label>隐私标题<input placeholder="默认显示 PushFlow" value={draft.privateTitle}
                  onChange={e => edit({privateTitle:e.target.value})}/></label>
                <label>隐私正文<textarea placeholder="默认显示「你收到一条新消息」" value={draft.privateContent}
                  rows={2} onChange={e => edit({privateContent:e.target.value})}/></label>
              </>}
            </div>
            <details>
              <summary>消息分类与提醒方式 <ChevronDown size={16}/></summary>
              <p className="hint">消息中心按类型筛选。提醒方式默认跟随所选类型。</p>
              <NotificationSelect<Draft['messageType']> label="消息类型" field="message_type"
                value={draft.messageType} disabled={busy} onChange={messageType => edit({ messageType })}
                options={[
                  { value: 'normal', label: '普通消息' },
                  { value: 'system', label: '系统消息' },
                ]} />
              <NotificationSelect<Draft['profile']> label="提醒方式" field="notification_profile"
                value={draft.profile} disabled={busy} onChange={profile => edit({ profile })}
                options={[
                  { value: '', label: draft.messageType === 'system' ? '跟随消息类型（系统告警）' : '跟随消息类型（通用通知）' },
                  { value: 'general', label: '通用通知' },
                  { value: 'system_alert', label: '系统告警' },
                ]} />
            </details>
          </>}
        </fieldset>
        <aside className="test-preview">
          {privatePreview && <div className="private-preview">
            <div><EyeOff size={15}/>系统通知预览</div>
            <strong>{draft.privateTitle.trim() || 'PushFlow'}</strong>
            <p>{draft.privateContent.trim() || '你收到一条新消息'}</p>
          </div>}
          <div className="payload">
            <div><span>请求体</span><button type="button" onClick={copy}>
              {copied ? <Check size={14}/> : <Copy size={14}/>}{copied ? '已复制' : '复制请求体'}
            </button></div>
            <pre>{body}</pre>
          </div>
          <div className="send-row">
            <button type="submit" disabled={busy}><Send size={16}/>{busy ? '正在发送…' : '发送测试通知'}</button>
            <button type="button" disabled={busy} onClick={() => {setPushId(''); setSecret(''); resetResult()}}>清除凭据</button>
          </div>
          <div aria-live="polite">
            {notice && <p className="feedback">{notice}</p>}
            {response && <pre className="payload">{response}</pre>}
          </div>
        </aside>
      </div>
    </form>
  )
}
