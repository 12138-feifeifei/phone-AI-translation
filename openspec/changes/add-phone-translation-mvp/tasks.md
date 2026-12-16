# Tasks

## 1. Final decisions and technical discovery

- [ ] 1.1 Record the final product decisions in a versioned decision note: pure AI, no human service, App-to-App only with both parties installed, inbound and outbound calls, iOS and Android, Chinese-English first version, and no regional English variants; verify PRD, proposal, specs, and design reference the same baseline
- [ ] 1.2 Define the first-version release gate as bidirectional audible Chinese-English translation for both incoming and outbound calls across iOS and Android; verify a one-direction, one-call-direction, or text-only candidate is rejected
- [ ] 1.3 Prototype at least two App-to-App signaling and realtime-media candidates on physical iOS and Android devices; verify incoming/outgoing calls, background alerting, audio focus, reconnect, and acceptable speech transport quality
- [ ] 1.4 Establish the audio threat model for source quarantine, temporary pending buffers, translated TTS egress, playback echo, and post-call artifacts; verify every raw-audio path has an owner and a release-blocking leak test
- [ ] 1.5 Calibrate semantic phrase/turn boundaries and bounded delay for Chinese-English word-order differences; verify the design rejects word-by-word TTS and defines measurable first-audible and completion times
- [ ] 1.6 Build a Chinese-English corpus covering US, UK, Australian, Indian, and other English accents as one English language, plus numbers, names, dates, addresses, noise, interruptions, and both call directions; verify no regional English variant is exposed as product configuration
- [ ] 1.7 Document signaling/media, ASR, MT, TTS, storage, encryption, and platform constraints; verify another contributor can reproduce the baseline tests and fixtures

## 2. Cross-platform foundation and privacy gate

- [ ] 2.1 Scaffold the iOS and Android clients plus account, consent, signaling, media, translation, scenario, and post-call services with development, test, and production configuration; verify all components build and start from documented commands
- [ ] 2.2 Add formatting, linting, type checking, unit, integration, device, audio-fixture, and security checks; verify the baseline commands pass on both mobile platforms
- [ ] 2.3 Implement onboarding that displays the current privacy agreement before account registration; verify no account can be created from the client or API without an accepted agreement version
- [ ] 2.4 Implement the decline path so a user who refuses the privacy agreement cannot register or use the App; verify the UI and account API both block access
- [ ] 2.5 Persist the accepted privacy agreement version and timestamp; verify registration, call eligibility, and audit services can retrieve the consent evidence
- [ ] 2.6 Treat the accepted agreement as the default authorization basis for AI processing, recording, and speech-to-text processing while keeping post-call save choices independent; verify the pre-registration agreement is the only consent gate required to begin a call
- [ ] 2.7 Enforce that both caller and recipient are registered, consented App users before any call can connect; verify an uninstalled, unregistered, or unconsented endpoint is rejected with a clear explanation
- [ ] 2.8 Implement onboarding permissions for notifications, microphone, and audio playback with denied, granted, and settings-recovery flows; verify a missing required permission cannot produce a false connected state
- [ ] 2.9 Document the privacy agreement, consent storage, permission behavior, and account eligibility rules; verify deployed copy and configuration match the approved text

## 3. App-to-App calling

- [ ] 3.1 Implement registered-user lookup and presence without exposing calls to ordinary PSTN or fixed-line numbers; verify only eligible App accounts can be selected
- [ ] 3.2 Implement outbound invitation, ringing, accept, decline, timeout, busy, unavailable, cancel, and failure outcomes; verify provider-independent state tests cover every result
- [ ] 3.3 Implement incoming-call alerts and accept/decline behavior on iOS and Android, including foreground, background, lock-screen, and cold-start paths where the platform permits; verify each path on physical devices
- [ ] 3.4 Implement the call state machine for idle, preparing, outgoing ringing, incoming ringing, connecting, connected, ending, ended, and failed; verify invalid transitions cannot activate voice translation
- [ ] 3.5 Implement duplicate-action protection for dial, accept, decline, and end; verify repeated taps or retries create at most one effective call transition
- [ ] 3.6 Implement cross-platform call interoperability for iOS-to-iOS, Android-to-Android, iOS-to-Android, and Android-to-iOS; verify all four pairings complete incoming and outbound calls
- [ ] 3.7 Implement connection-loss and reconnect behavior without replaying stale translated speech; verify outage tests leave call and translation states truthful
- [ ] 3.8 Document signaling, incoming-call behavior, platform limits, and failure mapping; verify sandbox calls reproduce the documented outcomes

## 4. Raw-voice quarantine and translated-audio delivery

