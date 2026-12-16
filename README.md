# dsh-plugins

DeepSeek Harness（DSH）社区插件合集，维护者：[@shadowmoon23](https://github.com/shadowmoon23)。

| 插件 | 作用 | 状态 |
|---|---|---|
| [dsh-recent-workspace](plugins/dsh-recent-workspace/) | 最近工作区置顶：侧栏「最近更新」在工作区分组视图下真正重排 | ✅ 可安装 |
| [dsh-wide-chat](plugins/dsh-wide-chat/) | 消息区加宽：会话消息列铺满中心栏（仅留 32px 边距） | ✅ 可安装 |

## 安装

```sh
dsh plugin --profile web add github:shadowmoon23/dsh-plugins#path:/plugins/dsh-recent-workspace
```

> 子目录插件用 `#path:/plugins/<名>` 语法安装（与市场目录里的安装命令一致）。

## 约定

- 每个插件是独立子目录，自带 `package.json`（声明 `dsh.bundle.patch`）、`cordis.patch.yml`、`locale/`、`docs/`。
- 纯本地/最小依赖：不读凭据、不改 app.asar、可随时停用卸载。
- MIT License。

## 安装 dsh-wide-chat

```sh
dsh plugin --profile web add github:shadowmoon23/dsh-plugins#path:/plugins/dsh-wide-chat
```