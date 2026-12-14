# Echo酱 文档站

[使用指南](../docs/README.md) · [项目首页](../README.md)

只需修改 [docs](../docs/) 下的 Markdown。GitHub 直接显示原文，网站构建时会自动生成代码页签和可复制的接口卡片。

## 本地预览

安装 Node.js 24，打开仓库根目录，运行以下命令。

```sh
cd site
npm ci
npm run docs:dev
```

打开[本地预览](http://127.0.0.1:5173/)。保存 Markdown 文件后，预览会自动更新。

> [!WARNING]
> 本地预览中的在线调试会发送真实通知。请使用专用测试频道。

## 新增文档

1. 打开 `docs/` 下的对应分类，新建 `.md` 文件。首行填写一级标题，文档之间使用相对链接。
2. 把新页面加入 [GitHub 文档目录](../docs/README.md)和[网站导航](src/lib/navigation.tsx)。
3. 打开两端的页面，检查正文、代码示例和链接。

<sub>* 文档网址会省略一级分类。例如，`docs/api/signing.md` 对应 `/guide/signing`。</sub>

新增第三方服务教程时，请将文件放在 [third-party-services](../docs/api/third-party-services/) 下，并在网站导航的 `services` 中登记页面路径。

[转换脚本](scripts/guides.mjs) 会把相邻的折叠示例转成代码页签，把单独成行的接口路径转成可复制的卡片。请直接修改原文，构建时会重写 `.generated/` 下的文件。

## 构建

先关闭开发服务，再进入 `site/` 目录运行以下命令。

```sh
npm run docs:build
npm run typecheck
npm run docs:preview
```

将 `site/out/` 里的文件和目录一起发布到网站根目录。保留 `echo-docs/`、`guide/`、`markdown/`、`icons/` 和全部页面数据文件。

文档站的脚本和样式位于 `/echo-docs/_next/static/`。同域的 Platform 继续使用 `/_next/`。更新文档时请保留 Platform 的目录。

请用 `npm run docs:build` 完成导出。构建脚本会整理静态资源，并为每篇文档保留两种地址，例如 `/guide/getting-started/` 和 `/guide/getting-started.html`。静态服务器需支持 `index.html` 作为目录首页。

<sub>* 站点使用 Fumadocs 的 [Spacious 布局](https://www.fumadocs.dev/docs/ui/layouts/spacious)。升级时请保留 `fumadocs-ui` 指向 `@fumadocs/base-ui` 的别名，并将后者与 `fumadocs-core` 升到同一版本。</sub>
