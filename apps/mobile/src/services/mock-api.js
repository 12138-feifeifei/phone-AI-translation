(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const data = NS.mockData;

  /**
   * Mock 服务边界。
   *
   * 所有方法均返回 Promise，便于后续把实现替换成真实 HTTP/WebSocket 客户端。
   * 以下 endpoint 仅为建议路径，实际路径、字段名、状态枚举和错误码全部待接口确认。
   */
  function createMockApi(options) {
    const config = options || {};
    const latencyMs = Number.isFinite(config.latencyMs) ? config.latencyMs : 70;
    let historyItems = data.clone(data.seedHistory);
    const savedPresets = {};

    function respond(factory) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(factory()), Math.max(0, latencyMs));
      });
    }

    function reject(message) {
      return new Promise((_, rejectPromise) => {
        setTimeout(() => rejectPromise(new Error(message)), Math.max(0, latencyMs));
      });
    }

    function validateCredentials(account, password) {
      if (!account || String(account).trim().length < 4) {
        throw new Error("请输入有效的手机号或邮箱。");
      }
      if (!password || String(password).length < 6) {
        throw new Error("密码至少需要 6 位。");
      }
    }

    return {
      /**
       * 待接口确认：
       * POST /auth/register
       * 请求：{ displayName, account, password, privacyConsent: { version, acceptedAt } }
       * 响应：{ user, consent, session }
       *
       * Mock 仅校验格式，不保存或记录密码；真实凭证签发与会话字段待后端契约确认。
       */
      register(payload) {
        try {
          validateCredentials(payload.account, payload.password);
          if (!payload.displayName || String(payload.displayName).trim().length < 2) {
            throw new Error("昵称至少需要 2 个字符。");
          }
          if (!payload.privacyConsent || !payload.privacyConsent.version) {
            throw new Error("必须先同意隐私条约。");
          }
        } catch (error) {
          return reject(error.message);
        }

        return respond(() => ({
          user: {
            id: data.DEMO_USER_ID, // 待接口确认：真实用户 ID 由服务端签发
            displayName: String(payload.displayName).trim(),
            accountLabel: String(payload.account).trim(),
            platform: "mock-web",
          },
          consent: {
            id: "consent_mock_001", // 待接口确认：同意记录 ID
            version: payload.privacyConsent.version,
            acceptedAt: payload.privacyConsent.acceptedAt,
            status: "accepted", // 待接口确认：同意状态枚举
          },
          session: {
            sessionId: "session_mock_demo", // 待接口确认：会话结构
            authMode: "mock",
          },
        }));
      },

      /**
       * 待接口确认：
       * POST /auth/login
       * 请求：{ account, password }
       * 响应：{ user, consent, session }
       */
      login(payload) {
        try {
          validateCredentials(payload.account, payload.password);
        } catch (error) {
          return reject(error.message);
        }

        return respond(() => ({
          user: {
            id: data.DEMO_USER_ID,
            displayName: "林晨",
            accountLabel: String(payload.account).trim(),
            platform: "mock-web",
          },
          consent: {
            id: "consent_mock_001",
            version: data.PRIVACY_VERSION,
            acceptedAt: payload.privacyConsent && payload.privacyConsent.acceptedAt,
            status: "accepted",
          },
          session: {
            sessionId: "session_mock_demo",
            authMode: "mock",
          },
        }));
      },

      /**
       * 待接口确认：
       * PUT /scenario-presets/{scenarioId}
       * 请求：{ scenarioId, directionId, terms, keyInfo, selectedContactId }
       * 响应：{ presetId, scenarioId, version, savedAt }
       */
      saveScenarioPreset(payload) {
        return respond(() => {
          const savedAt = new Date().toISOString();
          const presetId = `preset_mock_${payload.scenarioId}`; // 待接口确认：预设 ID 规则
          savedPresets[presetId] = {
            presetId,
            scenarioId: payload.scenarioId,
            version: 1, // 待接口确认：版本号规则
            savedAt,
            preset: data.clone(payload.preset),
          };
          return data.clone(savedPresets[presetId]);
        });
      },

      /**
       * 待接口确认：
       * POST /calls/{callId}/post-call-selection
       * 请求：{ callId, selections: { saveRecording, saveTranscript } }
       * 响应：{ savedIds, saved, cleared, finalizedAt }
       *
       * Mock 按两个独立选择分别生成保存项；未选择项仅返回 cleared 标记，不生成历史记录。
       */
      finalizePostCall(payload) {
        return respond(() => {
          const now = new Date();
          const nowIso = now.toISOString();
          const selections = payload.selections || {};
          const saved = {
            recording: Boolean(selections.saveRecording),
            transcript: Boolean(selections.saveTranscript),
          };
          const savedIds = [];
          const baseId = `artifact_mock_${now.getTime()}`;
          const call = payload.call;

          if (saved.recording) {
            const recording = {
              id: `${baseId}_rec`, // 待接口确认
              ownerUserId: payload.userId,
              callId: call.id,
              type: "recording",
              typeLabel: "原声录音",
              title: `${call.scenarioName} · 原声录音`,
              moduleId: call.moduleId,
              moduleName: call.moduleName,
              scenarioId: call.scenarioId,
              scenarioName: call.scenarioName,
              contactName: call.contact.displayName,
              startedAt: call.startedAt,
              savedAt: nowIso,
              durationSec: call.durationSec,
              contentSummary: "双方原声：中文（我）+ English（对方）",
              includesTranslatedTts: false,
              playbackUrl: null, // 待接口确认：真实鉴权播放地址
            };
            historyItems.unshift(recording);
            savedIds.push(recording.id);
          }

          if (saved.transcript) {
            const transcript = {
              id: `${baseId}_txt`, // 待接口确认
              ownerUserId: payload.userId,
              callId: call.id,
              type: "transcript",
              typeLabel: "原语言记录",
              title: `${call.scenarioName} · 原语言记录`,
              moduleId: call.moduleId,
              moduleName: call.moduleName,
              scenarioId: call.scenarioId,
              scenarioName: call.scenarioName,
              contactName: call.contact.displayName,
              startedAt: call.startedAt,
              savedAt: nowIso,
              durationSec: call.durationSec,
              contentSummary: "双方各自原语言文本，按时间顺序排列",
              turns: data.getTurnsForScenario(call.scenarioId),
            };
            historyItems.unshift(transcript);
            savedIds.push(transcript.id);
          }

          const cleared = [];
          if (!saved.recording) cleared.push("recording_pending_buffer");
          if (!saved.transcript) cleared.push("transcript_pending_buffer");

          return {
            savedIds,
            saved,
            cleared,
            finalizedAt: nowIso,
            pendingBufferExpiry: null, // 待接口确认：临时缓冲过期时间与清理回执
          };
        });
      },

      /**
       * 待接口确认：
       * GET /history
       * 响应：{ items, nextCursor }
       */
      listHistory(payload) {
        const items = historyItems.filter((item) => item.ownerUserId === payload.userId);
        return respond(() => ({
          items: data.clone(items),
          nextCursor: null, // 待接口确认：分页游标
        }));
      },

      /**
       * 待接口确认：
       * GET /history/{artifactId}
       * 响应：原声录音或原语言文本记录详情
       */
      getHistoryItem(payload) {
        const item = historyItems.find(
          (entry) => entry.id === payload.id && entry.ownerUserId === payload.userId
        );
        if (!item) {
          return reject("未找到该保存项，可能已删除或无权访问。");
        }
        return respond(() => data.clone(item));
      },

      /**
       * 待接口确认：
       * DELETE /history/{artifactId}
       * 响应：{ artifactId, deletedAt }
       */
      deleteHistoryItem(payload) {
        const index = historyItems.findIndex(
          (entry) => entry.id === payload.id && entry.ownerUserId === payload.userId
        );
        if (index < 0) {
          return reject("删除未完成，请重试。");
        }
        const [removed] = historyItems.splice(index, 1);
        return respond(() => ({
          artifactId: removed.id,
          deletedAt: new Date().toISOString(),
        }));
      },
    };
  }

  NS.createMockApi = createMockApi;
})(globalThis);
