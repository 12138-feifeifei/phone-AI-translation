# Design

## Context

See `proposal.md` for motivation and final product scope. This is a greenfield design for a pure-AI phone translation product in which both participants install the designated App on iOS or Android. There is no ordinary PSTN bridge requirement and no scenario in which an uninstalled counterpart receives raw or translated audio through this product.

The first-version translation scope is bidirectional Chinese-English. English is a single language capability regardless of regional accent or vocabulary; the system does not model English locale variants. Cantonese, other foreign languages, and additional Chinese varieties remain roadmap capabilities and must not leak into first-version acceptance claims.

The core media contract is stricter than a normal voice call: a participant's original voice MUST NOT be delivered as call audio to the other participant. Each original stream enters the AI processing path, is translated at a complete phrase or semantic-turn boundary, synthesized in the recipient's language, and delivered to the recipient's App. A semantic turn may wait long enough to preserve meaning; word-by-word or unstable partial-word speech is not an acceptable strategy.

## Goals / Non-Goals

**Goals:**

- Deliver audible Chinese-English voice translation in both directions for both outbound and incoming App-to-App calls.
- Support iOS and Android and every cross-platform pairing between them.
- Guarantee direction isolation so raw source audio is never played to the other party when translation is active.
- Segment on complete phrases or intent-bearing turns so target-language word order remains intelligible.
- Let each participant independently decide after the call whether to save original-voice recording and whether to save an original-language text record.
- Enforce privacy agreement before account registration and use that agreement as the default authorization basis for recording and transcription, while preserving the post-call save choice.
- Represent multiple user-group modules without forcing a single priority group.
- Preserve structured scenario plans for shopping, travel, study, visa verification calls, and overseas self-drive travel-insurance calls.

**Non-Goals:**

- Calling ordinary phones or fixed lines whose owners have not installed the App.
- Human interpretation, human call placement, or human fallback.
- Word-by-word simultaneous interpretation that changes word order before meaning is stable.
- Recordings or records containing translated TTS/translated text as substitutes for source material.
- First-version Cantonese translation or additional foreign languages.
- A single designated primary user segment that overrides other modules.
- Subtitle-only operation as a valid translation experience.

## Decisions

### App-to-App voice transport instead of PSTN injection

Both clients register with the translation service and establish a direct or server-relayed real-time call session. A caller selects another registered App user and places an outbound call; the recipient receives an incoming-call screen and accepts or declines. The symmetric flow applies when either party is the callee.

The media plane never routes a participant's microphone stream directly to the other participant. Instead:

1. Each client captures its local speaker and sends encrypted source audio only to the trusted processing plane.
2. The processing plane performs source-aware VAD, phrase/turn segmentation, ASR, translation, and TTS.
3. Only synthesized audio in the recipient's language is delivered to the recipient client for playback.
4. The source audio stream remains isolated from the recipient endpoint and from that recipient's playback path.

**Rationale:** Requiring the designated App on both sides removes PSTN audio-injection ambiguity and creates a controllable boundary for blocking raw source audio.

**Alternatives considered:**

- Bridge a PSTN call through a virtual number: rejected because it does not satisfy the requirement that both call participants install and use the designated App.
- Play original audio and translated audio together: rejected because the user decision requires the counterpart's original voice to be fully blocked.
- Have one client capture speaker output: rejected because it mixes both voices, noise, and playback and cannot guarantee direction isolation.

### Explicit source quarantine and translated-audio-only delivery

The session contract tags every frame and turn with participant ID, call direction, source language, target language, turn ID, and processing state. Audio sent to the peer endpoint is marked `translated_tts_only`. Raw source frames have no route to the peer client.

The processing plane applies a release invariant: for each direction, the peer playback path can read only completed TTS assets belonging to accepted turns. A leaked raw frame or a non-TTS asset is a release-blocking defect. Speaker echo returned to a microphone is rejected through wake playback gating, source fingerprints, AEC, and VAD suppression.

### Semantic phrase/turn translation rather than per-word speech