- [ ] 4.1 Implement tagged source-audio ingress from each client so raw frames are accepted only by the trusted processing plane; verify the peer playback endpoint has no route for raw source frames
- [ ] 4.2 Implement translated-TTS-only egress so the Chinese participant receives only Chinese TTS and the English participant receives only English TTS for the opposite speaker; verify routing tests cover both call directions
- [ ] 4.3 Prove the outbound-call example end to end: the caller's Chinese original voice is fully blocked at the English recipient and the recipient hears only synthesized English translation
- [ ] 4.4 Prove the symmetric incoming English-to-Chinese path: the English speaker's raw voice is fully blocked at the Chinese recipient and the recipient hears only synthesized Chinese translation
- [ ] 4.5 Implement failure behavior that never falls back to raw source audio when segmentation, ASR, MT, or TTS is delayed or fails; verify fault-injection tests expose degraded direction instead of leaking raw audio
- [ ] 4.6 Add endpoint and server assertions plus audio fingerprint checks that detect raw source frames or assets on the peer path; verify any detected raw leak fails the call test
- [ ] 4.7 Document frame classification, allowed routes, encrypted transport, and the release-blocking raw-leak invariant; verify architecture and code references agree

## 5. Semantic Chinese-English voice-translation pipeline

- [ ] 5.1 Implement source-aware VAD and phrase or complete-turn segmentation for Chinese and English; verify silence, short phrases, long sentences, noise, double-talk, and rapid turns do not produce unstable word-by-word TTS
- [ ] 5.2 Implement streaming ASR with final-turn results, confidence, timestamps, cancellation, and empty/error handling; verify fixtures cover both languages and varied English accents
- [ ] 5.3 Implement Chinese-to-English and English-to-Chinese machine translation bound to stable turn identifiers; verify word-order-sensitive sentences are translated as a whole
- [ ] 5.4 Implement Chinese and English TTS with playback state, cancellation, completion, and failure reporting; verify English is one voice/language configuration with no US/UK/Australian locale selector
- [ ] 5.5 Enforce the semantic delay policy so bounded waiting is allowed for intelligibility while expired turns are cancelled; verify latency reports distinguish first-audible speech, full-turn completion, and stale suppression
- [ ] 5.6 Implement per-turn queues and current-turn priority for both directions; verify simultaneous events cannot cross languages, duplicate playback, or deliver TTS to the wrong participant
- [ ] 5.7 Reject disabled languages and language-pair attempts before connection; verify only `zh` and `en` are enabled in first-version configuration
- [ ] 5.8 Document segmentation, model-provider contracts, turn lifecycle, confidence, cancellation, and semantic latency; verify a staging configuration can disable a provider without enabling raw-audio fallback

## 6. Call controls, audio quality, and degradation

- [ ] 6.1 Build connected-call UI showing call state, each translation direction, processing state, mute, audio route, pause/resume, and end call; verify controls match the active state
- [ ] 6.2 Implement microphone mute independently from inbound translated playback; verify muting stops source capture for translation while the other direction remains observable
- [ ] 6.3 Implement pause and resume for voice translation without ending the call; verify paused TTS stops and resumed calls process only new speech
- [ ] 6.4 Implement interruption so a new utterance cancels or deprioritizes obsolete queued TTS in its direction; verify test events and audio recordings show the new turn is not blocked
- [ ] 6.5 Implement echo and self-listening prevention for earpiece, speaker, wired headset, Bluetooth, device switches, and the remote speaker; verify returned translated audio is not re-recognized as source speech
- [ ] 6.6 Implement direction-level degradation messages such as "the English recipient cannot hear your new translation" and "you cannot hear the new Chinese translation"; verify raw audio is never used as a fallback
- [ ] 6.7 Implement safe call termination so active and queued TTS, capture, signaling, and pending media stop or transition correctly; verify repeated end and network-loss tests
- [ ] 6.8 Document audio state, interruption, echo controls, audio routes, error copy, and kill switches; verify moderation can disable one direction without claiming the other direction or the call succeeded fully

## 7. Multi-module information architecture and retained scenarios

- [ ] 7.1 Build the product home with shopping, travel, study, and generic call entries without a single priority-user gate; verify users can switch modules freely
- [ ] 7.2 Implement module-to-sub-scenario hierarchy, including visa verification calls and overseas self-drive car-insurance calls under travel; verify each entry opens the correct preset
- [ ] 7.3 Implement editable scenario presets for terminology, critical-value categories, and quick expressions; verify the first version exposes only the Chinese-English pair and no regional English variant
- [ ] 7.4 Implement generic call preparation that does not claim scenario-specific terminology; verify it supports the same core Chinese-English voice translation
- [ ] 7.5 Retain visa verification as an English-path scenario and document Cantonese as a disabled future capability; verify first-version UI and acceptance reports do not claim Cantonese support
- [ ] 7.6 Retain overseas car-insurance terminology and ambiguity handling for the English path; verify unsupported local languages are blocked before calling
- [ ] 7.7 Add accessible labels, enlarged-text layouts, and non-color status cues for module, preset, and call preparation screens; verify with automated and manual accessibility checks

