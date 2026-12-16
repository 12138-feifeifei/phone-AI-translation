# Spec Delta

## Purpose

保留国外自驾游购买车险的旅游子场景规划，定义用户与当地车险相关方通过 App 进行英语-中文双向实时语音沟通时的术语保护、歧义处理与验收边界。

## ADDED Requirements

### Requirement: Retained overseas car-insurance scenario
The travel module SHALL retain overseas self-drive car-insurance calls as a structured sub-scenario for contacting a local insurer or insurance-related party through the designated App.

#### Scenario: Open the car-insurance entry
- **WHEN** the user opens the travel module
- **THEN** the system retains an overseas self-drive car-insurance sub-scenario with an editable preset

#### Scenario: Review the car-insurance preset
- **WHEN** the user opens the scenario
- **THEN** the system shows the enabled language path and categories for place names, vehicle details, coverage, amounts, dates, and exclusions

### Requirement: Car-insurance first-version language boundary
When the scenario is available in the first version, the system SHALL enable only Chinese-English translated voice and MUST NOT claim support for other local languages before those paths pass separate acceptance gates.

#### Scenario: Contact an English-speaking insurer
- **WHEN** the insurer or insurance-related party speaks English and the user speaks Chinese
- **THEN** the enabled call translates between English and Chinese

#### Scenario: Request another local language
- **WHEN** the insurance-related party requires a language other than English
- **THEN** the first-version scenario does not start that translated call and explains the supported language

### Requirement: Insurance-call bidirectional voice translation
For a connected Chinese-English insurance call, the system SHALL deliver Chinese translated voice to the user and English translated voice to the insurance party, and MUST block each party's raw voice from the other party.

#### Scenario: Insurer explains coverage
- **WHEN** the insurance party completes an English explanation
- **THEN** the user hears complete Chinese translated speech and not the raw English voice

#### Scenario: User describes a vehicle
- **WHEN** the user completes a Chinese description
- **THEN** the insurance party hears complete English translated speech and not the raw Chinese voice

#### Scenario: Word order requires buffering
- **WHEN** a complete translation needs bounded delay to keep target-language order
- **THEN** the system waits for a stable phrase or turn instead of speaking word-by-word

### Requirement: Insurance terminology consistency
The system SHALL apply the active scenario preset to place names, road or region names, vehicle models, vehicle year, driver age, coverage, premium, excess or deductible, policy period, roadside assistance, and claim conditions.

#### Scenario: Place or vehicle name matches the preset
- **WHEN** a final turn contains a preset place name or vehicle model
- **THEN** the system uses the preferred scenario term while retaining source-language evidence

#### Scenario: Generic call is active
- **WHEN** the user uses the generic call entry instead of the car-insurance scenario
- **THEN** the system does not claim that insurance terminology rules are active

### Requirement: Insurance critical values and ambiguity
The system SHALL mark premium, coverage amount, excess or deductible, policy dates, driver age, policy number, and covered or excluded conditions as critical values and SHALL request clarification when a value or clause is ambiguous, low-confidence, or contradictory.

#### Scenario: Premium or deductible is uncertain
- **WHEN** a premium, excess, or deductible is low-confidence or translated inconsistently
- **THEN** the system keeps the value unconfirmed and requests repetition or clarification

#### Scenario: Policy dates conflict
- **WHEN** different turns state incompatible start or end dates
- **THEN** the system shows both versions as requiring confirmation and does not select one as final

#### Scenario: Clause has multiple meanings
- **WHEN** a policy clause has more than one plausible interpretation
- **THEN** the system asks for clarification and MUST NOT invent coverage or infer a claim outcome

### Requirement: Insurance post-call artifact rules
If the user saves an insurance-call recording or record, the artifact SHALL follow the common rules: original voices for recording and each speaker's original language for transcript, not translated TTS or translated text.

#### Scenario: Save an insurance call transcript
- **WHEN** the user saves the call record
- **THEN** the record contains the English party's source text and the Chinese user's source text according to each speaker's actual speech

### Requirement: Car-insurance English-path acceptance gate
The first-version car-insurance English path SHALL pass only when bidirectional audible Chinese-English translation works, raw source leakage is absent, critical-value ambiguity is surfaced, and no unsupported coverage conclusion is generated.

#### Scenario: Evaluate the English insurance path
- **WHEN** first-version insurance-scenario acceptance is executed
- **THEN** place, vehicle, premium, deductible, date, coverage, and exclusion cases pass the approved critical-value test matrix

#### Scenario: Auxiliary text fails
- **WHEN** optional text is unavailable but translated voice works
- **THEN** the insurance call remains accepted for core voice translation

#### Scenario: Voice translation fails but text exists
- **WHEN** translated voice fails while optional text is available
- **THEN** the result is marked as core degraded and is not reported as a successful translated call
