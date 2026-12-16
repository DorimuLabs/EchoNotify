# GitHub Actions

构建、测试或部署结束后，Echo酱会通知你运行结果。点击 **View run** 可以直接查看日志。

1. 打开 [Echo酱网页工作台](https://echo.dorimu.cn/dashboard/user/) 的「频道管理」，复制推送 ID。
2. 打开 GitHub 仓库的 **Settings → Secrets and variables → Actions**，创建仓库密钥 `ECHO_PUSH_ID`，填入推送 ID。若频道启用了签名校验，再创建 `ECHO_SIGNING_KEY`，填入签名密钥。
3. 将下面的步骤放在工作流对应任务的 `steps` 末尾。

```yaml
- name: 发送构建结果
  if: ${{ always() }}
  uses: DorimuLabs/send-echonotify@v1
  with:
    push_id: ${{ secrets.ECHO_PUSH_ID }}
    signing_key: ${{ secrets.ECHO_SIGNING_KEY }}
    status: ${{ job.status }}
```

提交工作流后运行一次，在 Echo酱中查看结果。

想把同一项目的构建通知放在一起，可以在 `with` 下添加 `topic`，例如 `topic: nightly`。用 `title` 和 `message` 设置通知标题和正文。

[完整参数和矩阵构建示例](https://github.com/DorimuLabs/send-echonotify)

---

[返回文档目录](../../../README.md)
