# App Store Connect

用 Echo酱接收 App 审核和发布通知。同一版本的状态变化会归入同一组消息。

## 获取推送 ID 和签名密钥

打开 [Echo酱网页工作台](https://echo.dorimu.cn/dashboard/user/) 的「频道管理」，选择已开启签名校验的普通通知频道，复制推送 ID，准备好创建频道时保存的签名密钥。

也可以新建频道，用 App 名称作为频道名称，勾选「要求签名校验」。创建成功后，复制 `push_id` 和「签名密钥」。

<sub>* 密钥只显示一次。如果没有保存，点击「签名密钥 → 生成新密钥」。原密钥会立即失效，请同步更新使用该频道的其他服务。</sub>

## 设置 Webhook

1. 登录 [App Store Connect](https://appstoreconnect.apple.com/)，打开「用户和访问 → 集成」，点击「其他」下的「Webhook」。
2. 点击「＋」，按下表填写，然后点击「添加」。

| 设置 | 填写内容 |
| --- | --- |
| 名称 | Echo酱审核通知 |
| 有效载荷 URL | `https://echo.dorimu.cn/push/third/apple/YOUR_PUSH_ID`，将 `YOUR_PUSH_ID` 替换为推送 ID |
| 密钥（Secret） | 粘贴频道的 64 位签名密钥原文 |
| App | 选择要跟踪的应用 |
| 触发事件 | 选择 App 版本状态变化（`APP_STORE_VERSION_APP_VERSION_STATE_UPDATED`） |

## 测试连接

选择刚添加的 Webhook，点击右上角的「测试」。打开「最近交付」，如果 `Ping` 显示「成功」，说明连接正常。连接测试不会发送审核通知。

下次版本状态变化时，Echo酱会显示频道名称和审核状态。点击消息里的「打开 App Store Connect」即可前往 Apple 后台查看详情。

<sub>* 如果测试返回 `401`，请核对密钥。返回 `403` 时，请确认频道已启用签名校验，且未选择电话通知。[查看 Apple 的设置说明](https://developer.apple.com/cn/help/app-store-connect/manage-your-team/manage-webhooks)</sub>

---

[返回文档目录](../../../README.md)
