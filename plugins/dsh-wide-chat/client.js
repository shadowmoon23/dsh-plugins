/**
 * dsh-wide-chat · 客户端入口（纯前端）。
 *
 * 注册方式：通过 DSH 的 __ModuleLoader__ 暴露一个 factory，声明只依赖 slots 服务；
 * 不引入 @deepseek-ai/* 运行时包，也不依赖构建步骤，浏览器直接加载。
 *
 * 挂载/卸载：apply 里用 ctx.effect 注入 <style data-plugin="dsh-wide-chat">，
 * 停用或卸载插件时 effect 的清理函数会把该 style 节点移除，界面立即恢复默认宽度。
 */
window.__ModuleLoader__.load({
  id: 'dsh-wide-chat',
  factory() {
    const PLUGIN_ID = 'dsh-wide-chat';

    // 覆盖 Conversation 主消息列（.body）的宽度轴变量，让它近乎铺满中心栏。
    // `!important` 压过 .body 里的 `var(--dsh-chat-user-width, clamp(...))`，
    // 既铺满又绕开拖动把手写入的 --dsh-chat-user-width 偏好链。
    // 输入框（--dsh-composer-card-max-width = 该值 + 32px）、消息正文（.column）、
    // 用户气泡（.userStack 约 0.702 倍）等后代均跟随此变量自动缩放。
    const CSS = `
[data-conversation-content] {
  --dsh-chat-content-width: calc(100% - 32px) !important;
}
`;

    return {
      // 只用到 slots 一个服务，避免多余依赖导致加载顺序问题。
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style');
          style.dataset.plugin = PLUGIN_ID;
          style.textContent = CSS;
          document.head.append(style);
          return () => {
            style.remove();
          };
        }, 'dsh-wide-chat stylesheet');
      },
    };
  },
});
