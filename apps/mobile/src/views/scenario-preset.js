(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;
  const data = NS.mockData;

  function renderDirections(selectedDirectionId) {
    return data.directions
      .map((direction) => c.directionOption(direction, selectedDirectionId))
      .join("");
  }

  views["scenario-preset"] = function renderScenarioPreset(state) {
    const context = data.findScenario(state.selectedScenarioId);
    const draft = state.presetDraft;

    if (!context || !draft) {
      return `
        <div class="screen">
          ${c.topBar({
            title: "场景预设",
            backAction: "back-home",
            backLabel: "首页",
          })}
          <div class="screen-body">
            ${c.emptyState("预设未加载", "请返回场景列表重新进入。", "!")}
          </div>
        </div>
      `;
    }

    const { module, scenario } = context;
    const preset = scenario.preset;
    const eligibleContacts = scenario.contactIds
      .map((contactId) => data.findContact(contactId))
      .filter((contact) => contact && contact.eligible);

    const contactOptions = eligibleContacts.map((contact) => ({
      value: contact.id,
      label: `${contact.displayName} · ${contact.role}`,
    }));

    const termRows = draft.terms
      .map(
        (term, index) => `
          <div class="editable-row">
            <div class="editable-row-head">
              <span class="row-index">术语 ${String(index + 1).padStart(2, "0")}</span>
              <button
                class="remove-button"
                type="button"
                data-action="remove-preset-term"
                data-id="${c.escapeHtml(term.id)}"
                aria-label="删除术语 ${index + 1}"
              >
                ${c.icon("trash")}
                <span>删除</span>
              </button>
            </div>
            <div class="term-fields">
              <input
                class="input compact"
                type="text"
                value="${c.escapeHtml(term.zh)}"
                placeholder="中文术语"
                aria-label="术语 ${index + 1} 中文"
                data-preset-term
                data-id="${c.escapeHtml(term.id)}"
                data-field="zh"
              />
              <input
                class="input compact"
                type="text"
                value="${c.escapeHtml(term.en)}"
                placeholder="English term"
                aria-label="术语 ${index + 1} English"
                data-preset-term
                data-id="${c.escapeHtml(term.id)}"
                data-field="en"
              />
              <input
                class="input compact preferred"
                type="text"
                value="${c.escapeHtml(term.preferred)}"
                placeholder="推荐表达或关键值"
                aria-label="术语 ${index + 1} 推荐表达"
                data-preset-term
                data-id="${c.escapeHtml(term.id)}"
                data-field="preferred"
              />
            </div>
          </div>
        `
      )
      .join("");

    const keyInfoRows = draft.keyInfo
      .map(
        (info, index) => `
          <div class="editable-row">
            <div class="editable-row-head">
              <span class="row-index">关键信息 ${String(index + 1).padStart(2, "0")}</span>
              <button
                class="remove-button"
                type="button"
                data-action="remove-preset-key-info"
                data-id="${c.escapeHtml(info.id)}"
                aria-label="删除关键信息 ${index + 1}"
              >
                ${c.icon("trash")}
                <span>删除</span>
              </button>
            </div>
            <div class="input-group">
              <input
                class="input compact"
                type="text"
                value="${c.escapeHtml(info.label)}"
                placeholder="信息名称"
                aria-label="关键信息 ${index + 1} 名称"
                data-preset-key-info
                data-id="${c.escapeHtml(info.id)}"
                data-field="label"
              />
              <input
                class="input compact"
                type="text"
                value="${c.escapeHtml(info.value)}"
                placeholder="信息内容"
                aria-label="关键信息 ${index + 1} 内容"
                data-preset-key-info
                data-id="${c.escapeHtml(info.id)}"
                data-field="value"
              />
            </div>
          </div>
        `
      )
      .join("");

    const criticalChips = (preset.criticalCategories || [])
      .map((item) => `<span class="chip">${c.escapeHtml(item)}</span>`)
      .join("");
    const expressionChips = (preset.quickExpressions || [])
      .map((item) => `<span class="chip">${c.escapeHtml(item)}</span>`)
      .join("");

    const canStart = Boolean(state.selectedContactId) && !state.presetSaving;

    return `
      <div class="screen preset-screen">
        ${c.topBar({
          title: scenario.name,
          subtitle: `${module.name} · 场景预设`,
          backAction: "back-module",
          backLabel: module.name,
          right: c.mockBadge("待接口确认"),
        })}
        <div class="screen-body with-sticky-footer">
          <div class="page-header preset-intro">
            <span class="context-chip">${c.escapeHtml(module.name)} / ${c.escapeHtml(
              scenario.name
            )}</span>
            <p class="page-description">
              通话前查看并调整适用参数。预设辅助沟通，不替代 AI 实时语音翻译。
            </p>
          </div>

          <section class="section">
            <div class="section-heading">
              <div>
                <h2 class="section-title">语言方向</h2>
                <p class="section-hint">第一版仅支持中文与英语；英语作为统一语言处理。</p>
              </div>
              <span class="badge">中文 ⇄ 英语</span>
            </div>
            <div class="direction-grid">
              ${renderDirections(draft.directionId)}
            </div>
          </section>

          <section class="section">
            <div class="section-heading">
              <div>
                <h2 class="section-title">已注册 App 联系人</h2>
                <p class="section-hint">仅允许已安装、已注册并同意隐私条约的账号。</p>
              </div>
            </div>
            <div class="card padded flat">
              ${c.selectPicker({
                id: "scenario-contact",
                label: "本次通话对象",
                options: contactOptions,
                selectedValue: state.selectedContactId,
                disabled: !eligibleContacts.length,
                emptyLabel: "暂无可用联系人",
                actionChange: "preset-contact",
              })}
              <div class="eligibility-note">
                <span aria-hidden="true">✓</span>
                <span>已注册且隐私同意状态有效</span>
              </div>
            </div>
          </section>

          <section class="section">
            <div class="section-heading">
              <div>
                <h2 class="section-title">术语</h2>
                <p class="section-hint">可直接修改中英术语与推荐表达，或增删条目。</p>
              </div>
              <span class="badge teal">可编辑</span>
            </div>
            <div class="editable-list">
              ${termRows || c.callout("当前没有术语，可点击下方按钮添加。", "", "i")}
            </div>
            <button class="add-row-button" type="button" data-action="add-preset-term">
              ${c.icon("plus")}
              <span>添加术语</span>
            </button>
          </section>

          <section class="section">
            <div class="section-heading">
              <div>
                <h2 class="section-title">关键信息</h2>
                <p class="section-hint">金额、日期、车型等重点值在通话中应再次核对。</p>
              </div>
              <span class="badge teal">可编辑</span>
            </div>
            <div class="editable-list">
              ${keyInfoRows || c.callout("当前没有关键信息，可点击下方按钮添加。", "", "i")}
            </div>
            <button class="add-row-button" type="button" data-action="add-preset-key-info">
              ${c.icon("plus")}
              <span>添加关键信息</span>
            </button>
          </section>

          <section class="section">
            <div class="section-heading">
              <h2 class="section-title">需重点核对的信息类别</h2>
            </div>
            <div class="chip-list">${criticalChips}</div>
          </section>

          <section class="section">
            <div class="section-heading">
              <h2 class="section-title">快捷表达参考</h2>
            </div>
            <div class="chip-list">${expressionChips}</div>
          </section>

          ${
            preset.planningNote
              ? `<div class="section">${c.callout(
                  c.escapeHtml(preset.planningNote),
                  scenario.id === "travel-visa" ? "warning" : "",
                  scenario.id === "travel-visa" ? "!" : "i"
                )}</div>`
              : ""
          }

          <div class="section">
            ${c.callout(
              `预设 ID、版本号与保存结果字段均${c.pendingTag(
                "待接口确认"
              )}。本页不会暴露英语地区变体，也不会启用粤语或其他未开放语言。`,
              "warning",
              "!"
            )}
          </div>
        </div>

        <div class="sticky-footer">
          <div class="button-row">
            <button
              class="button secondary"
              type="button"
              data-action="save-preset"
              ${state.presetSaving ? "disabled" : ""}
            >
              保存预设
            </button>
            <button
              class="button primary"
              type="button"
              data-action="start-scenario-call"
              ${canStart ? "" : "disabled"}
            >
              ${state.presetSaving ? "处理中…" : "开始模拟通话"}
            </button>
          </div>
        </div>
      </div>
    `;
  };
})(globalThis);
