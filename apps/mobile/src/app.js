(function (root, doc) {
  "use strict";

  const NS = root.PhoneAI;
  if (!NS || !doc) {
    return;
  }

  const views = NS.views;
  const routeViews = {
    privacy: views.privacy,
    "privacy-blocked": views["privacy-blocked"],
    auth: views.auth,
    home: views.home,
    module: views.module,
    "scenario-preset": views["scenario-preset"],
    "generic-preset": views["generic-preset"],
    "call-preview": views["call-preview"],
    "call-end": views["call-end"],
    history: views.history,
    "history-detail": views["history-detail"],
  };

  function renderModal(modal) {
    if (!modal || modal.type !== "delete-history") {
      return "";
    }

    return `
      <div class="modal-backdrop" data-modal-backdrop>
        <div
          class="modal-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          aria-describedby="delete-modal-description"
        >
          <div class="modal-symbol" aria-hidden="true">${views.components.icon("trash")}</div>
          <h2 class="modal-title" id="delete-modal-title">删除此保存项？</h2>
          <p class="modal-description" id="delete-modal-description">
            将永久删除“${NS.views.components.escapeHtml(modal.title)}”。删除完成后，当前账号无法再访问该内容。
          </p>
          <div class="modal-actions">
            <button
              class="button secondary"
              type="button"
              data-action="modal-cancel"
              ${modal.submitting ? "disabled" : ""}
            >
              取消
            </button>
            <button
              class="button danger"
              type="button"
              data-action="confirm-delete-history"
              ${modal.submitting ? "disabled" : ""}
            >
              ${modal.submitting ? "删除中…" : "确认删除"}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function boot() {
    const rootElement = doc.getElementById("app");
    if (!rootElement) {
      return;
    }

    const api = NS.createMockApi({ latencyMs: 60 });
    const store = NS.createStore(api);
    let lastRoute = "";
    let toastTimeout = null;
    let toastId = null;
    let modalWasOpen = false;
    let modalReturnFocusSelector = null;
    let pickerTypeahead = "";
    let pickerTypeaheadTimer = null;

    function closePickers(exceptPicker) {
      rootElement.querySelectorAll("[data-picker].is-open").forEach((picker) => {
        if (picker === exceptPicker) {
          return;
        }
        picker.classList.remove("is-open", "opens-up");
        const trigger = picker.querySelector("[data-picker-trigger]");
        const menu = picker.querySelector(".picker-menu");
        if (trigger) {
          trigger.setAttribute("aria-expanded", "false");
        }
        if (menu) {
          menu.hidden = true;
        }
      });
    }

    function getPickerOptions(picker) {
      return Array.from(picker.querySelectorAll("[data-picker-option]"));
    }

    function setPickerActive(picker, index) {
      const options = getPickerOptions(picker);
      if (!options.length) {
        return;
      }
      const boundedIndex = Math.max(0, Math.min(options.length - 1, index));
      const trigger = picker.querySelector("[data-picker-trigger]");
      const activeOption = options[boundedIndex];
      options.forEach((option, optionIndex) => {
        option.classList.toggle("is-active", optionIndex === boundedIndex);
      });
      picker.dataset.activeIndex = String(boundedIndex);
      if (trigger && activeOption) {
        trigger.setAttribute("aria-activedescendant", activeOption.id);
      }
      if (activeOption && typeof activeOption.scrollIntoView === "function") {
        activeOption.scrollIntoView({ block: "nearest" });
      }
    }

    function openPicker(picker) {
      closePickers(picker);
      const trigger = picker.querySelector("[data-picker-trigger]");
      const menu = picker.querySelector(".picker-menu");
      if (!trigger || !menu || trigger.disabled) {
        return;
      }
      picker.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      menu.hidden = false;

      const triggerRect = trigger.getBoundingClientRect();
      const menuHeight = menu.getBoundingClientRect().height;
      const spaceBelow = root.window.innerHeight - triggerRect.bottom;
      const spaceAbove = triggerRect.top;
      picker.classList.toggle(
        "opens-up",
        spaceBelow < menuHeight + 16 && spaceAbove > spaceBelow
      );

      const options = getPickerOptions(picker);
      const selectedIndex = options.findIndex(
        (option) => option.getAttribute("aria-selected") === "true"
      );
      setPickerActive(picker, selectedIndex >= 0 ? selectedIndex : 0);
    }

    function commitPickerOption(option) {
      const picker = option.closest("[data-picker]");
      const nativeSelect =
        picker && picker.querySelector('select[data-action-change="preset-contact"]');
      if (!picker || !nativeSelect || nativeSelect.disabled) {
        return;
      }
      nativeSelect.value = option.dataset.value || "";
      closePickers();
      nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));
      const nextTrigger = rootElement.querySelector("[data-picker-trigger]");
      if (nextTrigger && !nextTrigger.disabled) {
        nextTrigger.focus({ preventScroll: true });
      }
    }

    function render(state) {
      const renderView = routeViews[state.route] || views.privacy;
      const pageHtml = renderView(state);
      const toastHtml = state.ui.toast
        ? `<div class="toast" role="status" aria-live="polite">${NS.views.components.escapeHtml(
            state.ui.toast.message
          )}</div>`
        : "";

      rootElement.innerHTML = `
        <div class="device-frame" data-route="${NS.views.components.escapeHtml(state.route)}">
          ${pageHtml}
        </div>
        ${toastHtml}
        ${renderModal(state.ui.modal)}
      `;

      const modalOpen = Boolean(state.ui.modal);
      const deviceFrame = rootElement.querySelector(".device-frame");
      if (deviceFrame && modalOpen) {
        deviceFrame.inert = true;
        deviceFrame.setAttribute("aria-hidden", "true");
      }

      if (modalOpen && !modalWasOpen) {
        const initialFocus = rootElement.querySelector(
          '.modal-card [data-action="modal-cancel"]'
        );
        if (initialFocus) {
          initialFocus.focus({ preventScroll: true });
        }
      } else if (modalOpen && state.ui.modal && state.ui.modal.submitting) {
        const confirmButton = rootElement.querySelector(
          '.modal-card [data-action="confirm-delete-history"]'
        );
        if (confirmButton) {
          confirmButton.focus({ preventScroll: true });
        }
      } else if (!modalOpen && modalWasOpen) {
        const returnTarget =
          (modalReturnFocusSelector &&
            rootElement.querySelector(modalReturnFocusSelector)) ||
          rootElement.querySelector("#page-title");
        if (returnTarget && typeof returnTarget.focus === "function") {
          returnTarget.focus({ preventScroll: true });
        }
        modalReturnFocusSelector = null;
      }
      modalWasOpen = modalOpen;

      if (state.route !== lastRoute) {
        lastRoute = state.route;
        const title = rootElement.querySelector("#page-title");
        if (title && typeof title.focus === "function") {
          root.window.scrollTo(0, 0);
          title.focus({ preventScroll: true });
        }
      }

      if (state.ui.toast) {
        if (toastId !== state.ui.toast.id) {
          toastId = state.ui.toast.id;
          if (toastTimeout) {
            root.clearTimeout(toastTimeout);
          }
          const activeToastId = state.ui.toast.id;
          toastTimeout = root.setTimeout(() => {
            store.actions.clearToast(activeToastId);
          }, 2600);
        }
      } else {
        toastId = null;
        if (toastTimeout) {
          root.clearTimeout(toastTimeout);
          toastTimeout = null;
        }
      }
    }

    rootElement.addEventListener("click", (event) => {
      const pickerTrigger = event.target.closest("[data-picker-trigger]");
      if (pickerTrigger) {
        const picker = pickerTrigger.closest("[data-picker]");
        if (!picker || pickerTrigger.disabled) {
          return;
        }
        if (picker.classList.contains("is-open")) {
          closePickers();
        } else {
          openPicker(picker);
        }
        return;
      }

      const pickerOption = event.target.closest("[data-picker-option]");
      if (pickerOption) {
        commitPickerOption(pickerOption);
        return;
      }

      if (!event.target.closest("[data-picker]")) {
        closePickers();
      }

      const target = event.target.closest("[data-action]");
      if (!target) {
        if (event.target.matches("[data-modal-backdrop]")) {
          store.actions.closeModal();
        }
        return;
      }

      const action = target.dataset.action;

      switch (action) {
        case "privacy-accept":
          store.actions.acceptPrivacy();
          break;
        case "privacy-decline":
          store.actions.declinePrivacy();
          break;
        case "privacy-review":
          store.actions.reviewPrivacy();
          break;
        case "auth-mode":
          store.actions.setAuthMode(target.dataset.mode);
          break;
        case "auth-fill-demo": {
          const form = rootElement.querySelector('form[data-form="auth"]');
          if (form) {
            if (form.elements.namedItem("displayName")) {
              form.elements.namedItem("displayName").value = "林晨";
            }
            form.elements.namedItem("account").value = "demo@example.test";
            form.elements.namedItem("password").value = "demo-pass";
          }
          break;
        }
        case "open-module":
          store.actions.openModule(target.dataset.module);
          break;
        case "back-home":
          store.actions.navigate("home");
          break;
        case "open-scenario":
          store.actions.openScenario(target.dataset.scenario);
          break;
        case "back-module": {
          const state = store.getState();
          if (state.selectedModuleId) {
            store.actions.navigate("module", { moduleId: state.selectedModuleId });
          } else {
            store.actions.navigate("home");
          }
          break;
        }
        case "open-generic":
          store.actions.openGenericCall();
          break;
        case "preset-direction":
          store.actions.setPresetDirection(target.dataset.direction);
          break;
        case "add-preset-term":
          store.actions.addPresetTerm();
          break;
        case "remove-preset-term":
          store.actions.removePresetTerm(target.dataset.id);
          break;
        case "add-preset-key-info":
          store.actions.addPresetKeyInfo();
          break;
        case "remove-preset-key-info":
          store.actions.removePresetKeyInfo(target.dataset.id);
          break;
        case "save-preset":
          store.actions.savePreset();
          break;
        case "start-scenario-call":
          store.actions.startScenarioCall();
          break;
        case "start-generic-call":
          store.actions.startGenericCall();
          break;
        case "end-mock-call":
          store.actions.endMockCall();
          break;
        case "finalize-postcall":
          store.actions.finalizePostCall();
          break;
        case "open-history":
          store.actions.openHistory();
          break;
        case "history-retry":
          store.actions.openHistory();
          break;
        case "history-filter":
          store.actions.setHistoryFilter(target.dataset.filter);
          break;
        case "open-history-detail":
          store.actions.openHistoryDetail(target.dataset.id);
          break;
        case "back-history":
          store.actions.backToHistory();
          break;
        case "request-delete-history":
          modalReturnFocusSelector = '[data-action="request-delete-history"]';
          store.actions.requestDeleteHistory();
          break;
        case "modal-cancel":
          store.actions.closeModal();
          break;
        case "confirm-delete-history":
          store.actions.confirmDeleteHistory();
          break;
        case "toggle-mock-player": {
          const player = rootElement.querySelector("[data-mock-player]");
          if (!player) {
            break;
          }
          const isPlaying = player.classList.toggle("is-playing");
          target.setAttribute("aria-pressed", String(isPlaying));
          target.setAttribute(
            "aria-label",
            isPlaying ? "暂停 Mock 原声录音" : "播放 Mock 原声录音"
          );
          const stateText = player.querySelector("[data-player-state]");
          if (stateText) {
            stateText.textContent = isPlaying ? "Mock 播放中（示意）" : "未播放";
          }
          break;
        }
        case "reset-demo":
          root.location.reload();
          break;
        default:
          break;
      }
    });

    rootElement.addEventListener("keydown", (event) => {
      const modalCard = rootElement.querySelector(".modal-card");
      if (modalCard) {
        if (event.key === "Escape") {
          event.preventDefault();
          store.actions.closeModal();
          return;
        }
        if (event.key === "Tab") {
          const focusable = Array.from(
            modalCard.querySelectorAll('button:not(:disabled), [href], [tabindex="0"]')
          );
          if (!focusable.length) {
            event.preventDefault();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && (doc.activeElement === first || !modalCard.contains(doc.activeElement))) {
            event.preventDefault();
            last.focus();
          } else if (
            !event.shiftKey &&
            (doc.activeElement === last || !modalCard.contains(doc.activeElement))
          ) {
            event.preventDefault();
            first.focus();
          }
        }
        return;
      }

      const trigger = event.target.closest("[data-picker-trigger]");
      if (!trigger || trigger.disabled) {
        return;
      }
      const picker = trigger.closest("[data-picker]");
      if (!picker) {
        return;
      }
      const isOpen = picker.classList.contains("is-open");
      const options = getPickerOptions(picker);
      const activeIndex = Number(picker.dataset.activeIndex) || 0;

      if (event.key === "Escape") {
        if (isOpen) {
          event.preventDefault();
          closePickers();
          trigger.focus();
        }
        return;
      }

      if (event.key === "Tab") {
        closePickers();
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!isOpen) {
          openPicker(picker);
          return;
        }
        const delta = event.key === "ArrowDown" ? 1 : -1;
        setPickerActive(picker, Math.max(0, Math.min(options.length - 1, activeIndex + delta)));
        return;
      }

      if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        if (!isOpen) {
          openPicker(picker);
          return;
        }
        setPickerActive(picker, event.key === "Home" ? 0 : options.length - 1);
        return;
      }

      if ((event.key === "Enter" || event.key === " ") && isOpen) {
        event.preventDefault();
        if (options[activeIndex]) {
          commitPickerOption(options[activeIndex]);
        }
        return;
      }

      if (
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.isComposing
      ) {
        if (!isOpen) {
          openPicker(picker);
        }
        pickerTypeahead += event.key.toLocaleLowerCase();
        root.clearTimeout(pickerTypeaheadTimer);
        pickerTypeaheadTimer = root.setTimeout(() => {
          pickerTypeahead = "";
        }, 500);
        const matchIndex = getPickerOptions(picker).findIndex((option) =>
          option.textContent.trim().toLocaleLowerCase().startsWith(pickerTypeahead)
        );
        if (matchIndex >= 0) {
          setPickerActive(picker, matchIndex);
        }
      }
    });

    doc.addEventListener("click", (event) => {
      if (!rootElement.contains(event.target)) {
        closePickers();
      }
    });

    rootElement.addEventListener("submit", (event) => {
      const form = event.target.closest('form[data-form="auth"]');
      if (!form) {
        return;
      }
      event.preventDefault();
      const formData = new FormData(form);
      const state = store.getState();
      store.actions.submitAuth({
        displayName: state.auth.mode === "register" ? formData.get("displayName") : undefined,
        account: formData.get("account"),
        password: formData.get("password"),
      });
    });

    rootElement.addEventListener("change", (event) => {
      const postCallField = event.target.closest("[data-postcall-field]");
      if (postCallField) {
        store.actions.setPostCallSelection(
          postCallField.dataset.postcallField,
          postCallField.checked
        );
        return;
      }

      const contactSelect = event.target.closest('[data-action-change="preset-contact"]');
      if (contactSelect) {
        store.actions.setSelectedContact(contactSelect.value);
      }
    });

    rootElement.addEventListener("input", (event) => {
      const termInput = event.target.closest("[data-preset-term]");
      if (termInput) {
        store.actions.updatePresetTerm(
          termInput.dataset.id,
          termInput.dataset.field,
          termInput.value
        );
        return;
      }

      const keyInfoInput = event.target.closest("[data-preset-key-info]");
      if (keyInfoInput) {
        store.actions.updatePresetKeyInfo(
          keyInfoInput.dataset.id,
          keyInfoInput.dataset.field,
          keyInfoInput.value
        );
      }
    });

    store.subscribe(render);
    render(store.getState());
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(globalThis, typeof document !== "undefined" ? document : null);
