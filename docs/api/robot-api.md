# Robot API

1. 打开 [App](../guide/robot-chat.md#创建-robot) 或[网页工作台](https://echo.dorimu.cn/dashboard/user/)，创建 Robot，保存 `robot_id` 和 `endpoint_secret`。

2. 选择一种方式[接收任务](#接收任务)，使用 `job_id` [回复任务](#回复任务)。
3. 如需主动发送消息，先[查询会话](#查询会话)，获取 `session_id`。

| 连接方式 | 地址 |
| --- | --- |
| HTTP | `https://echo.dorimu.cn` |
| WebSocket | `wss://echo.dorimu.cn/robot/ws` |

## 鉴权方式

每次发送 HTTP 请求或建立 WebSocket 连接时，都需要提供以下请求头。

| 请求头 | 填写内容 |
| --- | --- |
| `X-Robot-ID` | 创建 Robot 时取得的 `robot_id` |
| `X-Timestamp` | 当前 Unix 秒级时间戳，与服务端时间相差不能超过 60 秒 |
| `X-Nonce` | 每次请求生成新的随机字符串，10 分钟内不可重复 |
| `X-Signature-256` | `sha256=` 加小写十六进制签名 |

用英文句点依次连接以下五项，得到签名原文。

```text
<timestamp>.<nonce>.<METHOD>.<path>.<sha256(raw_body)>
```

- `METHOD` 使用大写的 `GET` 或 `POST`。`path` 只取请求路径，省略查询参数。
- `sha256(raw_body)` 是原始请求体的 SHA-256 小写十六进制摘要。GET 请求使用空字节串的摘要 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`。
- 将 `endpoint_secret` 编码为 UTF-8，用得到的字节序列作为密钥，对签名原文计算 HMAC-SHA256。

## 接收任务

选择 WebSocket、SSE 或长轮询中的一种即可。

| 方式 | 接口 | 如何读取任务 |
| --- | --- | --- |
| WebSocket | `GET /robot/ws` | 收到 `type` 为 `task` 的帧后，读取 `task` 字段 |
| SSE | `GET /robot/events` | 监听 `task` 事件，将 `data` 解析为 JSON |
| 长轮询 | `GET /robot/poll` | 读取 `result.task`，为 `null` 时可发起下一次请求 |

<sub>* 长轮询的 `timeout` 默认为 20 秒，最长 30 秒。</sub>

### 任务字段

用户发送消息或点击卡片按钮后，Robot 会收到相应的任务。

| 字段 | 类型 | 说明 |
|---|---|---|
| `job_id` | `string` | 任务 ID，回复时需原样传回 |
| `session_id` | `string` | 会话 ID |
| `message_id` | `string` | 触发消息 ID |
| `robot_id` | `string` | Robot ID |
| `user_id` | `string` | 用户 ID |
| `content` | `string` | 消息内容 |
| `type` | `string` | `chat.message` 表示用户消息，`action_clicked` 表示按钮点击 |
| `action_id` | `string` | 按钮 ID（仅 `action_clicked`） |
| `action_value` | `string` | 按钮附加数据（仅 `action_clicked`） |
| `target_message_id` | `string` | 被点击的卡片消息 ID（仅 `action_clicked`） |
| `clicked_user_id` | `string` | 点击按钮的用户 ID（仅 `action_clicked`，可选） |
| `created_at` | `string` | 创建时间（RFC3339） |
| `expires_at` | `string` | 任务过期时间（RFC3339，可选） |

## 回复任务

`POST /robot/reply`

使用 SSE 或长轮询时，调用此接口回复任务。

<sub>* 使用 WebSocket 时，请在原连接上发送 JSON 帧，除下表字段外还需添加 `"type": "reply"`。</sub>

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `job_id` | `string` | 是 | 对应任务的 `job_id` |
| `content` | `string` | `content_type` 非 `pass` 时必填 | 回复内容，`content_type=pass` 时可为空 |
| `is_complete` | `bool` | 是 | 回复完整时填 `true` |
| `content_type` | `string` | 否 | 默认 `text`，支持的格式见[内容类型](#内容类型) |
| `action` | `string` | 否 | 默认 `append`，编辑已有消息时填 `edit` |
| `target_message_id` | `string` | `edit` 时必填 | 要编辑的目标消息 ID |

## 主动发送消息

`POST /robot/messages`

先[查询会话](#查询会话)，获取活跃会话的 `session_id`。再用 `action` 指定发送、编辑或撤回操作。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `session_id` | `string` | 是 | 会话 ID |
| `action` | `string` | 否 | `append` 追加消息（默认），`edit` 编辑消息，`recall` 撤回消息 |
| `target_message_id` | `string` | `edit` / `recall` 时必填 | 目标消息 ID |
| `content` | `string` | `append` / `edit` 时必填 | 消息内容 |
| `content_type` | `string` | 否 | 消息格式，支持 `text`（默认）、`markdown`、`card` 和 `ocard` |
| `is_complete` | `bool` | 否 | 默认 `true` |
| `idempotency_key` | `string` | 否 | 幂等键，最长 128 字节，也可通过 `Idempotency-Key` 请求头传入 |

### 重试与幂等

重试时保留原来的幂等键和请求内容，重新生成 `X-Nonce` 并计算签名。服务端至少保留 24 小时的幂等记录。

| 情况 | 结果 |
| --- | --- |
| 同一 Robot 使用相同的幂等键和请求内容重试 | 返回原来的 `message_id`，不会重复创建消息 |
| 请求体中的 `idempotency_key` 与请求头中的 `Idempotency-Key` 同时存在且值不同 | 返回 `400` |
| 使用同一个幂等键提交不同的请求内容 | 返回 `409` |

**发送成功后的响应示例**

```json
{
  "code": 200,
  "result": {
    "message_id": "uuid",
    "status": "queued"
  }
}
```

## 查询会话

`GET /robot/sessions`

默认查询活跃会话。要查看归档会话，请将 `state` 设为 `archived`。

**查询参数**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `state` | `string` | 否 | 会话状态，默认 `active` |
| `page` | `int` | 否 | 页码，默认 1 |
| `limit` | `int` | 否 | 每页数量，默认 20，最大 100 |

**返回字段**

| 字段 | 类型 | 说明 |
|---|---|---|
| `sessions[].session_id` | `string` | 会话 ID |
| `sessions[].user_id` | `string` | 用户 ID |
| `sessions[].title` | `string` | 会话标题 |
| `sessions[].state` | `string` | 会话状态 |
| `sessions[].last_active_at` | `string` | 最后活跃时间 |
| `sessions[].created_at` | `string` | 创建时间 |
| `sessions[].updated_at` | `string` | 最后更新时间 |
| `total` | `int` | 会话总数 |
| `page` | `int` | 当前页码 |
| `limit` | `int` | 每页的会话数量 |

## 查询历史消息

`GET /robot/history`

传入 `session_id` 获取该会话最近的消息。结果按消息序号从大到小排列。

**查询参数**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `session_id` | `string` | 是 | 会话 ID |
| `limit` | `int` | 否 | 默认返回 30 条，最多 30 条 |

**返回字段**

| 字段 | 类型 | 说明 |
|---|---|---|
| `messages[].message_id` | `string` | 消息 ID |
| `messages[].sender_type` | `string` | 发送者类型：`user` / `robot` |
| `messages[].sender_id` | `string` | 发送者 ID |
| `messages[].content_type` | `string` | 内容类型：`text` / `markdown` / `card` / `ocard` |
| `messages[].content` | `string` | 消息内容 |
| `messages[].sequence_num` | `int64` | 消息序号 |
| `messages[].is_complete` | `bool` | 是否完整消息 |
| `messages[].recalled` | `bool` | 是否已撤回 |
| `messages[].parent_id` | `string` | 父消息 ID（Robot 回复时指向用户原始消息） |
| `messages[].created_at` | `string` | 创建时间（RFC3339） |
| `total` | `int` | 当前会话的消息总数 |

## 内容类型

设置 `content_type` 时，请根据发送方选择消息格式。

| 值 | 说明 | 使用方 |
|---|---|---|
| `text` | 纯文本（默认） | 用户、Robot |
| `markdown` | Markdown 格式文本，客户端负责渲染 | 用户、Robot |
| `card` | 卡片 JSON，支持结构化内容和交互按钮 | 仅 Robot |
| `ocard` | 一次性卡片，用户点击按钮后自动撤回该消息 | 仅 Robot |
| `pass` | 只确认收到任务，不创建消息、不推送通知 | 仅 Robot（回执） |

### 卡片格式

发送 `card` 或 `ocard` 时，先将卡片对象序列化为 JSON 字符串，再填入 `content`。

```json
{
  "title": "审批单",
  "body": "请审批发布 #1024（支持 Markdown）",
  "actions": [
    { "id": "approve", "label": "通过", "style": "primary", "value": "1024" },
    { "id": "reject", "label": "驳回", "style": "danger", "value": "1024" }
  ]
}
```

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | `string` | 是 | 卡片标题 |
| `body` | `string` | 是 | 卡片正文，支持 Markdown |
| `actions` | `array` | 否 | 交互按钮列表 |
| `actions[].id` | `string` | 是 | 按钮唯一标识，对应 `action_clicked` 任务中的 `action_id` |
| `actions[].label` | `string` | 是 | 按钮显示文本 |
| `actions[].style` | `string` | 否 | 按钮样式可选 `primary` / `danger` / `default` |
| `actions[].value` | `string` | 否 | 按钮携带的附加数据，对应 `action_value` |

用户点击按钮后，Robot 会收到 `type=action_clicked` 的任务。读取 `action_id` 和 `action_value` 即可获取按钮标识和附加数据。

<sub>* 用户点击一次性卡片（`ocard`）的按钮后，Echo酱 会自动撤回该卡片。</sub>

---

[返回文档目录](../README.md)
