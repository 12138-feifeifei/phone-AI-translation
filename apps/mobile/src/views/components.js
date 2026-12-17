(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});
  const views = NS.views || (NS.views = {});

  const ICONS = {
    bag: '<path d="M6.5 8.5h11l.8 11H5.7l.8-11Z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    travel:
      '<rect x="4" y="7" width="16" height="12" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M9 7v12M15 7v12"/>',
    study:
      '<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h4v14.5H7a2.5 2.5 0 0 0-2.5.5V6.5Z"/><path d="M19.5 6.5A2.5 2.5 0 0 0 17 4h-4v14.5h4a2.5 2.5 0 0 1 2.5.5V6.5Z"/>',
    phone:
      '<path d="M5.2 5.5h3.5l1.4 3.7-2 1.4a12.2 12.2 0 0 0 5.3 5.3l1.4-2 3.7 1.4v3.5c-7.8.7-14-5.5-13.3-13.3Z"/>',
    waveform: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    globe:
      '<circle cx="12" cy="12" r="8.5"/><path d="M3.7 12h16.6M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5S9.6 5.9 12 3.5Z"/>',
    car: '<path d="m5.5 10 1.5-4h10l1.5 4"/><rect x="4" y="10" width="16" height="6" rx="2"/><path d="M7 16v2M17 16v2M6.5 13h.1M17.4 13h.1"/>',
    shield:
      '<path d="M12 3.5 19 6v5.2c0 4.1-2.5 7.4-7 9.3-4.5-1.9-7-5.2-7-9.3V6l7-2.5Z"/><path d="m9 12 2 2 4-4"/>',
    lock:
      '<rect x="5.5" y="10" width="13" height="10" rx="2.5"/><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10"/><path d="M12 14v2"/>',
    blocked: '<path d="M6 6 18 18"/><circle cx="12" cy="12" r="8.5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 10.5v5M12 7.5h.01"/>',
    warning: '<path d="M12 4 20 18H4L12 4Z"/><path d="M12 9.5v4M12 16h.01"/>',
    check: '<path d="m5 12.5 4.3 4.2L19 7"/>',
    close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash:
      '<path d="M5 7h14M9 7V5h6v2M7 7l.8 12h8.4L17 7M10 10.5v5M14 10.5v5"/>',
    play: '<path d="m9 6 9 6-9 6V6Z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="7" y="5.5" width="3.5" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.5" y="5.5" width="3.5" height="13" rx="1" fill="currentColor" stroke="none"/>',
    transcript: '<path d="M6 6h12M6 10h12M6 14h8M6 18h6"/>',
    inbox:
      '<path d="M4.5 7.5h15v9h-4l-1.2 2H9.7l-1.2-2h-4v-9Z"/><path d="M4.5 13h4l1 2h5l1-2h4"/>',
    chevronLeft: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    chevronRight: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    chevronDown: '<path d="m6 9.5 6 6 6-6"/>',
    arrowRight: '<path d="M5 12h14M14 7l5 5-5 5"/>',
    history:
      '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 8.5"/><path d="M4.5 4.5v4h4"/><path d="M12 8v4.2l2.8 1.6"/>',
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function icon(name, extraClass) {
    const safeName = ICONS[name] ? name : "info";
    const className = extraClass ? ` ${escapeHtml(extraClass)}` : "";
    return `<svg class="icon${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[safeName]}</svg>`;
  }

  function moduleIcon(moduleId) {
    const names = {
      shopping: "bag",
      travel: "travel",
      study: "study",
      generic: "phone",
    };
    return icon(names[moduleId] || "globe");
  }

  function scenarioIcon(scenarioId) {
    if (scenarioId === "travel-visa") {
      return icon("globe");
    }
    if (scenarioId === "travel-insurance") {
      return icon("car");
    }
    if (String(scenarioId).startsWith("shopping")) {
      return icon("bag");
    }
    if (String(scenarioId).startsWith("study")) {
      return icon("study");
    }
    if (String(scenarioId).startsWith("travel")) {
      return icon("travel");
    }
    return icon("globe");
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function formatDateTime(isoString) {
    if (!isoString) {
      return "待接口确认";
    }
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      return "时间格式待接口确认";
    }
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
      date.getHours()
    )}:${pad(date.getMinutes())}`;
  }

  function formatDuration(seconds) {
    const safe = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(safe / 60);
    const remainder = Math.floor(safe % 60);
    return `${pad(minutes)}:${pad(remainder)}`;
  }

  function mockBadge(label) {
    return `<span class="mock-badge">Mock · ${escapeHtml(label || "待接口确认")}</span>`;
  }

  function pendingTag(label) {
    return `<span class="pending-tag">${escapeHtml(label || "待接口确认")}</span>`;
  }

  function callout(message, type, mark) {
    const resolvedType = type || "";
    const iconName =
      resolvedType === "warning"
        ? "warning"
        : resolvedType === "success"
          ? "check"
          : resolvedType === "danger"
            ? "blocked"
            : mark === "!"
              ? "warning"
              : "info";
    return `
      <div class="callout ${escapeHtml(resolvedType)}">
        <span class="callout-mark" aria-hidden="true">${icon(iconName)}</span>
        <div class="callout-content">${message}</div>
      </div>
    `;
  }

  function topBar(options) {
    const left = options.backAction
      ? `<button class="back-button" type="button" data-action="${escapeHtml(
          options.backAction
        )}">${icon("chevronLeft")}<span>${escapeHtml(options.backLabel || "返回")}</span></button>`
      : `<span class="topbar-placeholder" aria-hidden="true"></span>`;
    const right = options.right || `<span class="topbar-placeholder" aria-hidden="true"></span>`;

    return `
      <header class="screen-top with-border">
        <div class="topbar-leading">${left}</div>
        <div class="topbar-title-group">
          <h1 class="topbar-title" id="page-title" tabindex="-1">${escapeHtml(options.title)}</h1>
          ${
            options.subtitle
              ? `<p class="topbar-subtitle">${escapeHtml(options.subtitle)}</p>`
              : ""
          }
        </div>
        <div class="topbar-trailing">${right}</div>
      </header>
    `;
  }

  function kvRow(label, value, pending) {
    return `
      <div class="kv-row">
        <span class="kv-label">${escapeHtml(label)}</span>
        <span class="kv-value">${escapeHtml(value)}${
          pending ? pendingTag("待接口确认") : ""
        }</span>
      </div>
    `;
  }

  function brandLockup() {
    return `
      <div class="brand-lockup">
        <div class="brand-mark" aria-hidden="true">译</div>
        <div class="brand-copy">
          <p class="brand-name">AI 实时电话翻译</p>
          <p class="brand-caption">成员 1 · 前端业务流原型</p>
        </div>
      </div>
    `;
  }

  function emptyState(title, description, mark) {
    const iconName =
      mark === "!" ? "warning" : mark === "?" ? "globe" : mark === "…" ? "waveform" : "inbox";
    return `
      <div class="empty-state">
        <div class="empty-mark${mark === "…" ? " is-loading" : ""}" aria-hidden="true">${icon(
          iconName
        )}</div>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(description)}</p>
      </div>
    `;
  }

  function directionOption(direction, selectedDirectionId) {
    const selected = direction.id === selectedDirectionId;
    return `
      <button
        class="choice-card"
        type="button"
        aria-pressed="${selected}"
        data-action="preset-direction"
        data-direction="${escapeHtml(direction.id)}"
      >
        <span class="choice-radio" aria-hidden="true">${icon("check")}</span>
        <span class="choice-main">
          <span class="choice-title">${escapeHtml(direction.label)}</span>
          <span class="choice-caption">${escapeHtml(direction.caption)}</span>
        </span>
      </button>
    `;
  }

  function selectPicker(options) {
    const pickerId = `picker-${options.id}`;
    const listboxId = `${pickerId}-listbox`;
    const labelId = `${pickerId}-label`;
    const items = Array.isArray(options.options) ? options.options : [];
    const selectedIndex = Math.max(
      0,
      items.findIndex((item) => item.value === options.selectedValue)
    );
    const selected = items[selectedIndex] || null;
    const disabled = Boolean(options.disabled) || !items.length;
    const displayValue = selected ? selected.label : options.emptyLabel || "暂无可用选项";

    const nativeOptions = items.length
      ? items
          .map(
            (item) =>
              `<option value="${escapeHtml(item.value)}"${
                selected && item.value === selected.value ? " selected" : ""
              }>${escapeHtml(item.label)}</option>`
          )
          .join("")
      : `<option value="">${escapeHtml(options.emptyLabel || "暂无可用选项")}</option>`;

    const optionRows = items
      .map((item, index) => {
        const isSelected = Boolean(selected && item.value === selected.value);
        return `
          <li
            class="picker-option${isSelected ? " is-selected" : ""}"
            id="${listboxId}-option-${index}"
            role="option"
            aria-selected="${isSelected}"
            data-picker-option
            data-value="${escapeHtml(item.value)}"
          >
            <span class="picker-option-label">${escapeHtml(item.label)}</span>
            <span class="picker-option-check" aria-hidden="true">${icon("check")}</span>
          </li>
        `;
      })
      .join("");

    return `
      <div class="field picker-field" data-picker>
        <span class="field-label" id="${labelId}">${escapeHtml(options.label)}</span>
        <select
          class="native-select"
          data-action-change="${escapeHtml(options.actionChange || "preset-contact")}"
          tabindex="-1"
          aria-hidden="true"
          ${disabled ? "disabled" : ""}
        >
          ${nativeOptions}
        </select>
        <div class="picker-control">
          <button
            class="picker-trigger"
            type="button"
            role="combobox"
            aria-labelledby="${labelId}"
            aria-haspopup="listbox"
            aria-expanded="false"
            aria-controls="${listboxId}"
            ${selected ? `aria-activedescendant="${listboxId}-option-${selectedIndex}"` : ""}
            data-picker-trigger
            ${disabled ? "disabled" : ""}
          >
            <span class="picker-value">${escapeHtml(displayValue)}</span>
            <span class="picker-chevron" aria-hidden="true">${icon("chevronDown")}</span>
          </button>
          <ul
            class="picker-menu"
            id="${listboxId}"
            role="listbox"
            aria-labelledby="${labelId}"
            hidden
          >
            ${optionRows}
          </ul>
        </div>
      </div>
    `;
  }

  views.components = {
    icon,
    moduleIcon,
    scenarioIcon,
    escapeHtml,
    formatDateTime,
    formatDuration,
    mockBadge,
    pendingTag,
    callout,
    topBar,
    kvRow,
    brandLockup,
    emptyState,
    directionOption,
    selectPicker,
  };
})(globalThis);
