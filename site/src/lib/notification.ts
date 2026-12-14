export const formats = { normal: '文本', image: '图片', button: '自定义按钮' } as const
export const modes = { plain: '普通通知', signed: '签名通知', call: '电话通知' } as const
export type Mode = keyof typeof modes
export type Draft = {
  format: keyof typeof formats
  title: string
  content: string
  topic: string
  description: string
  imageUrl: string
  buttons: {text: string; url: string}[]
  privacy: boolean
  privateTitle: string
  privateContent: string
  messageType: 'normal' | 'system'
  profile: '' | 'general' | 'system_alert'
}

export const initialDraft: Draft = {
  format: 'normal', title: '备份完成', content: '今天的文件已归档。',
  description: '', topic: '', imageUrl: '', buttons: [{ text: '查看详情', url: '' }],
  privacy: false, privateTitle: '', privateContent: '', messageType: 'normal', profile: '',
}

// 预览、复制、签名与实际发送共用同一份 JSON，切换模式不会带上隐藏字段。
export function buildPayload(draft: Draft, mode: Mode) {
  const title = draft.title.trim()
  const content = draft.content.trim()
  if (mode === 'call') return { title, content }
  return {
    format: draft.format,
    title,
    description: draft.description.trim() || undefined,
    content: content || undefined,
    topic: draft.topic.trim() || undefined,
    image_url: draft.format === 'image' ? draft.imageUrl.trim() : undefined,
    buttons: draft.format === 'button' ? draft.buttons.map(({ text, url }) => ({
      text: text.trim(), url: url.trim(),
    })) : undefined,
    privacy: draft.privacy ? {
      enable: true,
      title: draft.privateTitle.trim() || undefined,
      content: draft.privateContent.trim() || undefined,
    } : undefined,
    message_type: draft.messageType === 'system' ? 'system' : undefined,
    notification_profile: draft.profile || undefined,
  }
}

function validUrl(value: string, image = false) {
  try {
    const url = new URL(value)
    if (image) return /^https:\/\//i.test(value) && Boolean(url.hostname)
    if (url.protocol === 'matrix:') return Boolean(url.pathname)
    return /^(https?|element|echoopen):\/\//i.test(value) && Boolean(url.hostname)
  } catch {
    return false
  }
}

export function validatePayload(draft: Draft, mode: Mode) {
  if (!draft.title.trim()) return '请填写消息标题。'
  if (Array.from(draft.title.trim()).length > 120) return '标题最多 120 个字符。'
  if ((mode === 'call' || draft.format === 'normal') && !draft.content.trim()) return '请填写消息正文。'
  if (Array.from(draft.content.trim()).length > 4000) return '正文最多 4000 个字符。'
  if (mode === 'call') return
  if (Array.from(draft.description.trim()).length > 256) return '描述最多 256 个字符。'
  if (Array.from(draft.topic.trim()).length > 120) return '主题最多 120 个字符。'
  if (draft.privacy && (Array.from(draft.privateTitle.trim()).length > 120 ||
    Array.from(draft.privateContent.trim()).length > 256)) return '隐私标题最多 120 个字符，隐私正文最多 256 个字符。'
  if (draft.format === 'image' && !validUrl(draft.imageUrl.trim(), true)) return '请填写完整的 HTTPS 图片地址。'
  if (draft.format === 'button') {
    if (draft.buttons.length < 1 || draft.buttons.length > 5) return '请设置 1 至 5 个按钮。'
    for (const [i, button] of draft.buttons.entries()) {
      if (!button.text.trim()) return `请填写第 ${i + 1} 个按钮的文字。`
      if (!validUrl(button.url.trim())) return `请检查第 ${i + 1} 个按钮的跳转地址。`
    }
  }
}