Chinese and English differ in word order. The pipeline uses VAD plus short semantic-boundary buffering to form a phrase or complete intent-bearing turn. ASR may stream internally, but translation and outbound TTS are committed only when the segment is stable enough to preserve meaning. A bounded delay is allowed and is preferred over reversed, fragmented, or misleading word-by-word output.

The turn state machine is:

`listening -> segmenting -> recognizing -> translating -> synthesizing -> speaking -> completed`

Additional states are:

`interrupted | cancelled | stale | degraded | failed`

A new turn from the same speaker supersedes stale queued work. Interruption, pause, hang-up, or direction failure cancels non-current TTS. The voice contract records first-audible time and completion time separately, and speech is never measured only as text latency.

### First-version language model

The call profile stores `zh` and `en` as the only enabled translation pair. English has no `en-US`, `en-GB`, or other locale selector in product configuration or acceptance. Accent variation is handled inside English ASR/TTS quality evaluation rather than as separate product variants.

The language registry is extensible so future scenarios can add languages or Chinese varieties behind versioned quality gates. A disabled language, pair, or regional variant cannot be selected or opened in production. Visa-verification Cantonese support remains represented in scenario planning but is disabled in first-version UI and acceptance.

### Pure AI processing

No human operator, interpreter, or call agent participates in the media path. A failure in ASR, translation, or TTS is surfaced as a degraded direction or failed translated call; it is never silently repaired by a person.

### Multi-module information architecture

The product home is organized by user-group modules rather than one priority persona. The first-level sections include shopping, travel, study, and a generic translation-call entry. Each first-level module contains sub-scenarios. Opening a sub-scenario loads an editable profile containing terms, critical-value policy, and quick expressions, while the actual call remains a normal App-to-App translated call.

The travel module retains visa verification and overseas self-drive car-insurance purchase as structured scenario definitions. For first-version English releases, those profiles operate on Chinese-English calls only. Cantonese visa-call requirements remain in the roadmap and are feature-flagged off.

### Post-call pending buffer and independent save choices

Immediately after a connected call ends, the client shows two independent controls:

- Save original-voice recording.
- Save original-language call record.

To make a post-call decision possible, original source audio and source-language transcription results may exist in a short-lived encrypted pending buffer while the call is active and until the user completes the post-call choice. This processing is covered by the pre-registration privacy agreement. If neither artifact is saved, the pending buffer is destroyed. If only one is saved, the other is destroyed.

Saved recording contains both participants' original voices and their channel/speaker timeline, never translated TTS. Saved record contains chronological source-language text for each speaker, for example English for the English speaker and Chinese for the Chinese speaker. It does not store translated output as the call record.

Each participant's choices are associated with that participant's authenticated account. The design does not assume raw artifacts can be shared with another account unless a later sharing feature is explicitly specified.

### Registration-before-use privacy gate

The onboarding flow shows the current privacy agreement before account creation. Accepting records the agreement version and authorizes AI processing, temporary buffering, and potential recording/transcription under the disclosed rules. Declining prevents account registration and all App use.

Because both call participants must install the App and complete this gate, a call endpoint without a registered, consented account cannot be dialed or accepted. The UI still shows transparent processing indicators during calls, while the binding consent gate occurs before registration.

### Call and processing states

Call states:

`idle -> preparing -> outgoing_ringing | incoming_ringing -> connecting -> connected -> ending -> ended | failed`

For incoming calls, acceptance moves from `incoming_ringing` to `connecting`; decline moves to `ended`.

Each translation direction reports its own state:

`idle | listening | segmenting | translating | synthesizing | speaking | paused | interrupted | degraded | stopped | error`

The UI distinguishes:

- What the local participant is hearing from the peer.
- What the peer is hearing from the local participant.
- Whether controls affect the source microphone, translated playback, or the call itself.

### Processing components

- Identity/consent service: account state, agreement version, and consent prerequisite checks.
- Call signaling service: presence, registered-user lookup, incoming/outgoing invitation, accept/decline, reconnect, and termination.
- Realtime media service: encrypted source ingress from clients, TTS-only egress to peers, playback gating, and call timeline events.
- Translation orchestrator: phrase/turn segmentation, ASR, Chinese-English MT, TTS, cancellation, and stale-turn suppression.
- Scenario service: modules, sub-scenarios, editable profiles, terminology, critical-value policies, and language gates.
- Post-call artifact service: temporary encrypted pending buffers, independent save selection, original-voice recording storage, original-language transcript storage, and deletion.

