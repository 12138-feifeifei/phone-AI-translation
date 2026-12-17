(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});
  const c = views.components;

  views["call-end"] = function renderCallEnd(state) {
    const postCall = state.postCall;

    if (!postCall) {
      return `
        <div class="screen">
          ${c.topBar({
            title: "通话结束",
            backAction: "back-home",
            backLabel: "首页",
          })}
          <div class="screen-body">
            ${c.emptyState("没有待处理的通话", "未接通或已清理的通话不会产生保存项。", "i")}
          </div>
        </div>
      `;
    }

    const call = postCall.call;
    const selections = postCall.selections;
    const result = postCall.result;
    const disabled = postCall.saving || postCall.finalized;
    const neitherSelected = !selections.saveRecording && !selections.saveTranscript;

    let resultBlock = "";
    if (postCall.finalized && result) {
      const recordingStatus = result.saved.recording
        ? "已保存原声录音（仅双方原声）"
        : "原声录音临时缓冲已清除";
      const transcriptStatus = result.saved.transcript
        ? "已保存原语言文本记录"
        : "文本临时缓冲已清除";

      resultBlock = `
        <section class="section">
          <div class="card padded result-card">
            <div class="section-heading">
              <div>
                <h2 class="section-title">处理完成</h2>
                <p class="section-hint">
                  ${
                    result.savedIds.length
                      ? `本次生成 ${result.savedIds.length} 个保存项。`
                      : "本次未保存任何内容，临时缓冲已清除。"
                  }
                </p>
              </div>
              <span class="badge teal">${c.icon("check")} Mock 成功</span>
            </div>
            <div class="result-list">
              <div class="result-row">
                <span>${c.escapeHtml(recordingStatus)}</span>
                <strong>${result.saved.recording ? "原声" : "已清理"}</strong>
              </div>
              <div class="result-row">
                <span>${c.escapeHtml(transcriptStatus)}</span>
                <strong>${result.saved.transcript ? "原语言" : "已清理"}</strong>
              </div>
            </div>
            <p class="small-note">
              保存项 ID、临时缓冲清理回执与归属校验字段均${c.pendingTag("待接口确认")}。
            </p>
          </div>
        </section>
      `;
    }

    return `
      <div class="screen call-end-screen">
        ${c.topBar({
          title: "通话结束",
          subtitle: "选择要保留的内容",
          right: c.mockBadge("待接口确认"),
        })}
        <div class="screen-body">
          <section class="summary-card">
            <span class="badge summary-badge">
              ${c.escapeHtml(call.moduleName)} / ${c.escapeHtml(call.scenarioName)}
            </span>
            <p class="summary-scenario">${c.escapeHtml(call.scenarioName)}</p>
            <p class="summary-contact">${c.escapeHtml(call.contact.displayName)} · 已接通后结束</p>
            <div class="summary-stats">
              <div class="summary-stat">
                <span class="summary-stat-label">通话时长</span>
                <span class="summary-stat-value">${c.escapeHtml(
                  c.formatDuration(call.durationSec)
                )}</span>
              </div>
              <div class="summary-stat">
                <span class="summary-stat-label">语言方向</span>
                <span class="summary-stat-value">${c.escapeHtml(call.localLanguage)} ⇄ ${c.escapeHtml(
                  call.peerLanguage
                )}</span>
              </div>
            </div>
          </section>

          <div class="section">
            ${c.callout(
              "以下两项<strong>相互独立</strong>，默认均不勾选。勾选其中一项不会自动改变另一项。",
              "warning",
              "!"
            )}
          </div>

          <section class="section">
            <div class="section-heading">
              <div>
                <h2 class="section-title">选择保存内容</h2>
                <p class="section-hint">未选择的内容会在确认后清除临时缓冲。</p>
              </div>
            </div>
            <div class="save-options">
              <label class="save-option">
                <input
                  class="save-checkbox"
                  type="checkbox"
                  id="save-recording"
                  data-postcall-field="saveRecording"
                  ${selections.saveRecording ? "checked" : ""}
                  ${disabled ? "disabled" : ""}
                />
                <span class="checkbox-visual" aria-hidden="true">${c.icon("check")}</span>
                <span class="save-copy">
                  <span class="save-title">保存原声录音</span>
                  <span class="save-description">
                    只保存双方原声音频，不包含 AI 翻译语音或 TTS。
                  </span>
                </span>
              </label>
              <label class="save-option">
                <input
                  class="save-checkbox"
                  type="checkbox"
                  id="save-transcript"
                  data-postcall-field="saveTranscript"
                  ${selections.saveTranscript ? "checked" : ""}
                  ${disabled ? "disabled" : ""}
                />
                <span class="checkbox-visual" aria-hidden="true">${c.icon("check")}</span>
                <span class="save-copy">
                  <span class="save-title">保存原语言文本记录</span>
                  <span class="save-description">
                    中文方保留中文原话，英语方保留英文原话，不保存翻译文本。
                  </span>
                </span>
              </label>
            </div>
            <p class="helper-text">
              四项合法组合：两项都保存、只保存录音、只保存记录、两项都不保存。
            </p>
          </section>

          ${
            postCall.error
              ? `<p class="error-text" role="alert">${c.escapeHtml(postCall.error)}</p>`
              : ""
          }

          ${resultBlock}

          ${
            postCall.finalized
              ? `
                <div class="section button-row">
                  <button class="button secondary" type="button" data-action="back-home">返回首页</button>
                  <button class="button primary" type="button" data-action="open-history">查看历史</button>
                </div>
              `
              : `
                <div class="section">
                  <button
                    class="button primary block"
                    type="button"
                    data-action="finalize-postcall"
                    ${postCall.saving ? "disabled" : ""}
                  >
                    ${
                      postCall.saving
                        ? "正在处理…"
                        : neitherSelected
                          ? "确认并清除临时缓冲"
                          : "确认保存选择"
                    }
                  </button>
                  ${
                    neitherSelected
                      ? `<p class="helper-text center-note">两项均未选择，确认后不会保留录音或文本记录。</p>`
                      : ""
                  }
                </div>
              `
          }
        </div>
      </div>
    `;
  };
})(globalThis);
