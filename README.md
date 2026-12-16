# fzf 独立开源作品集

这是 `fzf54122` 的静态开源作品集。首页保留捕获的 Stencil 页面版式与视觉风格，默认中文，可切换英文。九个产品入口直接跳转到各自独立部署的 GitHub Pages：`https://fzf54122.github.io/<仓库名>/`。根站点不生成或托管产品页面。

## 本地运行

```bash
npm ci
npm run dev
```

构建静态站点到 `dist/`：

```bash
npm run build
```

首页项目入口维护在 `src/products.json`。`scripts/finalize.mjs` 生成根站首页；模板、字体和海报渲染资源保存在 `reference-recreation/stencil/`。

`.github/workflows/pages.yml` 在 `main` 分支推送或手动触发后构建并发布 `dist/` 到 `https://fzf54122.github.io/`。各产品仓库独立持有页面源文件、资源与发布工作流；根站发布不会更新产品站点。

`npm run export:products` 用于维护者将独立产品页面源文件导出到相邻的 `product-sites/` 克隆目录；它不会部署站点。独立页面导出器使用 `src/product-locales.json` 与 `reference-recreation/omp/`。
