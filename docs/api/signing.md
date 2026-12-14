# 签名与凭证

开启签名校验后，每次请求都要带上时间戳和签名。先获取推送 ID 和签名密钥，再设置以下环境变量。

| 环境变量 | 获取方式 |
| --- | --- |
| `ECHO_PUSH_ID` | 打开「频道管理」，选择频道并复制推送 ID |
| `ECHO_SECRET` | [创建或轮换签名凭证](api.md#签名凭证管理)，保存返回的 64 位十六进制密钥 |

<sub>* [电话通知](../guide/calls.md)频道必须开启签名校验。</sub>

## 签名示例

以下示例发送一条「备份完成」通知。选择你使用的编程语言，运行对应的示例。

1. 将十六进制密钥解码为 32 字节。将请求体序列化为 JSON 并按 UTF-8 编码。
2. 依次拼接 Unix 时间戳（秒）、英文句点 `.` 和请求体，用密钥计算 HMAC-SHA256。
3. 将时间戳填入 `X-Timestamp`。将签名转换为小写十六进制字符串，加上 `sha256=` 前缀后填入 `X-Signature-256`。

<sub>* JSON 只需序列化一次。请用同一份字节序列计算签名并发送请求。</sub>

<details open>
<summary>Python</summary>

```python
import hashlib
import hmac
import json
import os
import time
from urllib.request import Request, urlopen

push_id = os.environ["ECHO_PUSH_ID"]
key = bytes.fromhex(os.environ["ECHO_SECRET"])
message = {"title": "备份完成", "content": "今天的文件已归档。"}
body = json.dumps(message, ensure_ascii=False).encode("utf-8")
ts = str(int(time.time()))
signature = hmac.new(key, (ts + ".").encode() + body, hashlib.sha256).hexdigest()

request = Request(
    f"https://echo.dorimu.cn/push/{push_id}",
    data=body,
    headers={
        "Content-Type": "application/json",
        "X-Timestamp": ts,
        "X-Signature-256": "sha256=" + signature,
    },
)
with urlopen(request, timeout=10) as response:
    print(response.read().decode("utf-8"))
```

</details>

<details>
<summary>Node.js</summary>

```js
/* Node.js 18+，保存为 echo-send.mjs */
import { createHmac } from 'node:crypto'

const pushId = process.env.ECHO_PUSH_ID
const key = Buffer.from(process.env.ECHO_SECRET, 'hex')
const body = JSON.stringify({ title: '备份完成', content: '今天的文件已归档。' })
const ts = Math.floor(Date.now() / 1000).toString()
const signature = createHmac('sha256', key)
  .update(ts + '.')
  .update(body, 'utf8')
  .digest('hex')

const response = await fetch('https://echo.dorimu.cn/push/' + pushId, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Timestamp': ts,
    'X-Signature-256': 'sha256=' + signature,
  },
  body,
  signal: AbortSignal.timeout(10000),
})
console.log(response.status, await response.text())
```

</details>

<details>
<summary>Go</summary>

```go
package main

import (
    "bytes"
    "crypto/hmac"
    "crypto/sha256"
    "encoding/hex"
    "fmt"
    "io"
    "log"
    "net/http"
    "os"
    "strconv"
    "time"
)

func main() {
    key, err := hex.DecodeString(os.Getenv("ECHO_SECRET"))
    if err != nil || len(key) != 32 {
        log.Fatal("请检查 ECHO_SECRET")
    }
    body := []byte(`{"title":"备份完成","content":"今天的文件已归档。"}`)
    ts := strconv.FormatInt(time.Now().Unix(), 10)
    mac := hmac.New(sha256.New, key)
    mac.Write([]byte(ts + "."))
    mac.Write(body)

    url := "https://echo.dorimu.cn/push/" + os.Getenv("ECHO_PUSH_ID")
    req, err := http.NewRequest(http.MethodPost, url, bytes.NewReader(body))
    if err != nil {
        log.Fatal(err)
    }
    req.Header.Set("Content-Type", "application/json")
    req.Header.Set("X-Timestamp", ts)
    req.Header.Set("X-Signature-256", "sha256="+hex.EncodeToString(mac.Sum(nil)))

    client := &http.Client{Timeout: 10 * time.Second}
    resp, err := client.Do(req)
    if err != nil {
        log.Fatal(err)
    }
    defer resp.Body.Close()
    fmt.Println(resp.Status)
    io.Copy(os.Stdout, resp.Body)
}
```

</details>

<details>
<summary>Rust</summary>

```rust
// 在 Cargo 项目中添加依赖
// cargo add hex@0.4 hmac@0.12 sha2@0.10
// cargo add reqwest@0.12 --no-default-features --features blocking,rustls-tls

use hmac::{Hmac, Mac};
use reqwest::blocking::Client;
use sha2::Sha256;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let push_id = std::env::var("ECHO_PUSH_ID")?;
    let key = hex::decode(std::env::var("ECHO_SECRET")?)?;
    let body = r#"{"title":"备份完成","content":"今天的文件已归档。"}"#;
    let ts = SystemTime::now().duration_since(UNIX_EPOCH)?.as_secs().to_string();

    let mut mac = Hmac::<Sha256>::new_from_slice(&key)?;
    mac.update(ts.as_bytes());
    mac.update(b".");
    mac.update(body.as_bytes());
    let signature = hex::encode(mac.finalize().into_bytes());

    let response = Client::new()
        .post(format!("https://echo.dorimu.cn/push/{push_id}"))
        .timeout(Duration::from_secs(10))
        .header("Content-Type", "application/json")
        .header("X-Timestamp", ts)
        .header("X-Signature-256", format!("sha256={signature}"))
        .body(body)
        .send()?;
    println!("{} {}", response.status(), response.text()?);
    Ok(())
}
```

</details>

<details>
<summary>Java</summary>

```java
// Java 17+
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

class EchoSend {
    public static void main(String[] args) throws Exception {
        String pushId = System.getenv("ECHO_PUSH_ID");
        byte[] key = HexFormat.of().parseHex(System.getenv("ECHO_SECRET"));
        String message = """
            {"title":"备份完成","content":"今天的文件已归档。"}""";
        byte[] body = message.getBytes(StandardCharsets.UTF_8);
        String ts = Long.toString(Instant.now().getEpochSecond());
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key, "HmacSHA256"));
        mac.update((ts + ".").getBytes(StandardCharsets.UTF_8));
        String signature = HexFormat.of().formatHex(mac.doFinal(body));

        var request = HttpRequest.newBuilder(URI.create("https://echo.dorimu.cn/push/" + pushId))
            .timeout(Duration.ofSeconds(10))
            .header("Content-Type", "application/json")
            .header("X-Timestamp", ts)
            .header("X-Signature-256", "sha256=" + signature)
            .POST(HttpRequest.BodyPublishers.ofByteArray(body))
            .build();
        var response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println(response.statusCode() + " " + response.body());
    }
}
```

</details>

<details>
<summary>C#</summary>

```csharp
// .NET 8+
using System;
using System.Net.Http;
using System.Security.Cryptography;
using System.Text;

var pushId = Environment.GetEnvironmentVariable("ECHO_PUSH_ID");
var key = Convert.FromHexString(Environment.GetEnvironmentVariable("ECHO_SECRET")!);
var body = """{"title":"备份完成","content":"今天的文件已归档。"}""";
var ts = DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString();
var bytes = Encoding.UTF8.GetBytes(ts + "." + body);
var signature = Convert.ToHexString(HMACSHA256.HashData(key, bytes)).ToLowerInvariant();

using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };
using var request = new HttpRequestMessage(HttpMethod.Post, "https://echo.dorimu.cn/push/" + pushId);
request.Content = new StringContent(body, Encoding.UTF8, "application/json");
request.Headers.Add("X-Timestamp", ts);
request.Headers.Add("X-Signature-256", "sha256=" + signature);
using var response = await client.SendAsync(request);
Console.WriteLine((int)response.StatusCode);
Console.WriteLine(await response.Content.ReadAsStringAsync());
```

</details>

<details>
<summary>PowerShell</summary>

```powershell
if (!$env:ECHO_PUSH_ID -or $env:ECHO_SECRET -notmatch '^[0-9a-fA-F]{64}$') {
    throw '请先设置 ECHO_PUSH_ID 和 ECHO_SECRET'
}
$body = '{"title":"备份完成","content":"今天的文件已归档。"}'
$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$key = [byte[]](0..31 | ForEach-Object {
    [Convert]::ToByte($env:ECHO_SECRET.Substring(2 * $_, 2), 16)
})
$utf8 = [Text.Encoding]::UTF8
$mac = [Security.Cryptography.HMACSHA256]::new($key)
try {
    $bytes = $mac.ComputeHash($utf8.GetBytes("$ts.$body"))
    $sig = [BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
} finally {
    $mac.Dispose()
}
$headers = @{ 'X-Timestamp' = "$ts"; 'X-Signature-256' = "sha256=$sig" }
Invoke-RestMethod -Method Post -Headers $headers `
  -Uri "https://echo.dorimu.cn/push/$env:ECHO_PUSH_ID" `
  -ContentType 'application/json; charset=utf-8' -Body $utf8.GetBytes($body)
```

</details>

## 常见的签名错误

- **时间戳不符**　检查时间戳单位是否为秒，确认本机和服务器的时间差不超过 5 分钟。
- **请求体有变化**　检查 HTTP 客户端是否重新序列化了 JSON。多一个空格或换行都会改变签名。
- **空请求体漏掉句点**　用 GET 查询决策状态时，请保留时间戳后的英文句点。
- **密钥已失效**　轮换密钥后，请更新所有使用该频道的发送程序。

[在线调试](playground.md) · [Robot 签名规则](robot-api.md#鉴权方式)

---

[返回文档目录](../README.md)
