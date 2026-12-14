# 常见问题

<a name="missing"></a>

## 为什么没收到通知？

[消息列表里也找不到](troubleshooting.md#no-message) · [通知栏没显示](troubleshooting.md#missing) · [没有声音或振动](troubleshooting.md#sound) · [电话通知没响](troubleshooting.md#calls)

## 免打扰结束后为什么只收到一条提醒？

同一频道一次需要补发的消息超过 5 条，Echo酱 就会把它们合成一条摘要。打开消息中心仍可逐条查看原文。[查看补发示例](../guide/delivery.md#免打扰结束后)

<a name="网页已经删除-为什么手机还能看到"></a>

## 为什么网页上已删除的消息还在手机上？

手机离线时，App 会显示上次保存的消息。请恢复网络，打开 App，确认手机和网页使用同一账号。[查看同步说明](../guide/delivery.md#换设备、删除和撤回)

<sub>* 如果消息已经转发到第三方渠道，请到对应服务中单独删除副本。</sub>

<a name="为什么-android-安装包里有-get-accounts-权限"></a>

## 为什么 Android 安装包里有 GET_ACCOUNTS 权限？

Android 通用安装包包含 vivo 账号授权服务，`GET_ACCOUNTS` 由这项服务声明。

在支持 vivo 登录的 vivo 和 iQOO 手机上，授权服务可能会在你主动授权后查询可见的 vivo 账号及系统允许访问的账号数量，用于判断登录状态。其他品牌的手机不显示 vivo 登录入口。[查看第三方服务与 SDK 清单](https://echo.dorimu.cn/apppage/sdk-list.html)

## 为什么同主题消息没有折叠到一起？

先检查这些消息的 `topic` 是否相同。清除筛选条件，确认列表里至少有两条同主题消息。App 只折叠已加载的消息，网页端只折叠当前页的消息。[查看主题设置](../api/api.md#topic-and-privacy)

## 为什么通知栏和消息详情显示的内容不同？

发送方开启隐私推送后，通知栏会显示替代标题和正文。打开消息详情即可查看原文和主题。

<a name="webhook-errors"></a>

## Webhook 返回错误怎么处理？

| 返回码 | 处理方式 |
|---|---|
| `400` | 核对标题、正文和字段类型。电话通知只填写标题和正文 |
| `401` | 检查签名密钥和时间戳，确认用于计算签名的请求体与实际发送的内容一致 |
| `403` | 检查账号和令牌权限。管理签名凭证需要 `channel.write` 权限 |
| `404` | 打开频道详情，重新复制 `push_id` 并核对请求地址 |
| `409` | 查看冲突原因，检查是否重复提交签名请求，或对不同的请求内容使用了相同的幂等键 |
| `429` | 检查[发送频率和配额](../about/quotas.md)。如果响应头包含 `Retry-After`，请等待指定的秒数再重试 |

<sub>* 计算签名前，请将 64 位十六进制密钥解码为 32 字节。[查看签名示例](../api/signing.md#签名示例)</sub>

<a name="feedback"></a>

## 提交反馈

> [!WARNING]
> **提交前请移除敏感信息**
>
> 请勿公开访问令牌、签名密钥或完整的推送地址。记得同时检查截图、请求示例和日志。

先搜索[已有问题](https://github.com/DorimuLabs/EchoNotify/issues)。如果没有相同的反馈，请按用途选择表单。

| 表单 | 填写内容 |
| --- | --- |
| [问题反馈](https://github.com/DorimuLabs/EchoNotify/issues/new?template=bug.yml) | 选择客户端和相关功能，说明实际现象和复现步骤 |
| [功能建议](https://github.com/DorimuLabs/EchoNotify/issues/new?template=feature.yml) | 描述使用场景和希望改进的功能 |
| [文档反馈](https://github.com/DorimuLabs/EchoNotify/issues/new?template=documentation.yml) | 提供页面链接或章节名称，指出需要修改的内容 |

<sub>* 反馈推送或来电问题时，请附上设备型号、App 版本、发送时间、时区和消息 ID（`message_id`）。</sub>

涉及账号或个人信息，请通过 [App 或邮件](account.md#协议与反馈)联系支持。

---

[返回文档目录](../README.md)
