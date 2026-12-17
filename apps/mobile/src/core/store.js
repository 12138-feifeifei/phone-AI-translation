(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const data = NS.mockData;

  const PROTECTED_ROUTES = new Set([
    "home",
    "module",
    "scenario-preset",
    "generic-preset",
    "call-preview",
    "call-end",
    "history",
    "history-detail",
  ]);

  function createStore(api) {
    let state = {
      route: "privacy",
      routeParams: {},
      privacy: {
        accepted: false,
        declined: false,
        version: data.PRIVACY_VERSION,
        acceptedAt: null,
        consentId: null,
      },
      auth: {
        mode: "register",
        user: null,
        loading: false,
        error: "",
      },
      selectedModuleId: null,
      selectedScenarioId: null,
      selectedContactId: null,
      presetDraft: null,
      presetSaving: false,
      callPreview: null,
      postCall: null,
      history: {
        items: [],
        loading: false,
        filter: "all",
        selectedId: null,
        detail: null,
        loadingDetail: false,
        error: "",
      },
      ui: {
        toast: null,
        modal: null,
      },
    };

    const listeners = new Set();
    let localId = 0;

    function getState() {
      return state;
    }

    function notify() {
      listeners.forEach((listener) => listener(state));
    }

    function setState(patch, silent) {
      state = Object.assign({}, state, patch);
      if (!silent) {
        notify();
      }
    }

    function setUi(patch) {
      setState({ ui: Object.assign({}, state.ui, patch) });
    }

    function toast(message) {
      const item = { id: ++localId, message };
      setUi({ toast: item });
      return item.id;
    }

    function clearToast(id) {
      if (state.ui.toast && state.ui.toast.id === id) {
        setUi({ toast: null });
      }
    }

    function resolveRoute(route) {
      if (route === "privacy") {
        return state.privacy.declined ? "privacy-blocked" : "privacy";
      }
      if (route === "privacy-blocked") {
        return state.privacy.declined ? "privacy-blocked" : "privacy";
      }
      if (route === "auth") {
        if (!state.privacy.accepted || state.privacy.declined) {
          return state.privacy.declined ? "privacy-blocked" : "privacy";
        }
        return "auth";
      }
      if (PROTECTED_ROUTES.has(route)) {
        if (!state.privacy.accepted || state.privacy.declined) {
          return state.privacy.declined ? "privacy-blocked" : "privacy";
        }
        if (!state.auth.user) {
          return "auth";
        }
        return route;
      }
      return "privacy";
    }

    function navigate(route, params) {
      const safeRoute = resolveRoute(route);
      setState({
        route: safeRoute,
        routeParams: params || {},
        ui: Object.assign({}, state.ui, { modal: null }),
      });
    }

    function currentScenarioContext() {
      if (!state.selectedScenarioId) {
        return null;
      }
      return data.findScenario(state.selectedScenarioId);
    }

    function allowedContactIdsForCurrentPreset() {
      if (state.selectedScenarioId === "generic" || state.route === "generic-preset") {
        return data.genericCall.contactIds;
      }
      const context = currentScenarioContext();
      return context ? context.scenario.contactIds : [];
    }

    function makeCall(directionId, grantFromPreset) {
      const direction =
        data.directions.find((item) => item.id === directionId) || data.directions[0];
      const contact = data.findContact(state.selectedContactId);
      const context = currentScenarioContext();
      const isGeneric = state.selectedScenarioId === "generic";

      if (!contact || !contact.eligible) {
        toast("请选择已完成注册并同意隐私条约的 App 联系人。");
        return null;
      }
      if (!isGeneric && (!context || !context.scenario.available)) {
        toast("当前场景不可用。");
        return null;
      }

      return {
        id: `call_mock_${Date.now()}`, // 待接口确认：通话 ID
        moduleId: isGeneric ? "generic" : context.module.id,
        moduleName: isGeneric ? "通用翻译" : context.module.name,
        scenarioId: isGeneric ? "generic" : context.scenario.id,
        scenarioName: isGeneric ? "通用翻译电话" : context.scenario.name,
        contact: data.clone(contact),
        direction: data.clone(direction),
        directionLabel: direction.label,
        localLanguage: direction.localLanguage,
        peerLanguage: direction.peerLanguage,
        startedAt: new Date().toISOString(),
        durationSec: 0,
        status: "connected", // 待接口确认：真实通话状态机由成员 3 维护
        isMockPlaceholder: true,
        presetApplied: Boolean(grantFromPreset),
      };
    }

    const actions = {
      navigate,

      acceptPrivacy() {
        const acceptedAt = new Date().toISOString(); // 待接口确认：是否以服务端时间为准
        setState({
          route: "auth",
          routeParams: {},
          privacy: {
            accepted: true,
            declined: false,
            version: data.PRIVACY_VERSION,
            acceptedAt,
            consentId: null,
          },
          auth: Object.assign({}, state.auth, { error: "" }),
          ui: Object.assign({}, state.ui, { modal: null }),
        });
      },

      declinePrivacy() {
        setState({
          route: "privacy-blocked",
          routeParams: {},
          privacy: {
            accepted: false,
            declined: true,
            version: data.PRIVACY_VERSION,
            acceptedAt: null,
            consentId: null,
          },
          auth: {
            mode: "register",
            user: null,
            loading: false,
            error: "",
          },
          selectedModuleId: null,
          selectedScenarioId: null,
          selectedContactId: null,
          presetDraft: null,
          callPreview: null,
          postCall: null,
        });
      },

      reviewPrivacy() {
        setState({
          route: "privacy",
          routeParams: {},
          privacy: Object.assign({}, state.privacy, { declined: false }),
        });
      },

      setAuthMode(mode) {
        if (mode !== "register" && mode !== "login") {
          return;
        }
        setState({
          auth: Object.assign({}, state.auth, {
            mode,
            error: "",
          }),
        });
      },

      async submitAuth(payload) {
        if (!state.privacy.accepted || state.privacy.declined) {
          navigate("privacy");
          return;
        }

        const mode = state.auth.mode;
        setState({
          auth: Object.assign({}, state.auth, {
            loading: true,
            error: "",
          }),
        });

        try {
          const request = {
            displayName: payload.displayName,
            account: payload.account,
            password: payload.password,
            privacyConsent: {
              version: state.privacy.version,
              acceptedAt: state.privacy.acceptedAt,
            },
          };
          const response =
            mode === "register" ? await api.register(request) : await api.login(request);

          setState({
            route: "home",
            routeParams: {},
            auth: {
              mode,
              user: response.user,
              loading: false,
              error: "",
            },
            privacy: Object.assign({}, state.privacy, {
              accepted: true,
              declined: false,
              version: response.consent.version,
              acceptedAt: response.consent.acceptedAt,
              consentId: response.consent.id,
            }),
          });
        } catch (error) {
          setState({
            auth: Object.assign({}, state.auth, {
              loading: false,
              error: error.message || "操作失败，请重试。",
            }),
          });
        }
      },

      openModule(moduleId) {
        const module = data.findModule(moduleId);
        if (!module) {
          toast("未找到该模块。");
          return;
        }
        setState({
          route: "module",
          routeParams: { moduleId },
          selectedModuleId: moduleId,
          selectedScenarioId: null,
          selectedContactId: null,
          presetDraft: null,
        });
      },

      openScenario(scenarioId) {
        const context = data.findScenario(scenarioId);
        if (!context) {
          toast("未找到该场景。");
          return;
        }
        if (!context.scenario.available) {
          toast("该场景保留为后续规划，第一版暂不可用。");
          return;
        }

        const eligibleContactId =
          context.scenario.contactIds.find((contactId) => {
            const contact = data.findContact(contactId);
            return contact && contact.eligible;
          }) || null;

        setState({
          route: "scenario-preset",
          routeParams: { scenarioId },
          selectedModuleId: context.module.id,
          selectedScenarioId: scenarioId,
          selectedContactId: eligibleContactId,
          presetDraft: {
            scenarioId,
            directionId: context.scenario.preset.directionId || "zh-to-en",
            terms: data.clone(context.scenario.preset.terms),
            keyInfo: data.clone(context.scenario.preset.keyInfo),
          },
        });
      },

      openGenericCall() {
        const eligibleContactId =
          data.genericCall.contactIds.find((contactId) => {
            const contact = data.findContact(contactId);
            return contact && contact.eligible;
          }) || null;

        setState({
          route: "generic-preset",
          routeParams: {},
          selectedModuleId: "generic",
          selectedScenarioId: "generic",
          selectedContactId: eligibleContactId,
          presetDraft: {
            scenarioId: "generic",
            directionId: "zh-to-en",
            terms: [],
            keyInfo: [],
          },
        });
      },

      setPresetDirection(directionId) {
        if (!state.presetDraft) {
          return;
        }
        if (!data.directions.some((direction) => direction.id === directionId)) {
          return;
        }
        setState({
          presetDraft: Object.assign({}, state.presetDraft, { directionId }),
        });
      },

      setSelectedContact(contactId) {
        const allowedIds = allowedContactIdsForCurrentPreset();
        const contact = data.findContact(contactId);
        if (!allowedIds.includes(contactId) || !contact || !contact.eligible) {
          toast("该联系人未满足安装、注册和隐私同意条件，无法选择。");
          return;
        }
        setState({ selectedContactId: contactId });
      },

      updatePresetTerm(termId, field, value) {
        if (!state.presetDraft || !["zh", "en", "preferred"].includes(field)) {
          return;
        }
        const terms = state.presetDraft.terms.map((term) =>
          term.id === termId ? Object.assign({}, term, { [field]: value }) : term
        );
        setState({
          presetDraft: Object.assign({}, state.presetDraft, { terms }),
        }, true);
      },

      addPresetTerm() {
        if (!state.presetDraft) {
          return;
        }
        const term = {
          id: `term_local_${Date.now()}_${++localId}`,
          zh: "",
          en: "",
          preferred: "",
        };
        setState({
          presetDraft: Object.assign({}, state.presetDraft, {
            terms: state.presetDraft.terms.concat(term),
          }),
        });
      },

      removePresetTerm(termId) {
        if (!state.presetDraft) {
          return;
        }
        setState({
          presetDraft: Object.assign({}, state.presetDraft, {
            terms: state.presetDraft.terms.filter((term) => term.id !== termId),
          }),
        });
      },

      updatePresetKeyInfo(infoId, field, value) {
        if (!state.presetDraft || !["label", "value"].includes(field)) {
          return;
        }
        const keyInfo = state.presetDraft.keyInfo.map((info) =>
          info.id === infoId ? Object.assign({}, info, { [field]: value }) : info
        );
        setState({
          presetDraft: Object.assign({}, state.presetDraft, { keyInfo }),
        }, true);
      },

      addPresetKeyInfo() {
        if (!state.presetDraft) {
          return;
        }
        const info = {
          id: `info_local_${Date.now()}_${++localId}`,
          label: "",
          value: "",
        };
        setState({
          presetDraft: Object.assign({}, state.presetDraft, {
            keyInfo: state.presetDraft.keyInfo.concat(info),
          }),
        });
      },

      removePresetKeyInfo(infoId) {
        if (!state.presetDraft) {
          return;
        }
        setState({
          presetDraft: Object.assign({}, state.presetDraft, {
            keyInfo: state.presetDraft.keyInfo.filter((info) => info.id !== infoId),
          }),
        });
      },

      async savePreset(options) {
        const silent = Boolean(options && options.silent);
        if (state.presetSaving) {
          return null;
        }
        if (!state.auth.user) {
          navigate("auth");
          return null;
        }
        if (!state.presetDraft || state.presetDraft.scenarioId === "generic") {
          toast("通用翻译电话不加载场景预设。");
          return null;
        }

        setState({ presetSaving: true });
        try {
          const response = await api.saveScenarioPreset({
            userId: state.auth.user.id,
            scenarioId: state.presetDraft.scenarioId,
            preset: state.presetDraft,
            selectedContactId: state.selectedContactId,
          });
          setState({ presetSaving: false });
          if (!silent) {
            toast("预设已保存（Mock，字段待接口确认）。");
          }
          return response;
        } catch (error) {
          setState({ presetSaving: false });
          if (!silent) {
            toast(error.message || "预设保存失败，请重试。");
          }
          return null;
        }
      },

      async startScenarioCall() {
        if (state.presetSaving) {
          return;
        }
        if (!state.presetDraft || state.presetDraft.scenarioId === "generic") {
          toast("当前没有可用的场景预设。");
          return;
        }
        const saved = await actions.savePreset({ silent: true });
        if (!saved) {
          return;
        }
        const call = makeCall(state.presetDraft.directionId, true);
        if (!call) {
          return;
        }
        setState({
          route: "call-preview",
          routeParams: {},
          callPreview: call,
        });
      },

      startGenericCall() {
        if (!state.presetDraft) {
          return;
        }
        const call = makeCall(state.presetDraft.directionId, false);
        if (!call) {
          return;
        }
        setState({
          route: "call-preview",
          routeParams: {},
          callPreview: call,
        });
      },

      endMockCall() {
        if (!state.callPreview) {
          return;
        }
        const startedAtMs = new Date(state.callPreview.startedAt).getTime();
        const elapsed = Math.max(1, Math.floor((Date.now() - startedAtMs) / 1000));
        const endedCall = Object.assign({}, state.callPreview, {
          durationSec: elapsed, // 待接口确认：真实时长由通话服务结算
          status: "ended",
        });
        setState({
          route: "call-end",
          routeParams: {},
          callPreview: endedCall,
          postCall: {
            call: endedCall,
            selections: {
              saveRecording: false,
              saveTranscript: false,
            },
            saving: false,
            finalized: false,
            result: null,
            error: "",
          },
        });
      },

      setPostCallSelection(field, checked) {
        if (!state.postCall || state.postCall.finalized) {
          return;
        }
        if (field !== "saveRecording" && field !== "saveTranscript") {
          return;
        }
        setState({
          postCall: Object.assign({}, state.postCall, {
            selections: Object.assign({}, state.postCall.selections, {
              [field]: Boolean(checked),
            }),
          }),
        });
      },

      async finalizePostCall() {
        if (!state.postCall || state.postCall.saving || state.postCall.finalized) {
          return;
        }
        if (!state.auth.user) {
          navigate("auth");
          return;
        }

        setState({
          postCall: Object.assign({}, state.postCall, {
            saving: true,
            error: "",
          }),
        });

        try {
          const result = await api.finalizePostCall({
            userId: state.auth.user.id,
            call: state.postCall.call,
            selections: state.postCall.selections,
          });
          setState({
            postCall: Object.assign({}, state.postCall, {
              saving: false,
              finalized: true,
              result,
              error: "",
            }),
          });
          toast(result.savedIds.length ? "已按选择保存内容。" : "未保存任何内容，临时缓冲已清除。");
        } catch (error) {
          setState({
            postCall: Object.assign({}, state.postCall, {
              saving: false,
              error: error.message || "保存失败，请重试。",
            }),
          });
        }
      },

      async openHistory() {
        if (!state.auth.user) {
          navigate("auth");
          return;
        }
        setState({
          route: "history",
          routeParams: {},
          history: Object.assign({}, state.history, {
            loading: true,
            error: "",
          }),
        });
        try {
          const response = await api.listHistory({ userId: state.auth.user.id });
          setState({
            history: Object.assign({}, state.history, {
              items: response.items,
              loading: false,
              error: "",
            }),
          });
        } catch (error) {
          setState({
            history: Object.assign({}, state.history, {
              loading: false,
              error: error.message || "历史记录加载失败，请重试。",
            }),
          });
        }
      },

      setHistoryFilter(filter) {
        if (!["all", "recording", "transcript"].includes(filter)) {
          return;
        }
        setState({
          history: Object.assign({}, state.history, { filter }),
        });
      },

      async openHistoryDetail(id) {
        if (!state.auth.user) {
          navigate("auth");
          return;
        }
        setState({
          route: "history-detail",
          routeParams: { id },
          history: Object.assign({}, state.history, {
            selectedId: id,
            detail: null,
            loadingDetail: true,
            error: "",
          }),
        });
        try {
          const detail = await api.getHistoryItem({
            userId: state.auth.user.id,
            id,
          });
          if (state.route === "history-detail" && state.history.selectedId === id) {
            setState({
              history: Object.assign({}, state.history, {
                detail,
                loadingDetail: false,
                error: "",
              }),
            });
          }
        } catch (error) {
          if (state.route === "history-detail" && state.history.selectedId === id) {
            setState({
              history: Object.assign({}, state.history, {
                detail: null,
                loadingDetail: false,
                error: error.message || "保存项加载失败。",
              }),
            });
          }
        }
      },

      backToHistory() {
        setState({
          route: "history",
          routeParams: {},
          history: Object.assign({}, state.history, {
            selectedId: null,
            detail: null,
            loadingDetail: false,
            error: "",
          }),
        });
      },

      requestDeleteHistory() {
        const detail = state.history.detail;
        if (!detail) {
          return;
        }
        setUi({
          modal: {
            type: "delete-history",
            id: detail.id,
            title: detail.title,
            submitting: false,
          },
        });
      },

      closeModal() {
        if (state.ui.modal && state.ui.modal.submitting) {
          return;
        }
        setUi({ modal: null });
      },

      async confirmDeleteHistory() {
        const modal = state.ui.modal;
        if (!modal || modal.type !== "delete-history" || !state.auth.user) {
          return;
        }

        setUi({
          modal: Object.assign({}, modal, { submitting: true }),
        });

        try {
          await api.deleteHistoryItem({
            userId: state.auth.user.id,
            id: modal.id,
          });
          setState({
            route: "history",
            routeParams: {},
            history: Object.assign({}, state.history, {
              items: state.history.items.filter((item) => item.id !== modal.id),
              selectedId: null,
              detail: null,
              loadingDetail: false,
              error: "",
            }),
            ui: Object.assign({}, state.ui, { modal: null }),
          });
          toast("保存项已删除。");
        } catch (error) {
          setState({
            ui: Object.assign({}, state.ui, { modal: null }),
          });
          toast(error.message || "删除未完成，保存项仍保留，请重试。");
        }
      },

      toast,
      clearToast,
    };

    return {
      getState,
      subscribe(listener) {
        listeners.add(listener);
        return function unsubscribe() {
          listeners.delete(listener);
        };
      },
      actions,
    };
  }

  NS.createStore = createStore;
})(globalThis);
