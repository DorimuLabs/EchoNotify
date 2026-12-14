# 第三方跳转

发送 [Webhook 消息](api.md#消息推送)时，可以给按钮或正文添加跳转链接。

| 链接位置 | 设置方法 |
| --- | --- |
| 按钮 | 将 `format` 设为 `button`，在 `buttons` 中填写按钮文字 `text` 和跳转地址 `url` |
| 正文 | 将 `format` 设为 `normal`，在 `content` 中按 Markdown 格式填写 `[显示文字](跳转地址)` |

要跳转到网页，请填写完整的 HTTP 或 HTTPS 地址。

<sub>* 点击系统通知只会打开 Echo酱。点击消息里的按钮或链接才会跳转。</sub>

## 打开 Android 应用

```text
echoopen://<应用包名>?<参数名>=<参数值>&echo.fallback=<编码后的网页地址>
```

填写目标应用的包名，按需添加参数。没有参数时，省略 `?` 及其后的内容。包名后不能添加路径、端口或 `#` 片段。

| 参数 | 填写规则 |
| --- | --- |
| 自定义参数 | 分别对参数名和值进行 URL 编码，用 `&` 分隔多组参数。参数名不能重复，也不能以 `android.` 或 `echo.` 开头 |
| `echo.fallback` | 可选。填写经过 URL 编码的完整 HTTP 或 HTTPS 地址。Echo酱 不会将这个地址传给目标应用 |

用户确认包名后，Echo酱 会打开目标应用的启动页，并以字符串形式传入自定义参数。目标应用可在 `onCreate` 和 `onNewIntent` 中调用 `intent.getStringExtra(参数名)` 读取参数，再决定打开哪个页面。

## 备用网页

- **Android**　未安装目标应用或应用无法启动时，Echo酱 会尝试打开 `echo.fallback` 指定的网页。用户取消跳转后会留在原页面。

- **iPhone、HarmonyOS 和网页端**　直接打开 `echo.fallback` 指定的网页。未设置备用网页时，`echoopen://` 链接无法跳转。

---

[返回文档目录](../README.md)
