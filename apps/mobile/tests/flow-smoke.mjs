import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

require("../src/data/mock-data.js");
require("../src/services/mock-api.js");
require("../src/core/store.js");
require("../src/views/components.js");
require("../src/views/privacy.js");
require("../src/views/privacy-blocked.js");
require("../src/views/auth.js");
require("../src/views/home.js");
require("../src/views/module.js");
require("../src/views/scenario-preset.js");
require("../src/views/generic-preset.js");
require("../src/views/call-preview.js");
require("../src/views/call-end.js");
require("../src/views/history.js");
require("../src/views/history-detail.js");

const NS = globalThis.PhoneAI;
const data = NS.mockData;
const api = NS.createMockApi({ latencyMs: 0 });
const store = NS.createStore(api);

function renderCurrent(route) {
  const html = NS.views[route](store.getState());
  assert.equal(typeof html, "string");
  assert.ok(html.length > 200, `${route} 应输出完整页面`);
  return html;
}

async function run() {
  assert.equal(store.getState().route, "privacy");
  const privacyHtml = renderCurrent("privacy");
  assert.match(privacyHtml, /同意并继续注册/);
  assert.match(privacyHtml, /不同意并退出/);

  // 路由守卫：未同意隐私条约不能进入首页或注册页。
  store.actions.navigate("home");
  assert.equal(store.getState().route, "privacy");
  store.actions.navigate("auth");
  assert.equal(store.getState().route, "privacy");

  // 拒绝隐私条约必须阻断全部 App 路由。
  store.actions.declinePrivacy();
  assert.equal(store.getState().route, "privacy-blocked");
  assert.equal(store.getState().auth.user, null);
  store.actions.navigate("home");
  assert.equal(store.getState().route, "privacy-blocked");
  renderCurrent("privacy-blocked");

  // 重新查看并同意后，只能先进入注册/登录页。
  store.actions.reviewPrivacy();
  assert.equal(store.getState().route, "privacy");
  store.actions.acceptPrivacy();
  assert.equal(store.getState().route, "auth");
  assert.equal(store.getState().privacy.accepted, true);
  store.actions.navigate("home");
  assert.equal(store.getState().route, "auth");
  renderCurrent("auth");

  // 注册完成并进入多模块首页。
  await store.actions.submitAuth({
    displayName: "林晨",
    account: "demo@example.test",
    password: "demo-pass",
  });
  assert.equal(store.getState().route, "home");
  assert.equal(store.getState().auth.user.displayName, "林晨");
  const homeHtml = renderCurrent("home");
  for (const label of ["购物", "旅游", "学习", "通用翻译电话"]) {
    assert.match(homeHtml, new RegExp(label));
  }

  // 旅游模块必须保留签证电调与国外自驾游车险。
  store.actions.openModule("travel");
  assert.equal(store.getState().route, "module");
  const travelHtml = renderCurrent("module");
  assert.match(travelHtml, /签证电调/);
  assert.match(travelHtml, /国外自驾游车险/);
  assert.match(travelHtml, /粤语电调/);

  // 场景预设：中英方向、术语、关键信息均可编辑。
  store.actions.openScenario("travel-insurance");
  assert.equal(store.getState().route, "scenario-preset");
  const presetHtml = renderCurrent("scenario-preset");
  assert.match(presetHtml, /中文 ⇄ 英语/);
  assert.match(presetHtml, /免赔额/);
  assert.match(presetHtml, /保障日期/);
  assert.doesNotMatch(presetHtml, /美式|英式|澳式|en-US|en-GB|en-AU/);
  assert.doesNotMatch(JSON.stringify(data), /en-US|en-GB|en-AU/i);

  store.actions.setPresetDirection("en-to-zh");
  assert.equal(store.getState().presetDraft.directionId, "en-to-zh");
  store.actions.setPresetDirection("zh-to-en");

  const firstTerm = store.getState().presetDraft.terms[0];
  store.actions.updatePresetTerm(firstTerm.id, "preferred", "Santa Monica Pier");
  assert.equal(
    store.getState().presetDraft.terms.find((term) => term.id === firstTerm.id).preferred,
    "Santa Monica Pier"
  );
  const originalTermCount = store.getState().presetDraft.terms.length;
  store.actions.addPresetTerm();
  assert.equal(store.getState().presetDraft.terms.length, originalTermCount + 1);
  store.actions.removePresetTerm(store.getState().presetDraft.terms.at(-1).id);
  assert.equal(store.getState().presetDraft.terms.length, originalTermCount);

  const originalInfoCount = store.getState().presetDraft.keyInfo.length;
  store.actions.addPresetKeyInfo();
  const addedInfo = store.getState().presetDraft.keyInfo.at(-1);
  store.actions.updatePresetKeyInfo(addedInfo.id, "label", "保单号");
  store.actions.updatePresetKeyInfo(addedInfo.id, "value", "待补充");
  assert.equal(store.getState().presetDraft.keyInfo.length, originalInfoCount + 1);
  store.actions.removePresetKeyInfo(addedInfo.id);

  const savedPreset = await store.actions.savePreset();
  assert.ok(savedPreset.presetId);

  // 进入通话占位，再进入通话结束页。
  await store.actions.startScenarioCall();
  assert.equal(store.getState().route, "call-preview");
  assert.equal(store.getState().callPreview.scenarioId, "travel-insurance");
  const callHtml = renderCurrent("call-preview");
  assert.match(callHtml, /我将听到/);
  assert.match(callHtml, /对方将听到/);
  assert.match(callHtml, /不播放对方原声/);

  store.actions.endMockCall();
  assert.equal(store.getState().route, "call-end");
  assert.equal(store.getState().postCall.selections.saveRecording, false);
  assert.equal(store.getState().postCall.selections.saveTranscript, false);
  const endHtml = renderCurrent("call-end");
  assert.match(endHtml, /保存原声录音/);
  assert.match(endHtml, /保存原语言文本记录/);

  // 两项勾选互不联动。
  store.actions.setPostCallSelection("saveRecording", true);
  assert.equal(store.getState().postCall.selections.saveRecording, true);
  assert.equal(store.getState().postCall.selections.saveTranscript, false);
  store.actions.setPostCallSelection("saveTranscript", true);
  assert.equal(store.getState().postCall.selections.saveRecording, true);
  assert.equal(store.getState().postCall.selections.saveTranscript, true);
  store.actions.setPostCallSelection("saveRecording", false);
  assert.equal(store.getState().postCall.selections.saveRecording, false);
  assert.equal(store.getState().postCall.selections.saveTranscript, true);
  store.actions.setPostCallSelection("saveRecording", true);

  await store.actions.finalizePostCall();
  assert.equal(store.getState().postCall.finalized, true);
  assert.equal(store.getState().postCall.result.savedIds.length, 2);
  assert.equal(store.getState().postCall.result.saved.recording, true);
  assert.equal(store.getState().postCall.result.saved.transcript, true);
  renderCurrent("call-end");

  const savedIds = store.getState().postCall.result.savedIds;
  await store.actions.finalizePostCall();
  assert.equal(store.getState().postCall.result.savedIds.length, savedIds.length);

  // 历史列表、详情、删除。
  await store.actions.openHistory();
  assert.equal(store.getState().route, "history");
  assert.equal(store.getState().history.items.length, 5);
  const historyHtml = renderCurrent("history");
  assert.match(historyHtml, /国外自驾游车险 · 原声录音/);

  const createdItems = store
    .getState()
    .history.items.filter((item) => savedIds.includes(item.id));
  const recordingItem = createdItems.find((item) => item.type === "recording");
  const transcriptItem = createdItems.find((item) => item.type === "transcript");
  assert.ok(recordingItem);
  assert.ok(transcriptItem);
  assert.equal(recordingItem.includesTranslatedTts, false);

  assert.ok(Array.isArray(transcriptItem.turns));
  assert.ok(transcriptItem.turns.some((turn) => turn.languageCode === "zh"));
  assert.ok(transcriptItem.turns.some((turn) => turn.languageCode === "en"));
  assert.ok(transcriptItem.turns.some((turn) => turn.unavailable === true));

  await store.actions.openHistoryDetail(recordingItem.id);
  assert.equal(store.getState().route, "history-detail");
  assert.equal(store.getState().history.detail.type, "recording");
  const recordingDetailHtml = renderCurrent("history-detail");
  assert.match(recordingDetailHtml, /不包含 AI 翻译语音/);

  store.actions.backToHistory();
  await store.actions.openHistoryDetail(transcriptItem.id);
  assert.equal(store.getState().history.detail.type, "transcript");
  const transcriptDetailHtml = renderCurrent("history-detail");
  assert.match(transcriptDetailHtml, /中文/);
  assert.match(transcriptDetailHtml, /English/);
  assert.match(transcriptDetailHtml, /内容不可用/);

  store.actions.requestDeleteHistory();
  assert.equal(store.getState().ui.modal.type, "delete-history");
  await store.actions.confirmDeleteHistory();
  assert.equal(store.getState().route, "history");
  assert.equal(store.getState().history.items.length, 4);
  assert.equal(
    store.getState().history.items.some((item) => item.id === transcriptItem.id),
    false
  );

  // 两项都不保存时，不产生新的历史保存项。
  await store.actions.startScenarioCall();
  store.actions.endMockCall();
  await store.actions.finalizePostCall();
  assert.equal(store.getState().postCall.result.savedIds.length, 0);
  assert.deepEqual(store.getState().postCall.result.cleared.sort(), [
    "recording_pending_buffer",
    "transcript_pending_buffer",
  ]);
  await store.actions.openHistory();
  assert.equal(store.getState().history.items.length, 4);

  // 枚举其余保存组合：只保存录音、只保存原语言记录。
  await store.actions.startScenarioCall();
  store.actions.endMockCall();
  store.actions.setPostCallSelection("saveRecording", true);
  await store.actions.finalizePostCall();
  assert.deepEqual(store.getState().postCall.result.saved, {
    recording: true,
    transcript: false,
  });
  assert.equal(store.getState().postCall.result.savedIds.length, 1);
  await store.actions.openHistory();
  const recordingOnlyId = store.getState().postCall.result.savedIds[0];
  assert.equal(
    store.getState().history.items.find((item) => item.id === recordingOnlyId).type,
    "recording"
  );
  assert.equal(store.getState().history.items.length, 5);

  await store.actions.startScenarioCall();
  store.actions.endMockCall();
  store.actions.setPostCallSelection("saveTranscript", true);
  await store.actions.finalizePostCall();
  assert.deepEqual(store.getState().postCall.result.saved, {
    recording: false,
    transcript: true,
  });
  assert.equal(store.getState().postCall.result.savedIds.length, 1);
  await store.actions.openHistory();
  const transcriptOnlyId = store.getState().postCall.result.savedIds[0];
  assert.equal(
    store.getState().history.items.find((item) => item.id === transcriptOnlyId).type,
    "transcript"
  );
  assert.equal(store.getState().history.items.length, 6);

  // 签证电调保留粤语规划，但第一版只开放中英路径。
  store.actions.openModule("travel");
  store.actions.openScenario("travel-visa");
  assert.equal(store.getState().route, "scenario-preset");
  const visaPresetHtml = renderCurrent("scenario-preset");
  assert.match(visaPresetHtml, /中文 ⇄ 英语/);
  assert.match(visaPresetHtml, /粤语暂不可用/);

  // 通用翻译电话不加载场景术语，但仍进入同一套中英通话与保存流程。
  store.actions.openGenericCall();
  assert.equal(store.getState().route, "generic-preset");
  assert.match(renderCurrent("generic-preset"), /不启用.*场景术语/);
  store.actions.startGenericCall();
  assert.equal(store.getState().route, "call-preview");
  assert.equal(store.getState().callPreview.scenarioId, "generic");

  // 独立验证登录入口，且登录前同样受隐私门禁保护。
  const loginStore = NS.createStore(NS.createMockApi({ latencyMs: 0 }));
  loginStore.actions.acceptPrivacy();
  loginStore.actions.setAuthMode("login");
  await loginStore.actions.submitAuth({
    account: "demo@example.test",
    password: "demo-pass",
  });
  assert.equal(loginStore.getState().route, "home");
  assert.equal(loginStore.getState().auth.mode, "login");

  console.log("PASS mobile flow smoke test");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