Provider selection for signaling, media transport, ASR, MT, TTS, and storage remains replaceable behind these boundaries.

## Data Model

- Account: identity, registration state, privacy agreement version, accepted timestamp, and enabled capabilities.
- Call: call ID, initiator, callee, direction (`outbound` or `inbound` relative to user), state, participants, start/end timestamps, platform pair, and failure reason.
- Translation turn: call ID, speaker ID, recipient ID, source language, target language, segment boundary, source text, translated text, TTS state, interruption state, and timings.
- Media frame metadata: call ID, participant ID, stream kind, sequence, timestamp, source/target language, and route classification.
- Pending post-call buffer: encrypted source audio segments, source-language text segments, speaker labels, retention deadline, and per-participant choice state.
- Saved recording: call metadata, original-voice media for both participants, speaker timeline, and creation metadata; no translated TTS.
- Saved record: call metadata and chronological original-language text by speaker, including missing-turn markers; no translated transcript.
- Scenario profile: module ID, sub-scenario ID, enabled language pair, terminology version, critical-value policy, and quick-expression set.
- Deletion job: artifact IDs, requester, state, attempts, and result.
- Quality telemetry: direction, platform pair, latency, interruption, echo, failure category, and model version without raw content by default.

## Risks / Trade-offs

- Both parties must install the App, reducing addressable contacts -> Keep the contract explicit and design invitation/registration education rather than introducing raw PSTN fallback.
- Semantic buffering increases perceived delay -> Calibrate phrase boundaries and expose translating/speaking states; judge quality by intelligibility rather than minimum token latency.
- Speaker playback can re-enter a microphone and create loops -> Gate playback, use AEC/source fingerprints, suppress returned translated audio, and test all audio routes.
- Background execution differs between iOS and Android -> Validate incoming-call signaling, audio focus, microphone use, and playback on supported OS versions before release.
- Temporary buffering for post-call choice carries privacy risk -> Encrypt buffers, minimize retention window, isolate from peer routes, expire automatically, and audit deletion.
- Independent save choices can create asymmetric saved artifacts -> Bind each artifact to the choosing account, show exactly what will be saved, and never infer one choice from the other.
- Translation errors can alter names, numbers, locations, or commitments -> Preserve source evidence during processing, mark low-confidence critical values, and avoid unsupported certainty in scenario profiles.
- English accent diversity can be mistaken for multiple language variants -> Treat all accents as English during product selection while measuring accent coverage in the hidden quality corpus.
- First-version English-only scope may conflict with broader scenarios -> Retain scenario definitions and feature-flag future languages so the roadmap is not deleted or misrepresented as available.

## Migration Plan

1. Implement account registration and the pre-registration privacy gate on both iOS and Android.
2. Build registered-user discovery, outbound/incoming signaling, call acceptance, and TTS-only media routing.
3. Prove Chinese-English bidirectional semantic-turn translation with raw-voice quarantine on real devices.
4. Add interruption, stale-turn suppression, echo control, pause/mute, and direction-level degradation.
5. Add multi-module navigation and editable English-path scenario profiles, including planning entries for visa verification and overseas car insurance.
6. Add temporary buffers and independent post-call save choices for original-voice recording and original-language record.
7. Run cross-platform, cross-direction, privacy-gate, save-combination, semantic-delay, and raw-leak acceptance suites.
8. Keep Cantonese and other languages disabled; enable them only through future changes with separate quality and acceptance gates.

## Open Questions

- Which real-time signaling/media provider and audio codecs best meet the iOS and Android background-call constraints?
- What numeric first-audible and completion-delay thresholds should apply after semantic buffering is calibrated?
- What exact automatic-expiry window should apply to pending post-call buffers before the user makes a save choice?
- What account identifier model should users see when selecting a registered callee?
