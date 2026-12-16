# Zabbix

Echo酱会把 Zabbix 发来的故障、进展和恢复通知归到一起，方便你跟进处理情况。

1. 下载 [media_echonotify.yaml](https://github.com/DorimuLabs/zabbix-echonotify/blob/main/media_echonotify.yaml)。打开 Zabbix 7.0 的「告警 → 媒介类型」，点击「导入」，选择下载的文件。
2. 登录 [Echo酱网页工作台](https://echo.dorimu.cn/dashboard/user/)，打开「频道管理」，复制推送 ID。
3. 打开 Zabbix 的「管理 → 宏」，新建保密文本宏 `{$ECHONOTIFY.PUSH_ID}`，填入推送 ID。如果频道启用了签名校验，再用 `{$ECHONOTIFY.SIGNING_KEY}` 保存签名密钥。
4. 编辑 EchoNotify 媒介类型，将 `push_id` 设为 `{$ECHONOTIFY.PUSH_ID}`。签名频道还要将 `signing_key` 设为 `{$ECHONOTIFY.SIGNING_KEY}`。
5. 打开「用户 → 用户」，为接收人添加 EchoNotify 媒介，将「收件人」设为频道别名，例如 `ops`。问题列表会显示这个别名。
6. 编辑触发器或服务动作，在需要的操作、恢复操作和更新操作中选择该用户。

点击媒介类型右侧的「测试」，填写标题和正文，将 `event_id` 设为 `42`。发送后，打开 Echo酱查看通知。

---

[返回文档目录](../../../README.md)
