# 悦尚 ERP 统一组件库 · 纯静态演示站

这是悦尚智能 ERP（amazon-cockpit）统一组件库的**纯静态演示站**，无需后端，直接打开即可用。

## 三个入口

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 落地页 | `index.html` | 组件库能力总览 + 怎么接进 ERP |
| 组件演示 | `demo/index.html` | 19 章组件全览（按钮 / 表单 / 下拉 / 日期 / 表格 / 弹窗 / 提示 / 标签 / 图标 / 侧边栏 …），也是验收页 |
| 主题定制台 | `customizer.html` | 改主色、背景、文字、状态色、圆角、按钮高度、字体，左侧预览实时联动；可导出 `theme.json` / 复制主题 CSS |

> ⚠️ 本站是公网演示版，**不能直接写入你电脑上的 ERP**（浏览器禁止 https 页面访问本机 127.0.0.1）。要真正一键替换 ERP，请在本机双击 `一键替换ERP.bat`（或桌面「组件库主题定制台」），它会打开 `http://127.0.0.1:8399/customizer.html` 这个可写入的页面。

## 目录

```
index.html            落地页
demo/index.html       组件演示 + 说明书
customizer.html       主题定制台
yueshang-ui.css       全站样式唯一来源（设计令牌 + 19 章组件）
yueshang-theme.css    主题覆盖（定制台生成）
theme.json            主题数据
yueshang-ui.js        交互实现（SelPop / DatePick / TimePick / Toast / Modal / RowPick / PagerJump / ImgViewer / TabDrop / Empty）
icons.svg             37 个彩色渐变图标雪碧图
```

## 说明

- 本站由组件库仓库的 `tools/build-site.py` 从组件库源文件**自动生成**，请勿直接改这里的文件；要改请改组件库源，再重新构建上传。
- 组件库主仓（源码 + 工具 + 接入文档）为私有仓库 `LaneLee20/yueshang-erp-ui`。
- 版本：v1.3.2