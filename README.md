# DeepSeek 网页摘要（本机版）

这是一个 Chrome Manifest V3 扩展。点击扩展图标后，它会提取当前网页正文，调用 DeepSeek API，然后将摘要作为卡片嵌入正文首个有效段落之前。卡片与正文文本容器对齐，占据正常页面高度，不会遮挡原文；标题栏右侧可展开或折叠摘要，默认展开。卡片还会自动识别当前网页的深浅背景；无法识别时则跟随浏览器或系统颜色模式。

> 本项目是独立开源项目，与 DeepSeek 及 Google/Chrome 没有隶属、授权或代表关系。

## 功能

- 点击扩展图标后才读取当前页面
- 识别主要正文并限制发送长度
- 调用用户自己的 DeepSeek API Key
- 将摘要嵌入正文顶部，不遮挡原文
- 摘要卡片可展开、折叠或关闭
- 自动适配网页深色/浅色背景
- 支持跟随网页语言、简体中文、繁體中文或 English

## 安装

1. 准备一个 DeepSeek API Key。
2. 在 Chrome 地址栏输入 `chrome://extensions`。
3. 打开右上角的“开发者模式”。
4. 点击“加载已解压的扩展程序”。
5. 选择整个 `deepseek-page-summarizer` 文件夹，不要只选某个文件。
6. 扩展会自动打开设置页；填写 API Key，点击“测试连接”。
7. 测试成功后保存，并将扩展固定到 Chrome 工具栏。

## 使用

1. 打开一个普通的 `http://` 或 `https://` 网页。
2. 等待页面主要内容加载完成。
3. 点击“DeepSeek 网页摘要”扩展图标。
4. 摘要会与正文对齐并嵌入正文顶部；点击右上角箭头可展开/折叠，点击 `×` 可关闭。
5. 再次点击扩展图标可重新生成摘要。

## 修改设置

在 Chrome 工具栏右键扩展图标，选择“选项”。可以修改：

- DeepSeek API Key
- 模型名称
- 摘要语言
- 发送给 API 的最大正文字符数

## 数据与安全

- API Key 保存在 `chrome.storage.local`，不在源码中。
- `chrome.storage.local` 不是专用的加密保险箱。这个扩展适合个人本机使用，不应将已填写 Key 的 Chrome 用户目录分享给他人。
- 只有在你主动点击扩展图标后，当前页面正文才会发送给 DeepSeek API。
- 不要在包含密码、支付信息、公司机密或个人隐私的页面上使用。

完整说明请阅读 [PRIVACY.md](PRIVACY.md)。

## 开发

项目不需要构建工具或第三方运行时依赖。修改源码后：

1. 打开 `chrome://extensions`。
2. 在“DeepSeek 网页摘要”扩展卡片上点击“重新加载”。
3. 刷新目标网页并重新测试。

发布前建议至少执行：

```bash
node --check service-worker.js
node --check options.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json', 'utf8'))"
```

## 许可证

本项目使用 [MIT License](LICENSE)。

## 已知限制

- Chrome 不允许普通扩展在 `chrome://` 页面、Chrome 网上应用店等受保护页面注入脚本。
- PDF、扫描图片、Canvas 应用和没有 DOM 文本的页面可能无法提取正文。
- 动态网页应在主要内容加载完成后再点击扩展。
- 超长页面只会发送设置中限定的前部分文本。

## 常见错误

- `401` / Authentication failed：API Key 无效或已失效。
- `402` / Insufficient balance：DeepSeek API 账户余额不足。
- Model not found：在设置页更换为账户当前可用的模型名。
- 请求超时：稍后重试，或降低“最大正文字符数”。
