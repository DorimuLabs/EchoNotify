# Webhook API

向频道绑定的设备发送消息。

服务地址为 `https://echo.dorimu.cn`。[在线调试](playground.md)

## 通用约定

### 响应格式

请求成功后，接口会返回消息 ID 和当前状态。`queued` 表示消息已进入队列。

```json
{ "code": 200, "result": { "message_id": "example-id", "status": "queued" } }
```

请求失败时，查看 HTTP 状态码和响应中的 `code`、`message`。

### 错误码

| 状态码 | 含义 |
|---|---|
| 400 | 参数有误或校验失败 |
| 401 | 未通过身份验证或令牌无效 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 409 | 资源冲突 |
| 429 | 请求过于频繁 |
| 500 | 内部错误 |

---

## 消息推送

<a name="post-push-push-id"></a>

### 发送消息

`POST /push/{push_id}`

1. 打开[网页工作台](https://echo.dorimu.cn/dashboard/user/)，选择「频道管理」。找到目标频道，复制推送 ID（`push_id`）。
2. 将请求地址中的 `{push_id}` 替换为刚复制的推送 ID。
3. 根据消息格式填写请求体，按频道的签名要求发送 POST 请求。

<sub>* 如果频道要求签名（`require_signature = true`），请按[签名规则](#签名计算规则)设置请求头。`require_signature = false` 时可直接发送。</sub>

**请求体**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `format` | `string` | 否 | 消息格式。`normal` 为文本（默认），`image` 为图片，`button` 为按钮 |
| `title` | `string` | 是 | 消息标题，最多 120 个字符 |
| `description` | `string` | 否 | 消息摘要，最多保留 256 个字符 |
| `content` | `string` | `normal` 时必填 | 消息正文，最多保留 4000 个字符 |
| `image_url` | `string` | `image` 时必填 | 图片地址，必须使用 `https` |
| `buttons` | `array` | `button` 时必填 | 1 至 5 个按钮，每个按钮包含 `text` 和 `url`。[设置跳转地址](deep-links.md) |
| `message_type` | `string` | 否 | 消息类型。`normal` 为普通消息（默认），`system` 为系统消息 |
| `notification_profile` | `string` | 否 | 提醒方式。普通消息默认用 `general`，系统消息默认用 `system_alert` |
| `topic` | `string` | 否 | 消息主题，最多 120 个字符 |
| `privacy` | `object` | 否 | [隐私推送设置](#topic-and-privacy) |

**普通文本消息**

<sub>* 下面的命令适用于未开启签名校验的普通频道。[查看签名示例](signing.md#签名示例)</sub>

[查看 Bash、PowerShell 和 CMD 发送示例](../guide/getting-started.md#推送消息)

**图片消息**

```json
{
  "format": "image",
  "title": "监控截图",
  "image_url": "https://example.com/screenshot.png"
}
```

**按钮消息**

```json
{
  "format": "button",
  "title": "构建完成",
  "description": "main 分支构建 #128 成功",
  "buttons": [
    { "text": "查看详情", "url": "https://ci.example.com/builds/128" },
    { "text": "查看日志", "url": "https://ci.example.com/builds/128/logs" }
  ]
}
```

**响应示例**

```json
{
  "code": 200,
  "result": {
    "message_id": "uuid",
    "status": "queued"
  }
}
```

<a name="topic-and-privacy"></a>

### 消息主题与隐私推送

给多条消息设置相同的 `topic`，消息中心会将它们折叠成一组。

要隐藏通知正文，请设置 `privacy`。通知栏和「稍后处理」提醒会显示替代文案。打开消息详情，仍能查看 `title` 和 `content` 中的原文。

| `privacy` 内的字段 | 类型 | 说明 |
|---|---|---|
| `enable` | `bool` | 设为 `true` 开启隐私推送。设为 `false` 或省略 `privacy` 时使用原文 |
| `title` | `string` | 通知标题，最多 120 个字符，默认显示「PushFlow」 |
| `content` | `string` | 通知正文，最多 256 个字符，默认显示「你收到一条新消息」 |

<sub>* 开启隐私推送后，图片和按钮仅在 App 内显示。</sub>

**工单通知示例**

```json
{
  "title": "工单 #123 已分配",
  "content": "请在今天下班前处理工单 #123。",
  "topic": "工单",
  "privacy": {
    "enable": true,
    "title": "工作通知",
    "content": "你有一条新通知，请打开应用查看。"
  }
}
```

用户在通知栏看到「工作通知」，打开消息详情后可以查看工单原文和主题。

### 签名计算规则

为请求添加以下两个请求头。

| 请求头 | 填写内容 |
|---|---|
| `X-Timestamp` | 当前 Unix 时间戳，单位为秒 |
| `X-Signature-256` | `sha256=<hex>` |

1. 用英文句点连接时间戳和原始请求体，得到签名原文 `<timestamp>.<raw_body>`。
2. 把十六进制密钥解码为 32 字节，再计算 `HMAC-SHA256(密钥字节, 原文)`。
3. 把签名转换为小写十六进制字符串，按 `sha256=<hex结果>` 的格式填写签名请求头。

<sub>* 时间戳与服务器时间相差不能超过 5 分钟。[查看各语言的签名示例](signing.md#签名示例)</sub>

---

## 签名凭证管理

只有频道所有者才能管理签名凭证。请在请求头中添加 `Authorization: Bearer <token>`。

将 `<token>` 替换为登录后的会话令牌或个人访问令牌（PAT）。PAT 以 `pf_` 开头，需要 `channel.write` 权限。

<a name="post-push-push-id-credentials"></a>

### 创建或轮换凭证

`POST /push/{push_id}/credentials`

> [!WARNING]
> **密钥只显示一次**
>
> 请立即保存返回的 `secret`。如果丢失密钥，请轮换凭证并更新发送程序的配置。

```json
{
  "code": 200,
  "result": {
    "secret": "hex-encoded-secret"
  }
}
```

<a name="delete-push-push-id-credentials"></a>

### 撤销凭证

`DELETE /push/{push_id}/credentials`

撤销凭证后，如果频道仍要求签名（`require_signature = true`），推送请求会返回 `401`。

```json
{
  "code": 200,
  "message": "credential revoked"
}
```

<a name="决策任务"></a>

<a name="robot-接入"></a>

[决策 API](decision-api.md) · [Robot API](robot-api.md) · [电话通知](../guide/calls.md)

---

[返回文档目录](../README.md)
