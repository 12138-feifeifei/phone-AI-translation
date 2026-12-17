(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;
  const data = NS.mockData;

  views.home = function renderHome(state) {
    const user = state.auth.user;
    const moduleCards = data.modules
      .map((module) => {
        const availableCount = module.scenarios.filter((scenario) => scenario.available).length;
        return `
          <button
            class="module-card ${c.escapeHtml(module.tone)}"
            type="button"
            data-action="open-module"
            data-module="${c.escapeHtml(module.id)}"
          >
            <span class="module-glyph" aria-hidden="true">${c.moduleIcon(module.id)}</span>
            <span class="module-copy">
              <span class="module-name">${c.escapeHtml(module.name)}</span>
              <span class="module-tagline">${c.escapeHtml(module.tagline)}</span>
              <span class="module-meta">
                <span>${availableCount} 个可用场景</span>
                <span class="module-link-label">
                  进入
                  ${c.icon("chevronRight")}
                </span>
              </span>
            </span>
          </button>
        `;
      })
      .join("");

    return `
      <div class="screen home-screen">
        <header class="home-header">
          <div>
            <p class="eyebrow home-eyebrow">多模块入口</p>
            <h1 class="home-greeting" id="page-title" tabindex="-1">
              你好，${c.escapeHtml(user ? user.displayName : "用户")}
            </h1>
            <p class="home-subtitle">选择一项沟通任务，或直接发起通用翻译电话</p>
          </div>
          <button
            class="pill-button"
            type="button"
            data-action="open-history"
            aria-label="打开历史记录"
          >
            ${c.icon("history")}
            <span>历史</span>
          </button>
        </header>

        <div class="screen-body home-body">
          <div class="consent-strip">
            <span class="consent-dot" aria-hidden="true">✓</span>
            <span class="consent-copy">
              <span class="consent-primary">
                <span>已同意隐私条约</span>
                <span class="consent-version">${c.escapeHtml(state.privacy.version)}</span>
                ${c.pendingTag("待接口确认")}
              </span>
            </span>
          </div>

          <div class="module-grid">
            ${moduleCards}
          </div>

          <button class="generic-card" type="button" data-action="open-generic">
            <span class="module-glyph" aria-hidden="true">${c.icon("phone")}</span>
            <span class="generic-copy">
              <span class="generic-title">通用翻译电话</span>
              <span class="generic-desc">${c.escapeHtml(data.genericCall.description)}</span>
            </span>
            <span class="generic-arrow" aria-hidden="true">${c.icon("chevronRight")}</span>
          </button>

          <div class="language-strip">
            <span class="language-strip-label">${c.icon("globe")} 第一版语言范围</span>
            <span class="language-pair">中文 ⇄ 英语</span>
          </div>

          ${c.callout(
            "首页无单一优先用户。购物、旅游、学习及通用入口都使用同一套 AI 实时语音翻译核心。",
            "",
            "i"
          )}

          <div class="section home-reset">
            <button class="text-button" type="button" data-action="reset-demo">
              重置演示（回到隐私条约）
            </button>
          </div>
        </div>
      </div>
    `;
  };
})(globalThis);
