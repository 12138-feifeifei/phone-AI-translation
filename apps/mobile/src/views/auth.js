(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;

  views.auth = function renderAuth(state) {
    const isRegister = state.auth.mode === "register";
    const loading = state.auth.loading;

    return `
      <div class="screen auth-screen">
        ${c.brandLockup()}
        <div class="screen-body">
          <div class="page-header">
            <p class="eyebrow">${isRegister ? "完成注册前置门禁" : "返回已有账号"}</p>
            <h1 class="page-title" id="page-title" tabindex="-1">${
              isRegister ? "创建账号" : "欢迎回来"
            }</h1>
            <p class="page-description">
              ${
                isRegister
                  ? "你已同意隐私条约。完成注册后进入多模块首页。"
                  : "登录后继续使用中英双向实时语音翻译。"
              }
            </p>
          </div>

          <div class="consent-strip">
            <span class="consent-dot" aria-hidden="true">✓</span>
            <span class="consent-copy">
              <span class="consent-primary">
                <span>已同意隐私条约</span>
                <span class="consent-version">${c.escapeHtml(state.privacy.version)}</span>
              </span>
              <span class="consent-meta">
                <span>${c.escapeHtml(c.formatDateTime(state.privacy.acceptedAt))}</span>
                ${c.pendingTag("待接口确认")}
              </span>
            </span>
          </div>

          <div class="auth-tabs" role="tablist" aria-label="注册或登录">
            <button
              class="segmented-button"
              type="button"
              role="tab"
              aria-selected="${isRegister}"
              data-action="auth-mode"
              data-mode="register"
            >
              注册
            </button>
            <button
              class="segmented-button"
              type="button"
              role="tab"
              aria-selected="${!isRegister}"
              data-action="auth-mode"
              data-mode="login"
            >
              登录
            </button>
          </div>

          <form class="section auth-form card" data-form="auth" novalidate>
            ${
              isRegister
                ? `
                  <label class="field">
                    <span class="field-label">昵称</span>
                    <input
                      class="input"
                      name="displayName"
                      type="text"
                      autocomplete="nickname"
                      placeholder="例如：林晨"
                      ${loading ? "disabled" : ""}
                    />
                  </label>
                `
                : ""
            }
            <label class="field">
              <span class="field-label">手机号或邮箱</span>
              <input
                class="input"
                name="account"
                type="text"
                inputmode="email"
                autocomplete="username"
                placeholder="demo@example.test"
                ${loading ? "disabled" : ""}
              />
            </label>
            <label class="field">
              <span class="field-label">密码</span>
              <input
                class="input"
                name="password"
                type="password"
                autocomplete="${isRegister ? "new-password" : "current-password"}"
                placeholder="至少 6 位"
                ${loading ? "disabled" : ""}
              />
            </label>

            ${
              isRegister
                ? `
                  <div class="demo-fill-row">
                    <button
                      class="text-button"
                      type="button"
                      data-action="auth-fill-demo"
                      ${loading ? "disabled" : ""}
                    >
                      填入演示信息
                    </button>
                  </div>
                `
                : ""
            }

            ${
              state.auth.error
                ? `<p class="error-text" role="alert">${c.escapeHtml(state.auth.error)}</p>`
                : ""
            }

            <button
              class="button primary block auth-submit"
              type="submit"
              ${loading ? "disabled" : ""}
            >
              ${
                loading
                  ? "Mock 处理中…"
                  : isRegister
                    ? "注册并进入首页"
                    : "登录并进入首页"
              }
            </button>
          </form>

          <div class="section">
            ${c.callout(
              "此原型不连接真实账号服务，也不会保存或发送真实密码。账号 ID、会话结构、同意记录 ID 与校验规则均待接口确认。",
              "",
              "i"
            )}
          </div>

          <button class="text-button section privacy-back-link" type="button" data-action="privacy-review">
            ${c.icon("chevronLeft")}
            <span>返回查看隐私条约</span>
          </button>
        </div>
      </div>
    `;
  };
})(globalThis);