## 8. Post-call original recordings and original-language records

- [ ] 8.1 Implement an encrypted short-lived pending buffer for original source audio and source-language transcription during and immediately after a connected call; verify no peer endpoint can read it and expiry destroys it
- [ ] 8.2 Build the post-call screen with two independent controls: save original-voice recording and save original-language call record; verify neither control changes the other by default
- [ ] 8.3 Implement original-voice recording containing both participants' raw voices with speaker/channel timeline and excluding translated TTS; verify recorded fixtures contain no TTS segment
- [ ] 8.4 Implement call record generation containing each speaker's own source language in chronological order and excluding translated text; verify an English speaker produces English text and a Chinese speaker produces Chinese text
- [ ] 8.5 Implement and test all four save combinations: both, recording only, record only, and neither; verify unselected pending artifacts are discarded
- [ ] 8.6 Represent unrecognized turns as unavailable at their original order instead of inventing source text; verify partial-record tests
- [ ] 8.7 Implement pending-buffer expiry and deletion for declined artifacts; verify automatic expiry and user-choice cleanup tests
- [ ] 8.8 Associate saved artifacts with the authenticated user who selected save and implement deletion with retryable failure state; verify another account cannot access them
- [ ] 8.9 Document exactly what recording and record contain, pending-buffer life, ownership, deletion, and failure behavior; verify copy and storage tests match

## 9. Security, privacy, transparency, and operations

- [ ] 9.1 Encrypt call signaling, source ingress, translated TTS, pending buffers, recordings, and records in transit and at rest; verify cryptographic and key-management review
- [ ] 9.2 Keep provider credentials and signing keys out of mobile packages and enforce least-privilege service access; verify secret scans and authorization tests
- [ ] 9.3 Implement telemetry for direction, platform pair, call direction, semantic delay, cancellation, echo, raw-leak assertions, and failure category without conversation content by default; verify dashboards separate voice from optional text
- [ ] 9.4 Implement low-confidence and conflicting critical-value warnings for allowed scenario profiles; verify uncertain names, numbers, amounts, dates, and addresses are not shown as confirmed
- [ ] 9.5 Implement high-risk notices and an in-product report flow for voice, raw-leak, echo, delay, recognition, audio-route, recording, transcript, and privacy issues; verify reports need no content by default
- [ ] 9.6 Make call state, translation direction, incoming calls, privacy gate, errors, and save choices accessible to screen readers and enlarged text; verify manual accessibility review on iOS and Android
- [ ] 9.7 Document incident response, raw-leak escalation, account-consent audit, deletion retries, retention configuration, and provider shutdown procedures; verify operators can disable a provider without introducing raw-audio fallback

## 10. End-to-end release verification

- [ ] 10.1 Run a physical-device matrix covering iOS-to-iOS, Android-to-Android, iOS-to-Android, and Android-to-iOS for both incoming and outbound calls; verify Chinese-to-English and English-to-Chinese audible translation in every pairing
- [ ] 10.2 Run raw-voice-quarantine tests in every platform pairing and call direction; verify zero raw source frames or files are audible or accessible on the recipient side, and treat any leak as release-blocking
- [ ] 10.3 Run semantic phrase/turn tests for Chinese-English word-order cases, multi-turn conversations, interruptions, noise, and varied English accents; verify output is intelligible, bounded-delay, non-word-by-word, and free of stale replay
- [ ] 10.4 Run onboarding tests for privacy agreement acceptance and refusal; verify refusal blocks registration and all App use, acceptance is recorded, and both parties must satisfy the gate before connection
- [ ] 10.5 Run all four post-call save combinations on both platforms; verify recordings contain both original voices only and records contain each speaker's own source language only
- [ ] 10.6 Run audio-quality tests across earpiece, speaker, wired headset, Bluetooth, remote speaker, background/foreground transitions, and weak networks; verify no sustained echo, loop, wrong-direction audio, or duplicate playback
- [ ] 10.7 Run module and scenario usability tests; verify shopping, travel, study, visa verification, car insurance, and generic call are discoverable, editable where applicable, and never displace voice translation
- [ ] 10.8 Run first-version scenario acceptance for the enabled Chinese-English visa and car-insurance presets; verify critical-value uncertainty, ambiguity handling, and no unsupported official or coverage conclusion
- [ ] 10.9 Run load, soak, security, privacy, deletion, and disaster-recovery tests; verify capacity limits, encryption, access control, and retry behavior meet release thresholds
- [ ] 10.10 Perform final traceability review against the PRD and all specs; verify every current requirement maps to the final decisions and no obsolete assumption remains in product copy, configuration, tests, or release gates

## Workflow follow-up

- Review the finalized PRD and OpenSpec artifacts with the project team before implementation.
- Archive the change only after implementation and verification are complete.
