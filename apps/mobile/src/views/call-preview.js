(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;

  views["call-preview"] = function renderCallPreview(state) {
    const call = state.callPreview;

    if (!call) {
      return `
        <div class="screen">
          ${c.topBar({
            title: "通话",
            backAction: "back-home",
            backLabel: "首页",
          })}
          <div class="screen-body">
            ${c.emptyState("没有进行中的通话", "请从首页重新进入场景准备页。", "!")}
          </div>
        </div>
      `;
    }

    const initials = call.contact.initials || call.contact.displayName.slice(0, 2);

    return `
      <div class="screen call-screen">
        <div class="call-top">
          <span class="context-chip call-context">
            ${c.escapeHtml(call.moduleName)} / ${c.escapeHtml(call.scenarioName)}
          </span>
          ${c.mockBadge("通话占位 · 成员 3 接入")}
        </div>

        <section class="call-hero">
          <div class="call-avatar" aria-hidden="true">${c.escapeHtml(initials)}</div>
          <h1 class="call-contact" id="page-title" tabindex="-1">
            ${c.escapeHtml(call.contact.displayName)}
          </h1>
          <p class="call-role">${c.escapeHtml(call.contact.role)} · 虚构演示联系人</p>
          <div class="call-status">
            <span class="call-status-dot" aria-hidden="true"></span>
            <span>已接通（Mock 占位）</span>
          </div>
        </section>

        <div class="call-body">
          <article class="direction-card">
            <p class="direction-label">我将听到</p>
            <p class="direction-value">${c.escapeHtml(call.localLanguage)} AI 译文</p>
            <p class="direction-state">
              <span class="pulse-dot" aria-hidden="true"></span>
              对方${c.escapeHtml(call.peerLanguage)}原声 → AI 转为${c.escapeHtml(
                call.localLanguage
              )}
            </p>
          </article>
          <article class="direction-card">
            <p class="direction-label">对方将听到</p>
            <p class="direction-value">${c.escapeHtml(call.peerLanguage)} AI 译文</p>
            <p class="direction-state">
              <span class="pulse-dot" aria-hidden="true"></span>
              我的${c.escapeHtml(call.localLanguage)}原声 → AI 转为${c.escapeHtml(
                call.peerLanguage
              )}
            </p>
          </article>
        </div>

        <p class="call-disclaimer">
          原声隔离规则：双方仅听到 AI 译文，不播放对方原声；翻译延迟或失败时也不回退原声。真实呼入/呼出、静音、暂停与音频路由由成员 3 的通话页接入，本页仅承接前端业务流。
        </p>

        <div class="call-actions">
          <button
            class="call-end-button"
            type="button"
            data-action="end-mock-call"
            aria-label="模拟挂断并进入保存页"
          >
            ${c.icon("phone", "call-end-icon")}
          </button>
          <p class="call-end-caption">模拟挂断并进入保存页</p>
        </div>
      </div>
    `;
  };
})(globalThis);
