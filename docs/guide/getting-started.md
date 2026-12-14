# 发送第一条通知

1. [选择手机对应的应用商店](platforms.md)，安装 Echo酱。登录后允许 App 发送通知。
2. 用同一账号登录[网页工作台](https://echo.dorimu.cn/dashboard/user/)，点击右上角的账号菜单，选择「首次推送向导」。
3. 创建普通频道「日常提醒」，勾选接收通知的手机。
4. 填写标题和正文，点击「发送」。

手机收到通知后，点开即可查看消息详情。

<sub>* 没收到通知？先确认[设备是否支持推送](platforms.md)，再按[通知排查步骤](../support/troubleshooting.md)检查。</sub>

## 推送消息

1. **获取推送 ID**　打开网页工作台，进入「频道管理」，选择「日常提醒」频道并复制推送 ID。
2. **发送消息**　选择与你的终端对应的示例，将 `YOUR_PUSH_ID` 替换为刚复制的推送 ID，然后运行命令。

也可以直接打开[在线调试](../api/playground.md)，粘贴推送 ID 后发送。

<sub>* 以下命令仅适用于未开启签名校验的普通频道。如已开启，请参考[签名示例](../api/signing.md#签名示例)。</sub>

<details open>
<summary>Bash</summary>

```bash
body='{"title":"备份完成","content":"今天的文件已归档。"}'
printf '%s' "$body" | curl -X POST 'https://echo.dorimu.cn/push/YOUR_PUSH_ID' \
  -H 'Content-Type: application/json' \
  --data-binary @-
```

</details>

<details>
<summary>PowerShell</summary>

```powershell
$body = '{"title":"备份完成","content":"今天的文件已归档。"}'
Invoke-RestMethod -Method Post `
  -Uri 'https://echo.dorimu.cn/push/YOUR_PUSH_ID' `
  -ContentType 'application/json; charset=utf-8' `
  -Body ([Text.Encoding]::UTF8.GetBytes($body))
```

</details>

<details>
<summary>CMD</summary>

```bat
chcp 65001 >nul
curl.exe -X POST "https://echo.dorimu.cn/push/YOUR_PUSH_ID" ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"备份完成\",\"content\":\"今天的文件已归档。\"}"
```

</details>

响应中的 `queued` 表示消息已进入发送队列。要确认是否送达，请打开消息详情查看投递记录，或用 `result.message_id` [查询投递状态](../api/message-api.md#查询消息)。

> [!NOTE]
> **保护你的推送地址**
>
> 未开启签名校验时，任何人拿到完整的推送地址都能向频道发消息。请勿公开该地址。长期使用建议开启[签名校验](../api/signing.md)。

---

[返回文档目录](../README.md)
