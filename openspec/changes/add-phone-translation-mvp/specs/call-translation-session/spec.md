# Spec Delta

## Purpose

定义双方安装指定 App 后的呼入、呼出和实时通话行为，确保中英双方只听见 AI 翻译后的目标语言语音，并以完整语意播报而非逐词翻译。

## ADDED Requirements

### Requirement: Registered-App participants only
The system SHALL place or accept translated calls only between authenticated users who have installed the designated App, completed registration, accepted the required privacy agreement, and granted required call permissions on iOS or Android.

#### Scenario: Call a registered App user
- **WHEN** an authenticated caller selects another registered and consented App user
- **THEN** the system can initiate an App-to-App translated call

#### Scenario: Recipient has not installed or consented
- **WHEN** the intended recipient is not a registered user with accepted privacy terms
- **THEN** the system does not connect the call and explains that both parties must install and register in the App

### Requirement: Outbound translated calls
The system SHALL let a registered user place an outbound call to another registered user and SHALL display ringing, connected, declined, unavailable, ended, and failed outcomes.

#### Scenario: Outbound call connects
- **WHEN** the caller places a call and the recipient accepts
- **THEN** the call becomes connected and the system prepares bidirectional voice translation

#### Scenario: Outbound call is declined or unanswered
- **WHEN** the recipient declines or the invitation expires
- **THEN** the system ends the attempt with the actual outcome and does not create a connected-call artifact

### Requirement: Incoming translated calls
The system SHALL receive incoming App-to-App translated calls, alert the registered recipient, and let the recipient accept or decline before any translation session becomes active.

#### Scenario: Incoming call is accepted
- **WHEN** the recipient accepts an incoming call from another registered user
- **THEN** the call becomes connected and uses the same bidirectional voice-translation contract as an outbound call

#### Scenario: Incoming call is declined
- **WHEN** the recipient declines the incoming call
- **THEN** the call ends without processing a live translation session

### Requirement: Pure AI call translation
The system SHALL process all translated speech with AI and MUST NOT add a human operator, interpreter, call agent, or human fallback to the call path.

#### Scenario: Translation services are available
- **WHEN** a connected call is translated
- **THEN** every delivered translated turn is produced by the automated speech, translation, and synthesis pipeline

#### Scenario: Automated translation fails
- **WHEN** the automated pipeline cannot translate a turn or direction
- **THEN** the system reports the affected direction as degraded or failed and does not route the call to a human

### Requirement: First-version Chinese-English pair
The system SHALL enable only bidirectional Chinese-English voice translation in the first version and MUST NOT distinguish or configure regional English variants such as US, UK, or Australian English.

#### Scenario: Place a supported call
- **WHEN** a Chinese speaker and an English speaker connect
- **THEN** each direction translates between Chinese and English

#### Scenario: English accent differs
- **WHEN** one participant uses a different English regional accent
- **THEN** the system keeps English selected as the same language and does not ask for a regional variant

#### Scenario: Unsupported language is requested
- **WHEN** a participant requires a language other than Chinese or English
- **THEN** the system does not start a translated call for that language

### Requirement: Original voice blocking
In each translated direction, the system MUST NOT deliver the speaker's original voice to the recipient as call audio; the recipient SHALL receive only synthesized translation for that direction.

#### Scenario: Outbound caller speaks Chinese
- **WHEN** the caller speaks Chinese during a connected call
- **THEN** the English-speaking recipient hears synthesized English translation and does not hear the caller's raw Chinese voice

#### Scenario: Incoming English speaker speaks
- **WHEN** the English speaker talks during the connected call
- **THEN** the Chinese-speaking recipient hears synthesized Chinese translation and does not hear the raw English voice

#### Scenario: Translation is delayed or unavailable
- **WHEN** a turn's translation is pending or fails
- **THEN** the system does not fall back by playing the speaker's raw voice to the recipient

### Requirement: Semantic phrase or turn translation
The system SHALL segment source speech into phrases or complete intent-bearing turns and SHALL translate only stable segments; it MUST NOT produce word-by-word translated speech that breaks target-language word order.

#### Scenario: Chinese sentence has English word-order differences
- **WHEN** a Chinese speaker completes a phrase or turn whose English order differs from Chinese
- **THEN** the system may allow bounded buffering delay and speaks a complete intelligible English translation

#### Scenario: English sentence has Chinese word-order differences
- **WHEN** an English speaker completes a phrase or turn whose Chinese order differs from English
- **THEN** the system translates the stable segment as a whole instead of emitting per-word Chinese audio

#### Scenario: Speech is still in progress
- **WHEN** the speaker has not yet produced a stable translatable segment
- **THEN** the system keeps the direction in listening or segmenting state and does not emit unstable word-by-word TTS

### Requirement: Bidirectional translated voice delivery
The system SHALL deliver Chinese TTS to the Chinese-speaking participant and English TTS to the English-speaking participant, with each direction independently observable.

