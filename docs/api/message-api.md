# 消息中心 API

打开[网页工作台](../guide/web-console.md#访问令牌)，选择「访问令牌 → 创建令牌」，按用途勾选权限，保存个人访问令牌（PAT）。

| 用途 | 需要的权限 |
|---|---|
| 查询列表、详情、投递记录和未读摘要 | `message.read` |
| 标记已读、删除、置顶和稍后处理 | `message.write` |
| 通过指定频道发送通知 | `notification.write` |

调用接口时，在请求头中添加 `Authorization: Bearer <PAT>`。运行示例前，先设置环境变量 `ECHO_PAT`，值为刚创建的令牌。[查看响应格式](api.md#响应格式)

## 通过频道发送消息

`POST /v1/channel/{channel_id}/notifications`

选择已授权的频道，用它的频道 ID 替换示例中的 `YOUR_CHANNEL_ID`，然后执行命令。

<sub>* 这个接口使用频道 ID。通过 [Webhook](api.md#消息推送) 发送时使用推送 ID（`push_id`）。</sub>

<details open>
<summary>Bash</summary>

```bash
body='{"title":"构建完成","content":"可以查看本次构建结果了。","topic":"构建通知"}'
printf '%s' "$body" | curl 'https://echo.dorimu.cn/v1/channel/YOUR_CHANNEL_ID/notifications' \
  -H "Authorization: Bearer $ECHO_PAT" \
  -H 'Content-Type: application/json' \
  --data-binary @-
```

</details>

<details>
<summary>PowerShell</summary>

```powershell
$body = '{"title":"构建完成","content":"可以查看本次构建结果了。","topic":"构建通知"}'
Invoke-RestMethod -Method Post `
  -Uri 'https://echo.dorimu.cn/v1/channel/YOUR_CHANNEL_ID/notifications' `
  -Headers @{Authorization = "Bearer $env:ECHO_PAT"} `
  -ContentType 'application/json; charset=utf-8' `
  -Body ([Text.Encoding]::UTF8.GetBytes($body))
```

</details>

<details>
<summary>CMD</summary>

```bat
chcp 65001 >nul
curl.exe "https://echo.dorimu.cn/v1/channel/YOUR_CHANNEL_ID/notifications" ^
  -H "Authorization: Bearer %ECHO_PAT%" ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"构建完成\",\"content\":\"可以查看本次构建结果了。\",\"topic\":\"构建通知\"}"
```

</details>

请求体支持 [Webhook 消息字段](api.md#消息推送)。保存响应中的 `result.message_id`，用于查询投递状态。

## 查询消息

| 接口 | 说明 |
|---|---|
| `GET /v1/message` | 查询消息列表，使用 `page` 和 `limit` 分页，按 `channel_id` 和状态筛选 |
| `GET /v1/message/search` | 用 `keyword` 搜索消息，按类型和状态筛选 |
| `GET /v1/message/{message_id}` | 查询单条消息，读取 `result.message` |
| `GET /v1/message/{message_id}/deliveries` | 查询各设备的投递状态 |
| `GET /v1/message/unread/summary` | 查询未读总数和各分类的未读数量 |

**查询未读消息**

<details open>
<summary>Bash</summary>

```bash
curl 'https://echo.dorimu.cn/v1/message?page=1&limit=20&unread_only=true' \
  -H "Authorization: Bearer $ECHO_PAT"
```

</details>

<details>
<summary>PowerShell</summary>

```powershell
Invoke-RestMethod `
  -Uri 'https://echo.dorimu.cn/v1/message?page=1&limit=20&unread_only=true' `
  -Headers @{Authorization = "Bearer $env:ECHO_PAT"}
```

</details>

<details>
<summary>CMD</summary>

```bat
curl.exe "https://echo.dorimu.cn/v1/message?page=1&limit=20&unread_only=true" ^
  -H "Authorization: Bearer %ECHO_PAT%"
```

</details>

每页最多返回 100 条消息。使用以下参数筛选列表。

| 参数 | 用途 |
| --- | --- |
| `message_type` | 按消息类型筛选，支持 `normal`、`chat`、`decision` 和 `system` |
| `needs_action=true` | 只查看待处理消息 |
| `pinned_only=true` | 只查看置顶消息 |
| `snoozed_only=true` | 只查看稍后处理的消息 |

<sub>* 默认列表会隐藏尚未到提醒时间的「稍后处理」消息。</sub>

`title` 和 `content` 分别保留原标题和正文。`delivery_summary` 使用十进制字符串表示投递次数。

<sub>* 发送方设置过 `topic` 或 `privacy` 时，响应中会包含相应字段。旧消息可能没有这两个字段。</sub>

## 处理消息

| 接口 | 说明 |
|---|---|
| `POST /v1/message/{message_id}/read` | 将一条消息标为已读，请求体可填 `{}` |
| `POST /v1/message/batch/read` | 批量标为已读，在请求体中传入 `message_ids` 数组 |
| `DELETE /v1/message/{message_id}` | 删除单条消息 |
| `POST /v1/message/batch/delete` | 批量删除消息，在请求体中传入 `message_ids` 数组 |
| `POST /v1/message/{message_id}/pin` | 设置 `pinned=true` 置顶消息，改为 `false` 取消置顶 |
| `POST /v1/message/{message_id}/snooze` | 用 `snoozed_until` 设置提醒时间。按 RFC3339 格式填写未来的时间，传入空字符串取消提醒 |

批量操作可能只有部分消息处理成功。检查 `success_message_ids` 和 `errors`，确认各条消息的处理结果。

「稍后处理」默认使用 `snooze_mode=inbox`，到期后消息会回到列表。要同时推送到设备，请将 `snooze_mode` 设为 `push`。

---

[返回文档目录](../README.md)
