<p align="center">
  <img src="site/public/favicon.png" width="84" height="84" alt="">
</p>

<h1 align="center">Echo酱 · EchoNotify</h1>

<p align="center"><strong>简单、高效的消息推送服务</strong></p>

<p align="center">
  <a href="docs/guide/getting-started.md">快速开始</a> ·
  <a href="docs/README.md">文档目录</a> ·
  <a href="https://echo.dorimu.cn/guide/playground.html">在线调试</a> ·
  <a href="https://echo.dorimu.cn/dashboard/user/">网页工作台</a>
</p>

Echo酱 支持 **Android、HarmonyOS、iOS 和网页端**。你可以用它接收监控告警、备份结果和日程提醒，直接在手机上处理需要你确认的任务。

## 发送第一条通知

1. 安装并登录 Echo酱，允许 App 发送通知。[查看支持的设备](docs/guide/platforms.md)
2. 登录[网页工作台](https://echo.dorimu.cn/dashboard/user/)，点击右上角的账号菜单，选择「首次推送向导」。
3. 创建一个普通频道，选择接收通知的手机，填写标题和正文并发送。

要自动发送通知，请查看[脚本示例](docs/guide/getting-started.md#推送消息)或[第三方服务接入](docs/api/third-party-services/README.md)。

## 常用功能

| 功能 | 用途 |
| --- | --- |
| [系统推送](docs/guide/platforms.md) | 接收网站故障、恢复提醒 |
| [隐私推送](docs/api/api.md#topic-and-privacy) | 隐藏通知栏中的消息正文 |
| [电话通知](docs/guide/calls.md) | 接听来电，收听告警 |
| [决策消息](docs/guide/decisions.md) | 确认是否发布新版本 |
| [Robot 与聊天](docs/guide/robot-chat.md) | 向机器人查询备份结果 |
| [第三方推送](docs/guide/destinations.md) | 转发消息到邮箱或其他服务 |
| [免打扰](docs/guide/delivery.md) | 设置静音时段和提醒级别 |

<sub>* 目前仅 iPhone、HarmonyOS 和 vivo 手机支持电话通知。</sub>

## 开发者接入

[选择接入方式](docs/api/integrations.md) · [Webhook API](docs/api/api.md) · [消息中心 API](docs/api/message-api.md) · [决策 API](docs/api/decision-api.md) · [Robot API](docs/api/robot-api.md) · [MCP](docs/api/mcp.md)

## 支持与反馈

[通知问题排查](docs/support/troubleshooting.md) · [常见问题](docs/support/faq.md) · [配额](docs/about/quotas.md) · [QQ 交流群](docs/about/community.md) · [已有问题](https://github.com/DorimuLabs/EchoNotify/issues) · [提交反馈](https://github.com/DorimuLabs/EchoNotify/issues/new/choose) · [邮件联系](mailto:echo@dorimu.cn)

---

[在线文档](https://echo.dorimu.cn/) · [近期更新](docs/support/updates.md) · [Dorimu Labs](https://github.com/DorimuLabs) · ISC © dorimu
