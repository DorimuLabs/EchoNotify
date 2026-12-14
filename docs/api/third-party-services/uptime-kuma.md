# Uptime Kuma

用 Uptime Kuma 监控网站时，可以让 Echo酱 在网站发生故障和恢复正常时分别通知你。以下步骤适用于 Uptime Kuma 2.5.13 自带的 Webhook。

## 添加通知

1. 打开 [Echo酱 网页工作台](https://echo.dorimu.cn/dashboard/user/)，进入「频道管理」，选择已绑定手机的普通频道，复制推送 ID。
2. 打开 Uptime Kuma，进入「设置 → 通知」，点击「设置通知」。
3. 选择 `Webhook`，将显示名称设为「Echo酱」，HTTP 方法选 `POST`。把下面的地址填入「Post URL」，再用刚复制的推送 ID 替换 `YOUR_PUSH_ID`。

```text
https://echo.dorimu.cn/push/YOUR_PUSH_ID
```

<sub>* 这份模板适用于未启用签名校验的普通频道。如果原频道要求签名，请保留原设置，另建普通测试频道。分享截图时请遮住推送 ID。</sub>

## 配置请求体

将「请求体」设为「自定义内容」，粘贴下面的模板。

```liquid
{
  "title": {% if heartbeatJSON %}{{ name | default: "Uptime Kuma" | prepend: " · " | prepend: status | truncate: 100 | json }}{% else %}"Uptime Kuma"{% endif %},
  "content": {{ heartbeatJSON.msg | default: msg | default: "Uptime Kuma" | truncate: 3900 | json }}{% if monitorJSON.id %},
  "topic": "kuma-{{ monitorJSON.id }}"{% endif %}
}
```

打开「额外 Header」，填入以下内容。

```json
{"Content-Type":"application/json"}
```

<details>
<summary>查看配置截图</summary>

![Uptime Kuma 的 Webhook 通知设置](../../../site/public/echo-docs/images/uptime-kuma-webhook.png)

</details>

点击「测试」。手机收到测试消息后，点击「保存」。

## 绑定监控项

打开需要接收提醒的监控项，点击「编辑」，在「通知」中勾选「Echo酱」并保存。

假设监控项叫「官网」。当网站返回 503 时，你会收到「🔴 Down · 官网」。网站恢复正常后，你会收到「✅ Up · 官网」。两条消息使用相同的[主题](../api.md#topic-and-privacy)，方便你一起查看。

## 没有收到通知

- **测试成功，但网站发生故障时没有提醒**。检查监控项是否勾选了「Echo酱」，以及当前是否处于维护时段。
- **测试请求失败**。核对推送 ID 和签名设置，检查「请求体」是否选择了「自定义内容」，并确认已填写「额外 Header」。
- **测试显示成功，手机没有提醒**。打开工作台查看投递记录，再检查频道绑定和系统通知权限。详见[通知问题排查](../../support/troubleshooting.md)。

---

[返回第三方服务接入](README.md)
