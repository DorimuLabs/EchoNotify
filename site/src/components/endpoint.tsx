'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

export function Endpoint({ method, path }: { method: string; path: string }) {
  const [feedback, setFeedback] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(path)
      setFeedback('已复制')
    } catch {
      setFeedback('请手动复制')
    }
    window.setTimeout(() => setFeedback(''), 2000)
  }
  return (
    <div className="endpoint not-prose">
      <span data-method={method}>{method}</span>
      <code>{path}</code>
      <button type="button" onClick={copy} aria-label="复制接口路径" title="复制接口路径">
        {feedback === '已复制' ? <Check size={16}/> : <Copy size={16}/>}
        <span role="status">{feedback}</span>
      </button>
    </div>
  )
}
