# MCP 接入

将 Echo酱 接入 Codex、Claude Code 等支持 Streamable HTTP 和 Bearer 认证的客户端。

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

## 设置令牌环境变量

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

服务地址为 `https://echo.dorimu.cn/mcp`，传输方式为 Streamable HTTP。客户端通过 `Authorization: Bearer <PAT>` 请求头发送令牌。下面的配置从环境变量中读取令牌。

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

## 常用工具与参数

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
| HTTP `401` | 检查 PAT 是否过期或已撤销，确认客户端能读取 `PUSHFLOW_MCP_PAT` |
| 找不到工具 | 核对令牌权限。例如，发送通知需要 `notification.write` |
| 查不到投递记录 | 确认 `message_id` 来自本次发送的响应，稍后重试 |

---

[返回文档目录](../README.md)
