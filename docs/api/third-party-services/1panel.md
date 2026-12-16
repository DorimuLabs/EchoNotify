# 1Panel

服务器出现异常时，1Panel 可以通过 Echo酱通知你。

1. 登录 [Echo酱网页工作台](https://echo.dorimu.cn/dashboard/user/)，打开「频道管理」，选择未启用签名校验的普通频道，复制推送 ID。
2. 打开 1Panel 的「面板设置 → 面板告警」，添加自定义 Webhook。
3. 选择 `POST` 和 JSON 请求体，将下面地址中的 `YOUR_PUSH_ID` 替换为推送 ID。

```text
https://echo.dorimu.cn/push/YOUR_PUSH_ID
```

选择 **EchoNotify (Echo酱)** 预设，或直接填写下面的自定义模板。

```json
{
  "title": "{{title}}",
  "content": "{{message}}"
}
```

点击「测试」，收到消息后保存设置，再为需要接收的告警选择这个通知渠道。

---

[返回文档目录](../../../README.md)
