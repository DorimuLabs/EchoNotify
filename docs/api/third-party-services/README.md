# 第三方服务接入

<a name="监控告警"></a>

| 服务 | 接收的通知 |
| --- | --- |
| [Uptime Kuma](uptime-kuma.md) | 网站故障和恢复提醒 |
| [Grafana](grafana.md) | 告警触发和恢复提醒 |
| [Zabbix](zabbix.md) | 故障、进展和恢复提醒 |
| [1Panel](1panel.md) | 服务器和面板告警 |
| [GitHub Actions](github-actions.md) | 工作流运行结果 |
| [App Store Connect](app-store-connect.md) | App 审核和发布状态 |
| [DeepSeek Harness](deepseek-harness.md) | 无人值守时的任务提醒和决策 |
| [Notify（Go）](notify.md) | Go 程序发送的通知 |

## 自定义 Webhook

1. 登录 [Echo酱网页工作台](https://echo.dorimu.cn/dashboard/user/)，打开「频道管理」，选择接收告警的频道，复制推送 ID。
2. 打开监控工具，新建 Webhook 通知渠道，按下表填写。

| 设置 | 填写内容 |
| --- | --- |
| 请求地址 | `https://echo.dorimu.cn/push/YOUR_PUSH_ID`，将 `YOUR_PUSH_ID` 替换为刚复制的推送 ID |
| 请求方法 | `POST` |
| 请求头 | `Content-Type: application/json` |

<sub>* 如果频道开启了签名校验，监控工具需要为每条消息[计算签名](../signing.md#签名示例)。如果工具只支持固定请求头，可以[用脚本中转](#固定格式的-webhook)。</sub>

将以下内容粘贴到「请求体」，点击「测试」。

```json
{
  "title": "网站无法访问",
  "content": "首页连续 3 次检查超时，最近一次检查时间为 14:05。"
}
```

收到测试通知后，用模板变量替换示例文字。`title` 填监控项名称和状态，`content` 填故障原因和发生时间。

保存渠道后，打开告警规则，勾选刚创建的渠道和要接收的提醒，例如「故障」和「恢复」。

<a name="固定格式的-webhook"></a>

## 用脚本中转

如果监控工具无法按上表发送请求，或无法在请求体中填写 `title` 和 `content`，可以用脚本中转。

1. 将监控工具的通知地址设为脚本的接收地址。
2. 用脚本提取告警标题和正文，分别填入 `title` 和 `content`。
3. 如果频道开启了签名校验，用脚本为每次请求[计算签名](../signing.md#签名示例)。
4. 调用 [Webhook API](../api.md#消息推送) 发送消息。

---

[返回文档目录](../../README.md)
