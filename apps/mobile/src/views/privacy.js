(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;

  views.privacy = function renderPrivacy(state) {
    const points = [
      {
        title: "AI 实时处理，对方听不到你的原声",
        text: "你的原声只进入受信任的 AI 处理链路。对方侧只播放 AI 合成译文，翻译中或翻译失败都不会回退播放原声。",
      },
      {
        title: "通话后由你分别决定保存什么",
        text: "原声录音与原语言文本记录是两个独立选项，不会互相绑定；不保存的项目会清理临时缓冲。",
      },
      {
        title: "两种保存内容的定义不同",
        text: "原声录音只包含双方原声，不包含翻译语音；文本记录只包含双方各自原语言，不包含翻译文本。",
      },
      {
        title: "第一版仅支持中文与英语",
        text: "中英双向实时语音翻译是核心能力；英语作为统一语言处理，不提供地区变体选项。",
      },
      {
        title: "纯 AI 链路，无人工兜底",
        text: "不提供人工代打、人工监听或人工同传。识别、翻译或语音合成失败时会明确提示降级。",
      },
    ];

    return `
      <div class="screen">
        ${c.brandLockup()}
        <section class="privacy-hero">
          <div class="privacy-hero-symbol" aria-hidden="true">${c.icon("shield")}</div>
          <p class="eyebrow">注册前必须完成</p>
          <h1 class="page-title" id="page-title" tabindex="-1">隐私与 AI 处理说明</h1>
          <p class="page-description">
            请先了解通话原声、AI 译文和可选保存内容如何处理，再决定是否继续。
          </p>
        </section>
        <div class="screen-body with-sticky-footer">
          <div class="privacy-summary">
            ${points
              .map(
                (point, index) => `
                  <article class="privacy-point">
                    <span class="privacy-point-index" aria-hidden="true">${index + 1}</span>
                    <div>
                      <h3>${c.escapeHtml(point.title)}</h3>
                      <p>${c.escapeHtml(point.text)}</p>
                    </div>
                  </article>
                `
              )
              .join("")}
          </div>

          <div class="section">
            ${c.callout(
              `同意后将进入注册，并把隐私条约版本与同意时间绑定到账号。当前版本为 <strong>${c.escapeHtml(
                state.privacy.version
              )}</strong>，版本号与字段均${c.pendingTag("待接口确认")}。`,
              "warning",
              "!"
            )}
          </div>

          <details class="section card padded disclosure">
            <summary class="disclosure-summary">
              <span>查看数据处理与删除说明</span>
              <span class="disclosure-chevron" aria-hidden="true">${c.icon("chevronDown")}</span>
            </summary>
            <p class="helper-text disclosure-copy">
              为支持通话结束后选择是否保存，系统可在通话中及结束后短时间对原声和原语言转写进行加密临时缓冲。
              用户确认后，未选择的内容会清除；已保存内容归属于执行保存的当前账号，可在历史页查看并删除。
            </p>
            <p class="helper-text">
              本页面为比赛原型说明，不连接真实账号或真实通话数据。真实隐私文本、第三方服务类别与保存期限待接口和法务确认。
            </p>
          </details>
        </div>
        <div class="sticky-footer">
          <button class="button primary block" type="button" data-action="privacy-accept">
            同意并继续注册
          </button>
          <button class="button secondary block" type="button" data-action="privacy-decline">
            不同意并退出
          </button>
        </div>
      </div>
    `;
  };
})(globalThis);
