(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;

  function renderRecording(detail) {
    return `
      <section class="detail-section">
        <div class="section-heading">
          <div>
            <h2 class="section-title">原声录音</h2>
            <p class="section-hint">只包含通话双方的原声，不包含 AI 翻译语音。</p>
          </div>
          <span class="badge">原声</span>
        </div>
        <div class="mock-player" data-mock-player>
          <div class="player-row">
            <button
              class="player-button"
              type="button"
              data-action="toggle-mock-player"
              aria-pressed="false"
              aria-label="播放或暂停 Mock 原声录音"
            >
              <span class="player-icon player-icon-play">${c.icon("play")}</span>
              <span class="player-icon player-icon-pause">${c.icon("pause")}</span>
            </button>
            <div class="player-main">
              <p class="player-title">双方原声录音（Mock 占位）</p>
              <p class="player-subtitle">中文（我）+ English（对方）</p>
            </div>
          </div>
          <div class="progress-wrap">
            <div class="progress-track" aria-hidden="true">
              <div class="progress-fill"></div>
            </div>
            <div class="progress-time">
              <span data-player-state>未播放</span>
              <span>${c.escapeHtml(c.formatDuration(detail.durationSec))}</span>
            </div>
          </div>
        </div>

        <div class="card soft padded facts-card">
          <div class="content-facts">
            <div class="content-fact">包含双方各自的原始语音</div>
            <div class="content-fact excluded">不包含 AI 翻译语音 / TTS</div>
            <div class="content-fact excluded">不包含按说话人合并成单一语言的混音</div>
          </div>
        </div>
        <p class="helper-text">
          当前仅模拟播放控件。真实音频文件地址、流媒体鉴权与缓存策略${c.pendingTag("待接口确认")}。
        </p>
      </section>
    `;
  }

  function renderTranscript(detail) {
    const turns = Array.isArray(detail.turns) ? detail.turns : [];
    const turnRows = turns
      .map((turn) => {
        const unavailableClass = turn.unavailable ? "unavailable" : "";
        const roleClass = turn.role === "peer" ? "peer" : "";
        return `
          <article class="turn ${roleClass} ${unavailableClass}">
            <div class="turn-head">
              <span class="turn-speaker">${c.escapeHtml(turn.speaker)}</span>
              <span class="badge ${turn.unavailable ? "amber" : "muted"}">
                ${c.escapeHtml(turn.language)}
                ${turn.unavailable ? " · 不可用" : ""}
              </span>
            </div>
            <p class="turn-text">${c.escapeHtml(turn.text)}</p>
          </article>
        `;
      })
      .join("");

    return `
      <section class="detail-section">
        <div class="section-heading">
          <div>
            <h2 class="section-title">原语言文本记录</h2>
            <p class="section-hint">按时间顺序保留双方各自原语言，不用翻译文本替换。</p>
          </div>
          <span class="badge teal">原语言</span>
        </div>
        <div class="transcript-list">
          ${turnRows || c.callout("没有可显示的文本语轮。", "warning", "!")}
        </div>
        <p class="helper-text">
          无法识别的语轮按原顺序标记为“内容不可用”，不会编造文本。真实转写置信度字段
          ${c.pendingTag("待接口确认")}。
        </p>
      </section>
    `;
  }

  views["history-detail"] = function renderHistoryDetail(state) {
    const history = state.history;
    const detail = history.detail;

    let body = "";
    if (history.loadingDetail) {
      body = c.emptyState("正在加载详情", "正在读取当前账号的保存项。", "…");
    } else if (history.error || !detail) {
      body = `
        <div class="empty-state">
          <div class="empty-mark" aria-hidden="true">!</div>
          <h2>无法打开保存项</h2>
          <p>${c.escapeHtml(history.error || "保存项不存在，可能已删除。")}</p>
          <button class="button secondary retry-button" type="button" data-action="back-history">
            返回历史
          </button>
        </div>
      `;
    } else {
      const isRecording = detail.type === "recording";
      body = `
        <div class="page-header detail-title">
          <span class="badge ${isRecording ? "" : "teal"}">${c.escapeHtml(detail.typeLabel)}</span>
          <h2 class="page-title">${c.escapeHtml(detail.title)}</h2>
          <p class="page-description">
            ${c.escapeHtml(detail.contentSummary || "")}
          </p>
        </div>

        <div class="meta-card">
          <div class="kv-list">
            ${c.kvRow("模块 / 场景", `${detail.moduleName} / ${detail.scenarioName}`)}
            ${c.kvRow("通话对象", detail.contactName)}
            ${c.kvRow("通话时长", c.formatDuration(detail.durationSec), true)}
            ${c.kvRow("通话时间", c.formatDateTime(detail.startedAt), true)}
            ${c.kvRow("保存时间", c.formatDateTime(detail.savedAt), true)}
            ${c.kvRow("保存项 ID", detail.id, true)}
            ${c.kvRow(
              "归属账号",
              state.auth.user ? state.auth.user.displayName : "当前账号",
              true
            )}
          </div>
        </div>

        ${isRecording ? renderRecording(detail) : renderTranscript(detail)}

        <div class="danger-zone">
          <button class="button danger block" type="button" data-action="request-delete-history">
            ${c.icon("trash")}
            删除此保存项
          </button>
          <p class="helper-text center-note">
            删除后当前账号无法再访问；失败时保留项目并允许重试。
          </p>
        </div>
      `;
    }

    return `
      <div class="screen detail-screen">
        ${c.topBar({
          title: "内容详情",
          subtitle: "原声录音与原语言记录",
          backAction: "back-history",
          backLabel: "历史",
          right: c.mockBadge("待接口确认"),
        })}
        <div class="screen-body">
          ${body}
        </div>
      </div>
    `;
  };
})(globalThis);
