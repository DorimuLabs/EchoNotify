type PushRequest = { pushId: string; secret: string; body: string; signal: AbortSignal }

export async function sendWebhook({ pushId, secret, body, signal }: PushRequest) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (secret) {
    const timestamp = String(Math.floor(Date.now() / 1000))
    const bytes = Uint8Array.from(secret.match(/../g)!, pair => Number.parseInt(pair, 16))
    const key = await crypto.subtle.importKey('raw', bytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const data = new TextEncoder().encode(timestamp + '.' + body)
    const mac = await crypto.subtle.sign('HMAC', key, data)
    const hex = Array.from(new Uint8Array(mac), b => b.toString(16).padStart(2, '0')).join('')
    headers['X-Timestamp'] = timestamp
    headers['X-Signature-256'] = 'sha256=' + hex
  }
  return fetch('https://echo.dorimu.cn/push/' + pushId, {
    method: 'POST', headers, body, signal,
    redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
  })
}
