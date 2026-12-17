(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;
  const data = NS.mockData;

  views.module = function renderModule(state) {
    const module = data.findModule(state.selectedModuleId);

    if (!module) {
      return `
        <div class="screen">
          ${c.topBar({
            title: "模块",
            backAction: "back-home",
            backLabel: "首页",
          })}
          <div class="screen-body">
            ${c.emptyState("未找到模块", "请返回首页重新选择。", "?")}
          </div>
        </div>
      `;
    }

    const scenarioCards = module.scenarios
      .map((scenario) => {
        const tags = `
          <span class="badge ${scenario.featured ? "teal" : scenario.available ? "" : "muted"}">
            ${c.escapeHtml(scenario.badge || (scenario.available ? "中英路径" : "后续规划"))}
          </span>
          <span class="badge">中文 ⇄ 英语</span>
        `;

        return `
          <button
            class="scenario-card${scenario.featured ? " is-featured" : ""}${
              scenario.available ? "" : " is-planned"
            }"
            type="button"
            ${scenario.available ? `data-action="open-scenario" data-scenario="${c.escapeHtml(scenario.id)}"` : "disabled"}
          >
            <div class="scenario-card-top">
              <span class="scenario-icon" aria-hidden="true">${c.scenarioIcon(scenario.id)}</span>
              <div class="scenario-copy">
                <h2 class="scenario-name">${c.escapeHtml(scenario.name)}</h2>
                <p class="scenario-summary">${c.escapeHtml(scenario.summary)}</p>
              </div>
            </div>
            <div class="scenario-tags">${tags}</div>
            <div class="scenario-footer">
              <span>${
                scenario.note
                  ? c.escapeHtml(scenario.note)
                  : scenario.available
                    ? "查看并编辑场景预设"
                    : "暂不可用"
              }</span>
              <span class="scenario-footer-action">
                ${scenario.available ? "进入" : "规划中"}
                ${
                  scenario.available
                    ? c.icon("chevronRight")
                    : c.icon("lock")
                }
              </span>
            </div>
          </button>
        `;
      })
      .join("");

    return `
      <div class="screen module-screen">
        ${c.topBar({
          title: module.name,
          subtitle: "选择具体场景",
          backAction: "back-home",
          backLabel: "首页",
          right: c.mockBadge("待接口确认"),
        })}
        <section class="module-hero">
          <span class="context-chip">
            ${c.moduleIcon(module.id)}
            <span>${c.escapeHtml(module.name)}</span>
          </span>
          <h2 class="page-title">${c.escapeHtml(module.tagline)}</h2>
          <p class="page-description">
            选择场景后可在通话前查看并编辑中英方向、术语和关键信息。
          </p>
        </section>
        <div class="screen-body">
          <div class="scenario-list">
            ${scenarioCards}
          </div>
          <div class="section">
            ${c.callout(
              "所有可用场景的第一版语言范围均为中文与英语。英语作为统一语言处理，不显示地区变体选项。",
              "",
              "i"
            )}
          </div>
          ${
            module.id === "travel"
              ? `
                <div class="section">
                  <button
                    class="button secondary block"
                    type="button"
                    disabled
                    aria-describedby="cantonese-plan-note"
                  >
                    ${c.icon("lock")}
                    粤语电调（后续规划，第一版不可用）
                  </button>
                  <p class="helper-text" id="cantonese-plan-note">
                    规划保留外语或粤语电调能力；第一版不把粤语计入可用范围或验收。
                  </p>
                </div>
              `
              : ""
          }
        </div>
      </div>
    `;
  };
})(globalThis);
