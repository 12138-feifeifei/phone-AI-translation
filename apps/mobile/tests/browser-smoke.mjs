import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entryFile = path.resolve(__dirname, "../index.html");
const viewportWidth = Number(process.env.VIEWPORT_WIDTH) || 430;
const viewportHeight = Number(process.env.VIEWPORT_HEIGHT) || 932;
const screenshotDir = process.env.SCREENSHOT_DIR
  ? path.resolve(process.env.SCREENSHOT_DIR)
  : null;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function findBrowser() {
  const candidates = [
    process.env.EDGE_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ].filter(Boolean);

  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error("未找到 Edge 或 Chrome。可通过 EDGE_PATH 指定浏览器路径。");
  }
  return found;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close(() => resolve(port));
    });
  });
}

async function waitFor(check, description, timeoutMs = 6000) {
  const startedAt = Date.now();
  let lastError = null;
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const value = await check();
      if (value) {
        return value;
      }
    } catch (error) {
      lastError = error;
    }
    await delay(50);
  }
  throw new Error(
    `等待超时：${description}${lastError ? `（${lastError.message}）` : ""}`
  );
}

class CdpClient {
  constructor(webSocketUrl) {
    this.nextId = 1;
    this.pending = new Map();
    this.events = new Map();
    this.socket = new WebSocket(webSocketUrl);
    this.ready = new Promise((resolve, reject) => {
      this.socket.addEventListener("open", resolve, { once: true });
      this.socket.addEventListener("error", reject, { once: true });
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const request = this.pending.get(message.id);
        if (!request) {
          return;
        }
        this.pending.delete(message.id);
        if (message.error) {
          request.reject(new Error(message.error.message));
        } else {
          request.resolve(message.result);
        }
        return;
      }
      const handlers = this.events.get(message.method) || [];
      handlers.forEach((handler) => handler(message.params));
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const response = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (response.exceptionDetails) {
      throw new Error(
        response.exceptionDetails.exception?.description ||
          response.exceptionDetails.text ||
          "页面脚本执行失败"
      );
    }
    return response.result.value;
  }

  close() {
    this.socket.close();
  }
}

async function run() {
  if (screenshotDir) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  const port = await getFreePort();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "phone-ai-edge-"));
  const browser = findBrowser();
  const processHandle = spawn(
    browser,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDir}`,
      `--window-size=${viewportWidth},${viewportHeight}`,
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let cdp = null;
  try {
    const targets = await waitFor(
      async () => {
        const response = await fetch(`http://127.0.0.1:${port}/json/list`);
        if (!response.ok) {
          return null;
        }
        const list = await response.json();
        return list.find((target) => target.type === "page") || null;
      },
      "浏览器调试端口"
    );

    cdp = new CdpClient(targets.webSocketDebuggerUrl);
    await cdp.ready;
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: viewportWidth,
      height: viewportHeight,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await cdp.send("Page.navigate", { url: pathToFileURL(entryFile).href });

    async function routeIs(route) {
      return waitFor(
        async () =>
          (await cdp.evaluate(
            `document.querySelector(".device-frame")?.dataset.route === ${JSON.stringify(route)}`
          )) === true,
        `路由 ${route}`
      );
    }

    async function click(selector) {
      const clicked = await cdp.evaluate(`(() => {
        const element = document.querySelector(${JSON.stringify(selector)});
        if (!element) return false;
        element.click();
        return true;
      })()`);
      assert.equal(clicked, true, `应存在可点击元素：${selector}`);
    }

    async function screenshot(name) {
      if (!screenshotDir) {
        return;
      }
      const result = await cdp.send("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: false,
      });
      fs.writeFileSync(path.join(screenshotDir, `${name}.png`), Buffer.from(result.data, "base64"));
    }

    async function assertNoHorizontalOverflow(pageName) {
      const layout = await cdp.evaluate(`(() => {
        const offenders = [...document.querySelectorAll("*")]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.right > window.innerWidth + 1;
          })
          .slice(0, 8)
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              tag: element.tagName,
              className: typeof element.className === "string" ? element.className : "",
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width)
            };
          });
        return {
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          offenders
        };
      })()`);

      assert.ok(
        layout.scrollWidth <= layout.innerWidth + 1,
        `${pageName} 出现横向溢出：${JSON.stringify(layout)}`
      );
    }

    await routeIs("privacy");
    assert.match(
      await cdp.evaluate(`document.body.innerText`),
      /隐私与 AI 处理说明/
    );
    await assertNoHorizontalOverflow("privacy");
    await screenshot("01-privacy");

    await click('[data-action="privacy-decline"]');
    await routeIs("privacy-blocked");
    assert.match(await cdp.evaluate(`document.body.innerText`), /已停止使用/);
    await assertNoHorizontalOverflow("privacy-blocked");

    await click('[data-action="privacy-review"]');
    await routeIs("privacy");
    await click('[data-action="privacy-accept"]');
    await routeIs("auth");
    await assertNoHorizontalOverflow("auth");
    await screenshot("01b-auth");
    await click('[data-action="auth-mode"][data-mode="login"]');
    assert.equal(
      await cdp.evaluate(`!!document.querySelector('form[data-form="auth"] [name="displayName"]')`),
      false
    );
    await click('[data-action="auth-mode"][data-mode="register"]');

    await click('[data-action="auth-fill-demo"]');
    await cdp.evaluate(`document.querySelector('form[data-form="auth"]').requestSubmit()`);
    await routeIs("home");
    await assertNoHorizontalOverflow("home");
    await screenshot("02-home");

    await click('[data-action="open-module"][data-module="travel"]');
    await routeIs("module");
    await assertNoHorizontalOverflow("module");
    await click('[data-action="open-scenario"][data-scenario="travel-insurance"]');
    await routeIs("scenario-preset");
    await assertNoHorizontalOverflow("scenario-preset");
    await screenshot("03-scenario-preset");

    await click('[data-picker-trigger]');
    await waitFor(
      async () =>
        (await cdp.evaluate(
          `document.querySelector("[data-picker-trigger]")?.getAttribute("aria-expanded") === "true" && !document.querySelector(".picker-menu")?.hidden`
        )) === true,
      "联系人选择器展开"
    );
    const pickerLayout = await cdp.evaluate(`(() => {
      const menu = document.querySelector(".picker-menu").getBoundingClientRect();
      return {
        left: menu.left,
        right: menu.right,
        top: menu.top,
        bottom: menu.bottom,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight
      };
    })()`);
    assert.ok(
      pickerLayout.left >= 0 &&
        pickerLayout.right <= pickerLayout.viewportWidth + 1 &&
        pickerLayout.top >= 0 &&
        pickerLayout.bottom <= pickerLayout.viewportHeight + 1,
      `联系人选择器超出视口：${JSON.stringify(pickerLayout)}`
    );
    await cdp.evaluate(
      `document.querySelector("[data-picker-trigger]").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))`
    );
    await waitFor(
      async () =>
        (await cdp.evaluate(`document.querySelector(".picker-menu")?.hidden === true`)) === true,
      "联系人选择器 Escape 关闭"
    );
    await click('[data-picker-trigger]');
    await waitFor(
      async () =>
        (await cdp.evaluate(`document.querySelector(".picker-menu")?.hidden === false`)) === true,
      "联系人选择器再次展开"
    );
    await click("[data-picker-option]");
    await waitFor(
      async () =>
        (await cdp.evaluate(
          `document.querySelector("[data-picker-trigger]")?.getAttribute("aria-expanded") === "false"`
        )) === true,
      "联系人选择器选择后收起"
    );

    await cdp.evaluate(`(() => {
      const input = document.querySelector('[data-preset-term][data-field="preferred"]');
      input.value = "Santa Monica Pier";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    })()`);
    await click('[data-action="add-preset-term"]');
    assert.equal(
      await cdp.evaluate(`document.querySelectorAll("[data-preset-term][data-field=zh]").length`),
      9
    );

    await click('[data-action="start-scenario-call"]');
    await routeIs("call-preview");
    await assertNoHorizontalOverflow("call-preview");
    await screenshot("04-call-preview");

    await click('[data-action="end-mock-call"]');
    await routeIs("call-end");
    await assertNoHorizontalOverflow("call-end");

    await click("#save-recording");
    await waitFor(
      async () =>
        (await cdp.evaluate(
          `document.querySelector("#save-recording")?.checked === true && document.querySelector("#save-transcript")?.checked === false`
        )) === true,
      "只勾选原声录音"
    );
    await click("#save-transcript");
    await waitFor(
      async () =>
        (await cdp.evaluate(
          `document.querySelector("#save-recording")?.checked === true && document.querySelector("#save-transcript")?.checked === true`
        )) === true,
      "两项都勾选"
    );
    await screenshot("05-call-end");

    await click('[data-action="finalize-postcall"]');
    await waitFor(
      async () => (await cdp.evaluate(`document.body.innerText.includes("处理完成")`)) === true,
      "保存处理完成"
    );
    await assertNoHorizontalOverflow("call-end-finalized");

    await click('[data-action="open-history"]');
    await routeIs("history");
    await waitFor(
      async () =>
        (await cdp.evaluate(`document.querySelectorAll(".history-card").length >= 5`)) === true,
      "历史列表加载"
    );
    await assertNoHorizontalOverflow("history");
    await screenshot("06-history");

    await click(".history-card");
    await routeIs("history-detail");
    await waitFor(
      async () =>
        (await cdp.evaluate(`document.body.innerText.includes("原语言文本记录")`)) === true,
      "历史详情加载"
    );
    await assertNoHorizontalOverflow("history-detail");
    await screenshot("07-history-detail");

    await click('[data-action="request-delete-history"]');
    await waitFor(
      async () => (await cdp.evaluate(`!!document.querySelector(".modal-card")`)) === true,
      "删除确认弹窗"
    );
    await click('[data-action="confirm-delete-history"]');
    await routeIs("history");
    await waitFor(
      async () =>
        (await cdp.evaluate(`document.querySelectorAll(".history-card").length === 4`)) === true,
      "删除后返回列表"
    );

    console.log("PASS mobile browser smoke test");
  } finally {
    if (cdp) {
      try {
        await cdp.send("Browser.close");
      } catch {
        cdp.close();
      }
    }
    await delay(200);
    if (!processHandle.killed) {
      processHandle.kill();
    }
    const resolvedProfile = path.resolve(profileDir);
    const resolvedTemp = path.resolve(os.tmpdir());
    if (resolvedProfile.startsWith(resolvedTemp + path.sep)) {
      fs.rmSync(resolvedProfile, { recursive: true, force: true });
    }
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
