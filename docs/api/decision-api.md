# 决策 API

向频道所有者发送[决策消息](../guide/decisions.md)，等待对方答复。

接口地址为 `https://echo.dorimu.cn`。

<sub>* 频道开启签名校验后，创建、查询、长轮询和 WebSocket 握手都需要[计算签名](api.md#签名计算规则)。GET 请求按空请求体计算。</sub>

## 创建决策

`POST /push/{push_id}/decision`

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | `string` | 是 | 任务标题，1 至 255 个字符 |
| `description` | `string` | 否 | 任务描述，最多 4000 个字符 |
| `options` | `array` | 是 | 选项列表，2 至 10 项 |
| `options[].key` | `string` | 是 | 选项标识，1 至 50 个字符，同一任务中不可重复 |
| `options[].label` | `string` | 是 | 选项显示文本，1 至 100 个字符 |
| `options[].description` | `string` | 否 | 选项描述，最多 500 个字符 |
| `default_policy` | `string` | 否 | [超时策略](#超时策略)，默认 `auto_reject` |
| `expires_in_seconds` | `int64` | 是 | 答复期限，60 至 600 秒 |
| `idempotency_key` | `string` | 否 | 每个任务使用一个唯一编号，最长 64 字符。重试时保持编号和请求内容不变 |

打开「频道管理」，选择频道，复制推送 ID。用它替换示例中的 `YOUR_PUSH_ID`，再运行命令。用户有 5 分钟的时间确认是否执行备份。

<details open>
<summary>Bash</summary>

```bash
body='{"title":"今晚执行备份吗？","options":[{"key":"approve","label":"立即备份"},{"key":"reject","label":"取消"}],"default_policy":"auto_reject","expires_in_seconds":300}'
printf '%s' "$body" | curl 'https://echo.dorimu.cn/push/YOUR_PUSH_ID/decision' \
  -H 'Content-Type: application/json' \
  --data-binary @-
```

</details>

<details>
<summary>PowerShell</summary>

```powershell
$body = @{
    title = '今晚执行备份吗？'
    options = @(
        @{ key = 'approve'; label = '立即备份' }
        @{ key = 'reject'; label = '取消' }
    )
    default_policy = 'auto_reject'
    expires_in_seconds = 300
} | ConvertTo-Json -Depth 4
Invoke-RestMethod -Method Post `
  -Uri 'https://echo.dorimu.cn/push/YOUR_PUSH_ID/decision' `
  -ContentType 'application/json; charset=utf-8' `
  -Body ([Text.Encoding]::UTF8.GetBytes($body))
```

</details>

<details>
<summary>CMD</summary>

```bat
chcp 65001 >nul
curl.exe "https://echo.dorimu.cn/push/YOUR_PUSH_ID/decision" ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"今晚执行备份吗？\",\"options\":[{\"key\":\"approve\",\"label\":\"立即备份\"},{\"key\":\"reject\",\"label\":\"取消\"}],\"default_policy\":\"auto_reject\",\"expires_in_seconds\":300}"
```

</details>

保存返回的任务 ID（`result.task_id`），用于查询状态、等待答复或订阅事件。响应还会给出答复截止时间。

```json
{
  "code": 200,
  "result": {
    "task_id": "uuid",
    "state": "pending",
    "expires_at": "2026-02-22T10:00:00Z",
    "created_at": "2026-02-22T09:55:00Z"
  }
}
```

## 查询决策状态

`GET /push/{push_id}/decision/{task_id}`

将 `task_id` 替换为创建任务时返回的 ID。先查看 `result.is_final`，判断任务是否结束，再读取答复或超时处理结果。

| 字段 | 类型 | 说明 |
|---|---|---|
| `task_id` | `string` | 决策任务 ID |
| `title` | `string` | 任务标题 |
| `state` | `string` | 任务状态，可选值为 `pending`、`decided`、`expired`、`escalated` |
| `default_policy` | `string` | 超时策略 |
| `decision_key` | `string` | 用户选择的选项键或超时处理结果。用户回复文字时省略 |
| `reply_text` | `string` | 用户回复的文字。仅在用户输入文字时返回 |
| `decided_by` | `string` | 答复人的 ID。系统自动同意时为 `system`，任务尚无结果时为空 |
| `decided_at` | `string` | 决策时间（RFC3339，可选） |
| `expires_at` | `string` | 过期时间（RFC3339） |
| `created_at` | `string` | 创建时间（RFC3339） |
| `updated_at` | `string` | 最后更新时间（RFC3339） |
| `is_final` | `bool` | 是否为终态 |

### 区分选项和文字回复

[备份示例](#创建决策)把「立即备份」的选项键设为 `approve`。点击按钮和输入同样的文字会得到不同的结果。

<details open>
<summary>选择按钮</summary>

```json
{
  "state": "decided",
  "decision_key": "approve",
  "is_final": true
}
```

</details>

<details>
<summary>文字回复</summary>

```json
{
  "state": "decided",
  "reply_text": "立即备份",
  "is_final": true
}
```

</details>

两种答复的 `state` 都是 `decided`。备份程序还要检查 `decision_key`，只有值为 `approve` 才执行备份。收到 `reply_text` 时，将原文交给发起人查看。

### 超时策略

用 `expires_in_seconds` 设置答复期限（60 至 600 秒）。用户逾期未答复时，系统按 `default_policy` 处理。

| `default_policy` | `state` | 结果 |
| --- | --- | --- |
| `auto_reject` | `expired` | 默认策略，任务过期 |
| `auto_approve` | `decided` | 系统自动同意，`decision_key` 为 `auto_approved` |
| `escalate` | `escalated` | 标记为需要升级处理 |

## 等待决策结果

`GET /push/{push_id}/decision/{task_id}/wait`

用 `timeout` 设置本次长轮询的等待时间，默认 25 秒，最长 30 秒。如果任务已经结束或状态发生变化，接口会立即返回。

响应包含[查询决策状态](#查询决策状态)接口的全部字段，以及以下两个字段。

| 字段 | 类型 | 说明 |
|---|---|---|
| `changed` | `bool` | 本次请求期间是否发生变化 |
| `wait_timeout` | `bool` | 是否等待超时 |

<sub>* 等待超时不代表任务已过期。例如，任务有效期为 300 秒，第一次轮询可能在 30 秒后结束。如果 `wait_timeout` 为 `true` 且 `is_final` 为 `false`，可用原来的 `task_id` 继续等待。</sub>

## 订阅决策事件

`GET /push/{push_id}/decision/ws`

建立 WebSocket 连接，每条连接订阅一个任务。请将频道的推送 ID 和任务 ID 填入以下地址。

`wss://echo.dorimu.cn/push/{push_id}/decision/ws?task_id={task_id}`

| 帧类型 | 发送时机 |
| --- | --- |
| `decision.snapshot` | 建立连接后，服务端立即发送当前状态。如果任务已经结束，服务端发完就会断开连接 |
| `decision.updated` | 任务状态发生变化 |
| `heartbeat` | 每 25 秒保活一次，`timestamp` 为 Unix 毫秒时间戳 |
| `decision.timeout` | 连接满 10 分钟后，服务端会再发送一次任务状态，然后断开连接 |

事件中的 `result` 与[查询接口](#查询决策状态)的同名字段结构一致。以下是用户点击「立即备份」后收到的更新帧节选。

```json
{
  "type": "decision.updated",
  "result": {
    "task_id": "uuid",
    "state": "decided",
    "decision_key": "approve",
    "is_final": true
  }
}
```

<sub>* 如果连接在任务结束前断开，请先用原任务 ID [查询状态](#查询决策状态)，避免重复创建任务。</sub>

---

[返回文档目录](../README.md)
