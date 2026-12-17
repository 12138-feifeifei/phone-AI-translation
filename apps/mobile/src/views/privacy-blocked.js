(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;

  views["privacy-blocked"] = function renderPrivacyBlocked() {
    return `
      <div class="screen">
        ${c.brandLockup()}
        <main class="blocked-wrap">
          <div class="blocked-content">
            <div class="blocked-mark" aria-hidden="true">${c.icon("blocked")}</div>
            <h1 class="page-title" id="page-title" tabindex="-1">已停止使用</h1>
            <p class="page-description">
              你拒绝了隐私条约。当前不会创建账号，也不能注册或使用电话翻译、首页和历史记录。
            </p>
            <div class="section">
              ${c.callout(
                "本 App 仅支持双方均已安装、注册并同意隐私条约的 App 内通话；拒绝后客户端与服务端都应阻断使用。",
                "danger",
                "!"
              )}
            </div>
            <button
              class="button primary block blocked-review-button"
              type="button"
              data-action="privacy-review"
            >
              重新查看隐私条约
            </button>
            <p class="small-note">除重新查看说明外，当前页面不提供任何进入 App 的入口。</p>
          </div>
        </main>
      </div>
    `;
  };
})(globalThis);
