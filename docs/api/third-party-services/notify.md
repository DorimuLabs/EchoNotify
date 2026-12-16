# Notify（Go）

你可以通过 [Notify](https://github.com/nikoksr/notify) 给 Go 程序加上任务提醒。例如，每天的备份任务结束后，程序就会把结果发到 Echo酱。

打开 [Echo酱网页工作台](https://echo.dorimu.cn/dashboard/user/) 的「频道管理」，复制推送 ID，保存到程序的环境变量 `ECHO_PUSH_ID`。

如果当前版本的 Notify 已包含 `service/echonotify`，可以用下面的代码发送备份结果。

```go
package main

import (
    "context"
    "log"
    "os"

    "github.com/nikoksr/notify"
    "github.com/nikoksr/notify/service/echonotify"
)

func main() {
    n := notify.New()
    n.UseServices(echonotify.New(os.Getenv("ECHO_PUSH_ID")))
    if err := n.Send(context.Background(), "备份完成", "昨晚的备份已保存。"); err != nil {
        log.Fatal(err)
    }
}
```

如果频道启用了签名校验，请把签名密钥保存到 `ECHO_SIGNING_KEY`，再用以下代码替换 `n.UseServices(...)`。

```go
service, err := echonotify.NewSigned(os.Getenv("ECHO_PUSH_ID"), os.Getenv("ECHO_SIGNING_KEY"))
if err != nil {
    log.Fatal(err)
}
n.UseServices(service)
```

[Webhook API](../api.md) · [Go 签名示例](../signing.md#签名示例)

---

[返回文档目录](../../../README.md)
