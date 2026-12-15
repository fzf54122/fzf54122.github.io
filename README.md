# @Time    : 2026/12/15 15:18
# @Author  : fzf
# @FileName: README.md
# @Software: 野火实验室官网

# 野火实验室

野火起于微末；每一团小小的火种，都能照亮一点真实的问题。这个 Vite 静态站点展示 `fzf54122` 可公开访问的九个开源项目：产品总览与星火动效、直达并可分享的独立产品页面、项目代码与安装/发行版入口。

## 本地运行

```bash
npm ci
npm run dev
```

生产产物：`npm run build`（生成 `dist/`）。本项目独立锁定 Vite 8.4.3；产品文案与真实仓库 URL 集中维护在 `src/products.json`。

## 产品页面与发布

各项目入口位于 `src/products.json`，各入口均支持独立访问、社交分享元数据、返回作品集、相邻项目推荐及 GitHub/Release 下载链接。通过 GitHub Actions 将根目录网页发布到 `fzf54122.github.io`；当前 GitHub Pages 根站点仓库不存在，因此在确切核实账户与仓库权限后才能首次发布主页。

产品型 GitHub Pages 将继续沿用现有 `fzf54122.github.io/<repo>/` 地址：在各仓库仅修改公开官网文件、`.nojekyll` 和 Pages 工作流，保留原有产品源码、贡献文档、其他自动化与用户未提交变更。官网根主页仅当具有写权限的账号实际提交且观察到仓库文件完成合并后才能发布。
