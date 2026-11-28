# 验证记录

日期：2026-11-28（Asia/Shanghai）
构建版本：0.1.22-local.1
基线：44fd13b

## 1. Node 回归测试

命令：

```
node --test scripts/markdown-links.test.mjs scripts/keyboard-shortcuts.test.mjs scripts/editor-search-highlight.test.mjs scripts/text-line-endings.test.mjs
```

结果：tests 23，pass 23，fail 0。

## 2. 前端构建

`pnpm run build`：成功（tsc -b + vite build，✓ built）。

## 3. UI 端到端验证（release EXE + WebView2 CDP）

1. 打开 CRLF 样例 `crlf-sample.md`，等待超过 500ms 防抖窗口：
   - `.unsaved-dot`：0
   - 状态栏：`已保存`
2. 源码视图搜索“内容”：
   - `.cm-searchMatch`：2 个，颜色 `rgb(255, 215, 0)`
   - 点击“下一个”后 `.cm-searchMatch-selected`：1 个，颜色 `rgb(255, 165, 0)`
   - 清空查询后 `.cm-searchMatch`：0
   - 关闭搜索面板后：面板不存在，`.cm-searchMatch`：0
3. 真实编辑验证：在源码视图输入 `X`：
   - `.unsaved-dot`：1
   - 状态栏：`未保存`
4. 样例文件内容恢复后 SHA-256：`601BACE41B6489758EDA39EC195EDA36A3E8BEA3DE03D2AEC28C41D64CE08FAE`

## 4. NSIS 安装包验证

静默安装到临时目录后包含：

- `orcha-writer.exe`
- `WebView2Loader.dll`
- `uninstall.exe`

执行 `uninstall.exe /S` 后临时目录已清理。

## 5. 源码改动（忽略行尾噪声）

```
 package.json                   |  2 +-
 src-tauri/Cargo.lock           |  2 +-
 src-tauri/Cargo.toml           |  2 +-
 src-tauri/tauri.conf.json      |  2 +-
 src/AppContext.tsx             |  9 ++++++---
 src/components/Editor.tsx      | 25 +++++++++++++++++++++----
 src/components/SearchPanel.tsx |  8 ++++++++
 7 files changed, 39 insertions(+), 11 deletions(-)
```

新增文件：

- `src/utils/editorSearchHighlight.ts`
- `src/utils/textLineEndings.ts`
- `scripts/editor-search-highlight.test.mjs`
- `scripts/text-line-endings.test.mjs`
- `src-tauri/tauri.local.conf.json`
