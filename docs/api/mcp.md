# MCP 接入

离开电脑前，你可以让 Codex、Claude Code 等 AI 助手通过 Echo酱通知你任务进展，遇到需要你决定的事就等你回复。

## 使用推送 ID

1. 打开[网页工作台](https://echo.dorimu.cn/dashboard/user/)，进入「频道管理」，复制普通频道的推送 ID（Push ID）。
2. 添加 MCP 服务，选择 Streamable HTTP，填入 `https://echo.dorimu.cn/mcp`。
3. 将推送 ID 粘贴到 Bearer 令牌栏。手动设置请求头时，请使用 `Authorization: Bearer <推送 ID>`。

<sub>* 如果频道开启了签名校验，请使用[签名 Webhook](signing.md)。需要切换频道、查询投递记录或代为回复决策时，请使用[个人访问令牌](#创建访问令牌)。</sub>

连接后，助手可以使用当前频道的四个工具。

| 用途 | 工具 | 参数 |
| --- | --- | --- |
| 发送通知 | `echo.notification.send` | `title` 和 `content` |
| 发起决策 | `echo.decision.create` | `title`、`options` 和 `expires_in_seconds` |
| 查询决策 | `echo.decision.get` | `task_id` |
| 等待回复 | `echo.decision.wait` | `task_id`，可选 `timeout` |

把测试交给 AI 时，可以加上这段要求。

> 测试跑完后，用 Echo酱把结果发给我。如果有测试失败，就通过 Echo酱问我是重跑失败项还是先排查原因，等我回复后再继续。

每项决策的有效期为 60 至 600 秒。每次可等待 1 至 30 秒，默认 25 秒。只要 `is_final` 仍为 `false`，就可以用原来的 `task_id` 继续等待。`decision_key` 返回你选择的选项，`reply_text` 返回你输入的文字。

## 创建访问令牌

打开[网页工作台](../guide/web-console.md#访问令牌)，选择「访问令牌 → 创建令牌」。按用途勾选权限，创建并保存个人访问令牌（PAT）。

| 用途 | 权限 |
|---|---|
| 查看频道 | `channel.read` |
| 发送通知 | `notification.write` |
| 查询消息和投递结果 | `message.read` |
| 发起决策、选择按钮或回复文字 | `decision.write` |
| 查询决策结果 | `decision.read` |

<sub>* 如果只需要选择频道、发送通知和查询投递结果，勾选前三项即可。</sub>

### 设置令牌环境变量

打开终端，将个人访问令牌保存到环境变量 `PUSHFLOW_MCP_PAT`。请从同一个终端启动客户端。

<sub>* 以下命令只对当前终端会话生效。</sub>

<details open>
<summary>Bash</summary>

```bash
read -rsp 'Echo PAT: ' PUSHFLOW_MCP_PAT
export PUSHFLOW_MCP_PAT
printf '\n'
```

</details>

<details>
<summary>PowerShell</summary>

```powershell
$value = Read-Host 'Echo PAT' -AsSecureString
$env:PUSHFLOW_MCP_PAT = [Net.NetworkCredential]::new('', $value).Password
Remove-Variable value
```

</details>

<details>
<summary>CMD</summary>

**CMD 会显示输入的令牌。** 请先停止录屏和屏幕共享。

```bat
set /p "PUSHFLOW_MCP_PAT=Echo PAT: "
```

</details>

## 配置客户端

以下示例使用 PAT。只接入一个频道时，可以把示例中的 `PUSHFLOW_MCP_PAT` 换成 `ECHO_PUSH_ID`，再将推送 ID 保存到这个环境变量。

### Codex

打开 `~/.codex/config.toml`，添加以下配置。

```toml
[mcp_servers.echo]
url = "https://echo.dorimu.cn/mcp"
bearer_token_env_var = "PUSHFLOW_MCP_PAT"
```

重启 Codex，运行 `codex mcp list` 查看连接状态。[查看 Codex 配置说明](https://learn.chatgpt.com/docs/extend/mcp#streamable-http-servers)

### Claude Code

打开项目根目录下的 `.mcp.json`，添加 `echo` 服务。如果文件中已有 `mcpServers`，只需添加其中的 `echo` 配置。

```json
{
  "mcpServers": {
    "echo": {
      "type": "http",
      "url": "https://echo.dorimu.cn/mcp",
      "headers": {
        "Authorization": "Bearer ${PUSHFLOW_MCP_PAT}"
      }
    }
  }
}
```

重启 Claude Code，运行 `/mcp` 查看连接状态。[查看 Claude Code 配置说明](https://code.claude.com/docs/en/mcp#environment-variable-expansion-in-mcp-json)

<a name="tools"></a>

## PAT 常用工具

| 任务 | 工具 | 使用方法 |
|---|---|---|
| 查询频道 | `echo.channel.list` | 获取目标频道的 `channel_id` |
| 发送通知 | `echo.notification.send` | 提供 `channel_id`、`title`、`content` |
| 查询投递状态 | `echo.notification.status` | 传入发送通知时返回的 `message_id` |
| 发起决策 | `echo.decision.create` | 保存返回的 `task_id` |
| 查询决策 | `echo.decision.get` | 传入 `task_id` |
| 答复决策 | `echo.decision.respond` | 传入 `task_id` 和 `idempotency_key`，再从 `option_key` 和 `reply_text` 中选填一项 |

助手会用你的账号发送消息。请先核对频道，再确认发送。

> 请列出我能用的频道。等我选好后，发一条测试通知，再查一下有没有送达。

### 回复决策

将 `task_id` 替换为待处理任务的 ID，填写 `reply_text`，提交文字答复。重试时请沿用原来的幂等键和答复内容。

```json
{
  "task_id": "00000000-0000-4000-8000-000000000001",
  "idempotency_key": "example-reply-01",
  "reply_text": "请等我检查完存储空间。"
}
```

要选择按钮，请用 `option_key` 替换 `reply_text`。查询结果时，`decision_key` 表示选中的选项，`reply_text` 表示用户输入的文字。[对比两种答复](decision-api.md#区分选项和文字回复)

## 连接问题

| 现象 | 处理方式 |
|---|---|
| HTTP `401` | 检查推送 ID 或 PAT，确认客户端能读取对应的环境变量 |
| HTTP `403` | 检查频道是否需要签名。签名频道请使用 Webhook |
| 找不到工具 | 更换凭据后刷新工具列表。使用 PAT 时请核对令牌权限 |
| 等待时提示 `429` | 同一账号最多同时等待 8 次，同一任务最多 2 次。结束多余的等待后再试 |
| 查不到投递记录 | 确认 `message_id` 来自本次发送的响应，稍后重试 |

---

[返回文档目录](../README.md)
