(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;
  const data = NS.mockData;

  views["generic-preset"] = function renderGenericPreset(state) {
    const draft = state.presetDraft;
    const contacts = data.genericCall.contactIds
      .map((contactId) => data.findContact(contactId))
      .filter((contact) => contact && contact.eligible);

    const options = contacts.map((contact) => ({
      value: contact.id,
      label: `${contact.displayName} · ${contact.role}`,
    }));

    const directions = data.directions
      .map((direction) => c.directionOption(direction, draft && draft.directionId))
      .join("");

    return `
      <div class="screen preset-screen">
        ${c.topBar({
          title: "通用翻译电话",
          subtitle: "无需选择场景",
          backAction: "back-home",
          backLabel: "首页",
          right: c.mockBadge("待接口确认"),
        })}
        <div class="screen-body with-sticky-footer">
          <div class="page-header preset-intro">
            <span class="context-chip">通用入口</span>
            <h2 class="page-title generic-preset-title">直接准备中英翻译通话</h2>
            <p class="page-description">
              不选择具体场景时，仍可使用完整的中文与英语双向实时语音翻译。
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
            <div class="direction-grid">${directions}</div>
          </section>

          <section class="section">
            <div class="section-heading">
              <h2 class="section-title">已注册 App 联系人</h2>
            </div>
            <div class="card padded flat">
              ${c.selectPicker({
                id: "generic-contact",
                label: "本次通话对象",
                options,
                selectedValue: state.selectedContactId,
                disabled: !contacts.length,
                emptyLabel: "暂无可用联系人",
                actionChange: "preset-contact",
              })}
              <div class="eligibility-note">
                <span aria-hidden="true">✓</span>
                <span>仅显示已注册并同意隐私条约的 App 联系人</span>
              </div>
            </div>
          </section>

          <div class="section">
            ${c.callout(
              "通用翻译电话不启用车险、签证或其他场景术语规则，也不声称具备场景专用能力。",
              "",
              "i"
            )}
          </div>

          <div class="section">
            ${c.callout(
              "联系人 ID、在线状态与呼叫资格校验结果均待接口确认。",
              "warning",
              "!"
            )}
          </div>
        </div>

        <div class="sticky-footer">
          <button
            class="button primary block"
            type="button"
            data-action="start-generic-call"
            ${state.selectedContactId ? "" : "disabled"}
          >
            开始模拟通话
          </button>
        </div>
      </div>
    `;
  };
})(globalThis);
