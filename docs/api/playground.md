# 在线调试

确认发送后，Echo酱 会向频道绑定的设备和第三方渠道发送测试消息。测试电话通知时，手机可能会响铃。

[打开在线调试](https://echo.dorimu.cn/guide/playground.html)

1. 打开[网页工作台](https://echo.dorimu.cn/dashboard/user/)，进入「频道管理」，选择频道并复制推送 ID。
2. 粘贴推送 ID，选择发送方式。测试签名通知或电话通知时，请填写签名密钥。
3. 填写标题和正文，核对请求体，点击「发送测试通知」并确认。

---

`queued` 表示消息已进入队列。复制响应中的 `message_id`，到[网页工作台](https://echo.dorimu.cn/dashboard/user/messages)或通过[消息中心 API](message-api.md#查询消息)查询投递状态。

<sub>* 收到 `401` 时，请检查推送 ID、签名密钥和设备时间。[查看签名示例](signing.md#签名示例)</sub>

<sub>* 遇到跨域错误时，请先查看投递记录，避免重复发送。</sub>

---

[返回文档目录](../README.md)
