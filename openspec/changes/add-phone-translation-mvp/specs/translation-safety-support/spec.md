# Spec Delta

## Purpose

定义注册前隐私同意门禁、通话双方前置条件、权限与透明度、低置信和风险提示、可访问性及问题反馈，保障实时语音翻译在明确授权和可理解边界内运行。

## ADDED Requirements

### Requirement: Privacy agreement before registration
Before a user can register an App account, the system SHALL display the applicable privacy agreement and SHALL require explicit agreement before account creation or any App use.

#### Scenario: New user agrees before registration
- **WHEN** a new user reads the privacy agreement and explicitly agrees
- **THEN** the system records the agreement version and allows account registration to continue

#### Scenario: New user declines
- **WHEN** a new user declines the privacy agreement
- **THEN** the system does not create an account and blocks use of the App

#### Scenario: Agreement version is retained
- **WHEN** a user completes registration
- **THEN** the system retains evidence of the accepted privacy agreement version for that account

### Requirement: Default recording and transcription authorization
Subject to the terms in the accepted privacy agreement, accepting the agreement SHALL establish default authorization for AI call processing, recording, and speech-to-text transcription; the post-call save choices still determine which artifacts are retained.

#### Scenario: Consented user joins a call
- **WHEN** a registered user has accepted the privacy agreement and joins a translated call
- **THEN** the system treats recording and transcription processing as authorized under that agreement and does not require another consent gate before the call can begin

#### Scenario: User postpones save decision
- **WHEN** a connected call ends
- **THEN** the system can retain the encrypted pending artifacts required to offer separate post-call save choices

#### Scenario: User declines saving
- **WHEN** the user declines a post-call save choice
- **THEN** authorization to process the call does not require the system to retain that declined artifact

### Requirement: Both participants must satisfy the account gate
The system SHALL require both the caller and recipient to use registered accounts that accepted the privacy agreement before a translated call can be established.

#### Scenario: Recipient lacks an accepted agreement
- **WHEN** the intended recipient has not completed the privacy gate and registration
- **THEN** the system does not establish the translated call

#### Scenario: Caller's account is not eligible
- **WHEN** the calling account has not completed the required privacy gate or registration
- **THEN** the system does not start a translated call

### Requirement: Privacy agreement content
The privacy agreement SHALL explain in accessible language that call speech is processed by AI, original speech is blocked from the other party and replaced by translated voice, original audio and source-language text may be buffered, optional post-call artifacts may be saved, and the user has deletion controls.

#### Scenario: User reviews agreement details
- **WHEN** the user opens the privacy agreement or privacy details
- **THEN** the system explains the processing purposes, artifact types, optional save choices, service-provider categories, retention principle, and deletion path

### Requirement: Permission handling
The system SHALL request only device permissions needed for registration, incoming-call alerts, microphone capture, and translated-audio playback, and MUST explain how to recover when a required permission is denied.

#### Scenario: Microphone permission is denied
- **WHEN** the user denies a microphone permission required for source speech capture
- **THEN** the system explains the affected call capability and provides a settings recovery path before the call

#### Scenario: Notification or audio permission is denied
- **WHEN** the user denies a permission needed for incoming-call alerts or playback
- **THEN** the system explains which call behavior is unavailable and prevents a misleading connected-call state

### Requirement: Visible processing state
The system SHALL show a visible and accessible indicator while a connected call is processing speech for AI translation and MUST stop live processing after the call ends except for pending post-call artifact handling or saved content permitted by the user's choices.

#### Scenario: Translation is processing
- **WHEN** a connected call is capturing or translating speech
- **THEN** the call screen shows that AI processing is active

#### Scenario: Call ends and nothing is saved
- **WHEN** the call ends and the user declines both artifacts
- **THEN** live processing stops and no retained conversation artifact remains

### Requirement: Data access and deletion visibility
The system SHALL show each user only artifacts associated with that user's account and SHALL provide a clear deletion path for saved original-voice recordings and original-language records.

#### Scenario: User views saved artifacts
- **WHEN** the user opens saved call content
- **THEN** the system lists artifacts owned by that authenticated account

#### Scenario: Another user attempts access
- **WHEN** an account attempts to access an artifact not associated with it
- **THEN** the system denies access

### Requirement: Low-confidence critical information
When recognition or translation of a date, time, number, amount, address, name, or other critical value is uncertain, the system SHALL surface an uncertainty state and MUST NOT present it as confirmed.

#### Scenario: Critical value is low confidence
- **WHEN** a critical value falls below the configured quality threshold
- **THEN** the system marks the value as uncertain and offers repetition or clarification

#### Scenario: Critical values conflict
- **WHEN** source speech and translated output or different turns contain conflicting critical values
- **THEN** the system shows the conflict instead of silently selecting one value

### Requirement: High-risk warning
The system SHALL warn that automatic translation may be inaccurate and MUST NOT claim suitability as the sole communication channel for emergency, medical, legal, financial, or safety-critical decisions.

#### Scenario: High-risk content is detected
- **WHEN** a call or scenario involves emergency, medical, legal, financial, or safety-critical content
- **THEN** the system displays a warning to verify with the other party or an appropriate professional channel

### Requirement: Service quality feedback
The system SHALL let users report translation voice, raw-voice leakage, echo, latency, repetition, recognition, audio-route, recording, transcript, or privacy problems without requiring sensitive call content in the report.

#### Scenario: Report a voice-translation problem
- **WHEN** the user submits a problem report
- **THEN** the system lets the user select a category and exclude recording or transcript content by default

#### Scenario: Feedback submission fails
- **WHEN** a report cannot be submitted
- **THEN** the system preserves a retryable draft and does not show a false success state

### Requirement: Accessible status communication
The system SHALL communicate incoming calls, call state, processing direction, audio route, privacy gate, degraded state, errors, and save choices through accessible labels and MUST NOT rely on color alone.

#### Scenario: Screen reader is active
- **WHEN** a screen reader is used during registration, an incoming call, a connected call, or the post-call save screen
- **THEN** all primary states and controls expose readable labels and order

#### Scenario: Text is enlarged
- **WHEN** system text size is enlarged
- **THEN** call, translation, privacy, and save controls remain visible and operable

### Requirement: Content-minimized telemetry
Quality telemetry SHALL default to call direction, platform pair, language pair, latency, interruption, failure, and route metadata and MUST NOT include raw speech, full source text, or translated transcript by default.

#### Scenario: Send quality telemetry
- **WHEN** the system records a call-quality event
- **THEN** the event excludes raw audio and full conversation text unless a separate explicitly authorized diagnostic flow applies