#### Scenario: English-to-Chinese delivery
- **WHEN** the English speaker's turn is translated successfully
- **THEN** the Chinese-speaking participant hears Chinese synthesized translation

#### Scenario: Chinese-to-English delivery
- **WHEN** the Chinese speaker's turn is translated successfully
- **THEN** the English-speaking participant hears English synthesized translation

#### Scenario: Alternating conversation
- **WHEN** participants complete multiple alternating turns
- **THEN** translated speech is delivered to the correct recipient in conversational order without crossing directions

### Requirement: Cross-platform calling
The system SHALL support outbound and incoming translated calls on both iOS and Android, including iOS-to-iOS, Android-to-Android, iOS-to-Android, and Android-to-iOS combinations.

#### Scenario: Call across platforms
- **WHEN** an iOS user and an Android user connect in either call direction
- **THEN** both parties receive the same bidirectional translated-voice behavior

### Requirement: Call controls and state visibility
The system SHALL expose call state, direction-specific translation state, mute, audio route, translation pause or resume, and end-call controls, and MUST disable controls that are invalid for the current state.

#### Scenario: Connected call controls
- **WHEN** a call is connected
- **THEN** the user can see call and translation states and can mute, change audio route, pause or resume translation, and end the call

#### Scenario: Repeated end or dial action
- **WHEN** the user rapidly repeats an end-call or dial action
- **THEN** the system performs at most one effective state transition and does not create a duplicate call

### Requirement: Interruption and stale-turn suppression
The system SHALL stop or cancel stale synthesized speech when a new relevant turn begins, the user pauses translation, or the call ends, and MUST NOT replay expired translations as current conversation.

#### Scenario: User begins a new turn
- **WHEN** a participant begins a new utterance while older TTS is queued or playing
- **THEN** obsolete queued audio is cancelled and the current turn receives priority

#### Scenario: Network recovers
- **WHEN** a connection interruption ends
- **THEN** the system resumes with new speech and does not replay expired turns as current speech

#### Scenario: Call ends
- **WHEN** either participant ends the call
- **THEN** active and queued TTS stops immediately

### Requirement: Echo and self-listening prevention
The system SHALL prevent translated playback that returns through speakers, headsets, Bluetooth, or device routing from being treated as a new source turn or replayed as another translation.

#### Scenario: Local speaker playback returns to microphone
- **WHEN** translated audio is played over a speaker and re-enters the local microphone
- **THEN** the system does not recognize that returned TTS as the user's new source speech

#### Scenario: Remote speaker playback returns through call audio
- **WHEN** the recipient's device plays translated TTS on speaker
- **THEN** the system avoids a repeated translation loop

### Requirement: Translation pause and microphone mute
The system SHALL let the user pause translated voice processing and separately mute source microphone input without ending the connected call.

#### Scenario: Pause translation
- **WHEN** the user pauses translation during a connected call
- **THEN** current translated playback stops and the call remains connected in a visible paused state

#### Scenario: Resume after pause
- **WHEN** the user resumes translation
- **THEN** only new speech is processed and old paused turns are not replayed

#### Scenario: Mute microphone
- **WHEN** the user mutes the microphone
- **THEN** the user's source speech stops entering translation while the other direction can continue

### Requirement: Optional auxiliary text
If the product displays auxiliary source or translated text, it SHALL remain secondary to AI translated voice and MUST NOT be accepted as a substitute for audible translation or alter recording and transcript rules.

#### Scenario: Voice works without auxiliary text
- **WHEN** auxiliary text is disabled or unavailable
- **THEN** bidirectional translated voice continues

#### Scenario: Auxiliary text appears
- **WHEN** a turn is displayed as auxiliary text
- **THEN** the system still delivers the required translated voice and never labels text-only output as a successful core translation

### Requirement: Direction-level degradation
When one translation direction fails, the system SHALL identify the degraded direction, keep the App-to-App call connected when possible, and allow the other direction to continue or recover without redialing.

#### Scenario: Chinese-to-English path fails
- **WHEN** the Chinese speaker's translation or English TTS fails
- **THEN** the system identifies that the English recipient cannot hear new translated Chinese speech, does not send raw Chinese audio, and keeps the call connected where possible

#### Scenario: English-to-Chinese path fails
- **WHEN** the English speaker's translation or Chinese TTS fails
- **THEN** the system identifies that the Chinese recipient cannot hear new translated English speech, does not send raw English audio, and keeps the call connected where possible

### Requirement: First-version bidirectional release gate
The first version MUST NOT pass release acceptance with only one language direction, only outbound calls, only incoming calls, or only one mobile platform.

#### Scenario: Release candidate is evaluated
- **WHEN** first-version acceptance is executed
- **THEN** it demonstrates Chinese-to-English and English-to-Chinese translated voice for both incoming and outbound calls across iOS and Android

#### Scenario: Subtitle-only candidate is evaluated
- **WHEN** a candidate shows translated text but cannot deliver the required translated voice
- **THEN** the candidate fails the core acceptance gate
