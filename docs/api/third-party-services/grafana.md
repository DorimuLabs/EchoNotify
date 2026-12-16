# Grafana

Grafana 触发告警或恢复正常时，Echo酱会通知你。消息中心会把同名告警归到一起。

1. 登录 [Echo酱网页工作台](https://echo.dorimu.cn/dashboard/user/)，打开「频道管理」，选择未启用签名校验的普通频道，复制推送 ID。
2. 打开 Grafana 的 **Alerting → Contact points**，添加联系点，选择 **Webhook**。
3. 选择 `POST`，将 `https://echo.dorimu.cn/push/YOUR_PUSH_ID` 中的 `YOUR_PUSH_ID` 替换为推送 ID。
4. 将下面的模板粘贴到 [**Custom Payload**](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/webhook-notifier/)，保留恢复通知。

```text
{{ coll.Dict
    "title" (printf "%.120s" (tmpl.Exec "default.title" .))
    "content" (printf "%.4000s" (tmpl.Exec "default.message" .))
    "topic" (printf "%.120s" (or .GroupLabels.alertname .CommonLabels.alertname ""))
  | data.ToJSON }}
```

点击 **Test**，收到通知后保存联系点，并在通知策略中选用它。

如果你通过配置文件管理联系点，可以使用 [contact-points.yaml](https://github.com/DorimuLabs/grafana-echonotify/blob/main/contact-points.yaml)。将推送 ID 写入 Grafana 的环境变量 `ECHO_PUSH_ID`，把文件放到 `provisioning/alerting` 目录，按需修改 `orgId`，再重新加载告警配置。

---

[返回文档目录](../../../README.md)
