# 消息区加宽 (Wide chat column)

让 DSH（DeepSeek Harness）会话窗口的消息列近乎铺满中心栏，消除左右两侧大片空白。

## 效果

- 默认宽度被钉死为「中心栏 × 0.64，且不超过 920px」，窗口越宽两侧空白越多；本插件改为在中心栏内留 32px 边距（左右各 16px）铺满。
- 随窗口最大化、侧边栏开合自动缩放；输入框、消息正文、用户气泡同步跟随。
- 纯前端：仅注入一条全局 CSS，不注册主机服务、不加工具、无构建步骤、无网络请求。

## 安装

```sh
dsh plugin --profile web add github:shadowmoon23/dsh-plugins#path:/plugins/dsh-wide-chat
```

安装并启用后无需任何配置，直接生效。恢复默认宽度：在「插件」中停用本插件即可。

## 实现说明

- 在 `[data-conversation-content]` 元素上以 `!important` 重设 `--dsh-chat-content-width: calc(100% - 32px)`。
- 消息正文列、输入框（composer card）、用户气泡等均通过该 CSS 变量共享宽度轴，因此自动跟随。
- 铺满后左右拖拽把手因子宽度为负而自动隐藏。
- 不修改 DSH 安装目录（app.asar），升级后仍保留，可随时停用/卸载回退。

详细设计见 [docs/DETAIL.md](docs/DETAIL.md)。

## License

MIT