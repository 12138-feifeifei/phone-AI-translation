(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;

  const FILTERS = [
    { id: "all", label: "全部" },
    { id: "recording", label: "原声录音" },
    { id: "transcript", label: "原语言记录" },
  ];

  views.history = function renderHistory(state) {
    const history = state.history;
    const filteredItems = history.items.filter(
      (item) => history.filter === "all" || item.type === history.filter
    );

    const filterButtons = FILTERS.map(
      (filter) => `
        <button
          class="segmented-button"
          type="button"
          aria-pressed="${history.filter === filter.id}"
          data-action="history-filter"
          data-filter="${filter.id}"
        >
          ${c.escapeHtml(filter.label)}
        </button>
      `
    ).join("");

    const cards = filteredItems
      .map((item) => {
        const isRecording = item.type === "recording";
        const description = isRecording
          ? "双方原声 · 不含 AI 翻译语音"
          : "双方各自原语言 · 不含翻译文本";
        const durationText = isRecording
          ? `时长 ${c.formatDuration(item.durationSec)}`
          : `${Array.isArray(item.turns) ? item.turns.length : 0} 个语轮`;

        return `
          <button
            class="history-card"
            type="button"
            data-action="open-history-detail"
            data-id="${c.escapeHtml(item.id)}"
          >
            <div class="history-card-head">
              <span class="badge ${isRecording ? "" : "teal"}">
                ${c.icon(isRecording ? "waveform" : "transcript")}
                ${c.escapeHtml(item.typeLabel)}
              </span>
              <span class="badge muted">${c.escapeHtml(item.moduleName)}</span>
            </div>
            <h2 class="history-title">${c.escapeHtml(item.title)}</h2>
            <p class="history-meta">
              ${c.escapeHtml(item.contactName)} · ${c.escapeHtml(c.formatDateTime(item.savedAt))}
            </p>
            <div class="history-foot">
              <span>${c.escapeHtml(description)} · ${c.escapeHtml(durationText)}</span>
              <span class="history-arrow" aria-hidden="true">
                <span>查看</span>
                ${c.icon("chevronRight")}
              </span>
            </div>
          </button>
        `;
      })
      .join("");

    let content = "";
    if (history.loading) {
      content = c.emptyState("正在加载历史记录", "Mock 服务正在返回当前账号的保存项。", "…");
    } else if (history.error) {
      content = `
        <div class="empty-state">
          <div class="empty-mark" aria-hidden="true">!</div>
          <h2>加载失败</h2>
          <p>${c.escapeHtml(history.error)}</p>
          <button class="button secondary retry-button" type="button" data-action="history-retry">
            重试
          </button>
        </div>
      `;
    } else if (!filteredItems.length) {
      content = c.emptyState(
        "暂无保存内容",
        history.filter === "all"
          ? "完成一次已接通通话并在结束页选择保存后，内容会出现在这里。"
          : "当前筛选类型下没有保存项。",
        "空"
      );
    } else {
      content = `<div class="history-list">${cards}</div>`;
    }

    return `
      <div class="screen history-screen">
        ${c.topBar({
          title: "历史记录",
          subtitle: "仅展示当前账号保存的内容",
          backAction: "back-home",
          backLabel: "首页",
          right: c.mockBadge("待接口确认"),
        })}
        <div class="screen-body">
          <div class="segmented three" role="group" aria-label="筛选历史记录类型">
            ${filterButtons}
          </div>

          <div class="language-strip">
            <span>共 ${history.items.length} 个保存项</span>
            <span>原声录音与文本记录独立归属</span>
          </div>

          <section class="section">
            ${content}
          </section>

          <div class="section">
            ${c.callout(
              "当前为 Mock 历史数据。保存项 ID、分页游标、播放鉴权、归属校验和删除回执均待接口确认。",
              "warning",
              "!"
            )}
          </div>
        </div>
      </div>
    `;
  };
})(globalThis);
