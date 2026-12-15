# dsh-recent-workspace · 最近工作区置顶

让 DeepSeek Harness（DSH）侧栏的「排序方式 = 最近更新」在工作区分组视图下真正生效：工作区一有新的用户消息就自动置顶，改完即生效、无需重启。

## 为什么需要它

内置的「最近更新」只重排工作区**内部**的会话，工作区组的顺序始终是持久顺序，所以分组视图看起来没反应。本插件补上工作区组这一层的重排。

## 安装

```sh
dsh plugin --profile web add github:<owner>/dsh-recent-workspace
```

装好即用，无配置项。恢复原顺序：在「插件」中停用本插件。

## 特点

- 只认真人输入（与内置活动徽标同一判据），agent 自身消息不触发置顶。
- 已在顶部 / 只有一个工作区 / 游离会话：直接跳过，不写盘。
- Host-only：无界面、无工具、无 HTTP、不读写文件、不发网络请求。
- 不改 app.asar，可随时停用卸载。

详细说明见 [docs/DETAIL.md](docs/DETAIL.md)。

## License

MIT
