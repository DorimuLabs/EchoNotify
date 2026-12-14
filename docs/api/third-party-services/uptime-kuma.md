# Uptime Kuma

Uptime Kuma 可以通过 Echo酱 发送网站故障和恢复通知。

## 添加通知

1. 打开 [Echo酱 网页工作台](https://echo.dorimu.cn/dashboard/user/)，进入「频道管理」。选择普通频道，确认已绑定接收通知的手机，再复制推送 ID。
2. 打开 Uptime Kuma，进入「设置 → 通知」，点击「设置通知」。
3. 选择通知类型 `Webhook`，将显示名称设为「Echo酱」，HTTP 方法选 `POST`。
4. 将下面的地址粘贴到「Post URL」，用刚复制的推送 ID 替换 `YOUR_PUSH_ID`。

<sub>* 本教程使用 Uptime Kuma 2.5.13 自带的 Webhook。模板适用于未开启签名校验的普通频道。如果原频道已开启签名校验，请保留原设置，另建测试频道。</sub>

```text
https://echo.dorimu.cn/push/YOUR_PUSH_ID
```

**分享设置截图前，请遮住地址中的推送 ID。**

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

点击「测试」，确认手机收到通知后再点击「保存」。

## 绑定监控项

返回 Uptime Kuma，选择监控项并点击「编辑」。找到「通知」，勾选「Echo酱」并保存。

例如，监控项「官网」出现故障时，手机会收到「🔴 Down · 官网」。网站恢复后，手机会收到「✅ Up · 官网」。消息中心会把这两条通知[归为一组](../api.md#topic-and-privacy)。

## 没有收到通知

| 遇到的问题 | 怎么检查 |
| --- | --- |
| 测试请求失败 | 核对推送 ID 和频道的签名设置。确认「请求体」已选「自定义内容」，并检查「额外 Header」是否与示例一致。 |
| 测试成功，手机没收到通知 | 打开网页工作台的「消息中心」，点开测试消息，查看手机的投递记录。再按[通知排查步骤](../../support/troubleshooting.md)检查设备和通知权限。 |
| 能收到测试消息，网站故障时却没有提醒 | 打开监控项，确认已勾选「Echo酱」，再检查故障发生时是否处于维护时段。 |

---

[返回第三方服务接入](README.md)
