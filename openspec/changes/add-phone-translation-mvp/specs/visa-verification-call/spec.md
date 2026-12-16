# Spec Delta

## Purpose

保留旅游模块下的签证电调场景规划，定义英语来电调查路径的关键词保护、双向语音翻译和歧义处理，并保留对方说粤语的后续能力说明但不计入第一版验收。

## ADDED Requirements

### Requirement: Retained visa-verification scenario
The travel module SHALL retain visa verification calls as a structured sub-scenario and SHALL provide an editable preset when the scenario is enabled.

#### Scenario: Open the visa-verification entry
- **WHEN** the user opens the travel module
- **THEN** the system retains visa verification calls as a visible sub-scenario

#### Scenario: Review the visa preset
- **WHEN** the user opens the visa-verification preset
- **THEN** the system shows the currently enabled language path, critical-value categories, terminology, and call preparation controls

### Requirement: Visa scenario first-version language boundary
When visa verification is available in the first version, the system SHALL enable only Chinese-English translated voice and MUST keep Cantonese support disabled and labeled as a future capability rather than a first-version acceptance claim.

#### Scenario: First-version English investigator call
- **WHEN** an English-speaking investigator calls a Chinese-speaking user
- **THEN** the enabled path translates between English and Chinese

#### Scenario: User expects Cantonese support
- **WHEN** the user views the visa-verification scenario in the first version
- **THEN** the system states that the counterpart speaking Cantonese is a retained future capability and is not available in the first version

### Requirement: Visa-call bidirectional voice translation
For the enabled Chinese-English path, the system SHALL deliver Chinese translated voice to the Chinese-speaking user and English translated voice to the English-speaking investigator without delivering either party's raw voice to the other party.

#### Scenario: English investigator asks a question
- **WHEN** the investigator completes an English question
- **THEN** the user hears a complete Chinese translation and does not hear the investigator's raw English voice

#### Scenario: Chinese user answers
- **WHEN** the user completes a Chinese answer
- **THEN** the investigator hears a complete English translation and does not hear the user's raw Chinese voice

#### Scenario: Subtitles are unavailable
- **WHEN** optional auxiliary text is unavailable
- **THEN** the Chinese-English voice translation still works

### Requirement: Visa critical information protection
The system SHALL identify names, passport numbers, birth dates, application numbers, travel dates, itineraries, employers, schools, contact details, and visit purposes as critical information and SHALL preserve source-language evidence while flagging low-confidence or conflicting values.

#### Scenario: Critical information is recognized
- **WHEN** a final turn contains a visa critical value
- **THEN** the system preserves the source-language evidence alongside its translated form for ongoing verification

#### Scenario: Identifier is unclear
- **WHEN** a name, passport number, application number, date, or visit purpose is unclear
- **THEN** the system requests repetition or clarification and does not invent a confirmed value

#### Scenario: Critical values conflict across turns
- **WHEN** different turns state incompatible dates, identifiers, or visit purposes
- **THEN** the system shows both versions as requiring verification and does not select one as confirmed

### Requirement: Visa outcome boundary
The system MUST NOT infer, announce, or present a visa approval, rejection, or likely official outcome from a translated call.

#### Scenario: User asks about the visa result
- **WHEN** the user asks the system to predict or confirm a visa outcome
- **THEN** the system states that it cannot determine an official visa decision

#### Scenario: High-stakes uncertainty exists
- **WHEN** a critical value remains uncertain
- **THEN** the system keeps it unconfirmed and warns the user to verify through the relevant official process

### Requirement: Visa post-call artifact rules
If the user saves a visa-call recording or record, the post-call artifact MUST follow the common rules: original voices for recording and each speaker's original language for transcript, not translated TTS or translated text.

#### Scenario: Save an English-Chinese visa call
- **WHEN** the user saves a call record from the visa scenario
- **THEN** the record contains the investigator's English source text and the user's Chinese source text according to each speaker's actual speech

### Requirement: Visa English-path acceptance gate
The first-version visa English path SHALL pass only when bidirectional audible Chinese-English translation works in both call directions, raw source leakage is absent, and critical-value uncertainty handling passes the approved test matrix.

#### Scenario: Evaluate the English visa path
- **WHEN** first-version visa acceptance is executed
- **THEN** the result covers English investigator and Chinese user voice directions with no silent critical-information error

#### Scenario: Future language-planning tests exist
- **WHEN** future Cantonese or other Chinese-variety planning results are present
- **THEN** they are not reported as first-version English visa acceptance evidence
