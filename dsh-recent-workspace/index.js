// dsh-recent-workspace：把「排序方式 = 最近更新」真正应用到工作区组一级。
//
// 背景（已实测确认）：
//  内置 client 的「最近更新」（orderBy=updated）只重排每个工作区内部的会话，
//  工作区组本身永远保持 workspaceRegistry 的持久顺序（新建工作区前插、其余不动），
//  从不按最新会话活动排序 —— 这就是用户选了「最近更新」却在 workspace-tree
//  分组下看不到工作区重排的根本原因（dsh-client-ui-workspace/lib/client.js
//  orderByRecency 仅作用于 orderedWorkspaces 的组内成员，组顺序来自服务端 order）。
//
// 方案：Host-only 插件，不碰 app.asar、不做客户端重实现。
//  监听 session/event 的用户消息（与内置 api-session/activity 同一判定：
//  event.type==="user/message" && data.source.kind==="user"），
//  把该会话所属工作区 insertBefore 到 workspaceRegistry 顺序顶部。
//  workspace 控制器 feed 监听 domain/changed → 向已连接客户端推送 order 帧 →
//  侧栏经 installOrder 实时重排（无需重启）。
//
// 边界与取舍（维护前先读这一段）：
//  - 只认「真人输入」：agent 自己产生的消息、工具调用、系统事件一律不算活动，
//    否则 agent 跑一个长任务就会把无关工作区顶上来。
//  - 只有一个工作区、或该工作区已在最上时直接返回，不写盘（避免无谓 IO）。
//  - 会话不属于任何工作区（游离会话）时静默跳过，不报错。
//  - 失败只记 warn，不向会话抛错：侧栏排序坏掉也不该影响对话本身。
//
// 依赖：workspaceRegistry 服务（@deepseek-ai/dsh-workspace, super(ctx,"workspaceRegistry")）：
//  - list(): WorkspaceEntity[] 按 durable 顺序；实体的 sessionIds 为 getter
//  - insertBefore(id, beforeId?): DOM-insertBefore 语义（无锚=append）, 返回新顺序

/** 只注入 workspaceRegistry：本插件不发 HTTP、不加工具、不读文件。 */
export const inject = ['workspaceRegistry'];

/**
 * 判定一条会话事件是否代表「真人发起的输入」。
 *
 * 与内置 api-session/activity 用同一套判据，保证侧栏「最近更新」徽标与
 * 本插件的置顶行为不会各说各话。
 *
 * @param {any} event session/event 事件对象
 * @returns {boolean} 是用户消息返回 true
 */
const isUserPrompt = (event) =>
  event &&
  event.type === 'user/message' &&
  event.data &&
  event.data.source &&
  event.data.source.kind === 'user';

/**
 * 插件入口。
 *
 * 注意：不返回 disposer —— 只挂一个 ctx.on 监听，插件卸载时由 Cordis 自动解除，
 * 内存里不会残留链式 Promise 之外的状态（chain 本身是一次性局部变量）。
 *
 * @param {any} ctx Cordis 上下文
 */
export function apply(ctx) {
  // 串行化：insertBefore 内部 enqueueOperation 本身串行，但这里避免
  // 同一事件流里 list() 快照交错导致的目标错位。
  let chain = Promise.resolve();

  /**
   * 把指定会话所属的工作区挪到顺序顶部。
   *
   * 幂等：已在顶部时直接返回；找不到归属时静默返回。
   * @param {string} sessionId 会话 id
   * @returns {Promise<void>}
   */
  const floatToTop = async (sessionId) => {
    const registry = ctx.workspaceRegistry;
    const workspaces = registry.list();
    if (workspaces.length < 2) return;
    const owner = workspaces.find((ws) => (ws.sessionIds ?? []).includes(sessionId));
    if (!owner) return;
    const top = workspaces[0];
    if (!top || top.id === owner.id) return; // 已在最上，跳过无谓写盘
    const newOrder = await registry.insertBefore(owner.id, top.id);
    ctx.logger.info(
      `[dsh-recent-workspace] floated ${owner.title ?? owner.id} to top (sessions=${newOrder.length})`
    );
  };

  ctx.on('session/event', (session, event) => {
    if (!isUserPrompt(event)) return;
    const sessionId = session && session.id;
    if (typeof sessionId !== 'string' || sessionId === '') return;
    chain = chain
      .then(() => floatToTop(sessionId))
      .catch((error) => {
        ctx.logger.warn(`[dsh-recent-workspace] float failed: ${error && error.message ? error.message : error}`);
      });
  });
}
