# Spec Delta

## Purpose

定义面向不同用户群体的多模块产品结构，使购物、旅游、学习及其子场景通过可编辑预设承载不同通话需求，同时保持第一版中英实时语音翻译的范围边界。

## ADDED Requirements

### Requirement: Multi-module entry without a single priority user
The system SHALL organize the product into multiple user-group modules and MUST NOT designate one persona or use case as the sole primary user for the product.

#### Scenario: User opens the product home
- **WHEN** an authenticated user reaches the product home
- **THEN** the system presents multiple module entries including shopping, travel, and study without forcing a single priority persona

#### Scenario: User switches modules
- **WHEN** the user selects a different module
- **THEN** the system loads that module's sub-scenarios without restricting the account to the previous module

### Requirement: Hierarchical modules and sub-scenarios
The system SHALL provide shopping, travel, and study as top-level modules and SHALL expose sub-scenarios beneath each module, including visa verification calls and overseas self-drive car-insurance calls under travel.

#### Scenario: Browse travel sub-scenarios
- **WHEN** the user opens the travel module
- **THEN** the system shows sub-scenarios including visa verification calls and overseas self-drive car-insurance calls

#### Scenario: Browse shopping or study
- **WHEN** the user opens shopping or study
- **THEN** the system shows the sub-scenarios assigned to that module

### Requirement: Editable scenario presets
Opening a sub-scenario SHALL load a visible preset containing recommended language direction, terminology priorities, critical-value categories, and quick expressions, and the user MUST be able to review or change applicable call parameters before calling.

#### Scenario: Open a scenario preset
- **WHEN** the user selects a sub-scenario
- **THEN** the system shows the preset language pair, terminology, critical values, and quick expressions before the call is placed

#### Scenario: Change editable parameters
- **WHEN** the preset is displayed
- **THEN** the user can review or change the registered recipient and supported call options before confirming

### Requirement: Generic call entry
The system SHALL provide a generic translated-call entry so users can place a call without first choosing a module or sub-scenario.

#### Scenario: User bypasses module selection
- **WHEN** the user chooses the generic translated-call entry
- **THEN** the system opens the standard Chinese-English call preparation flow without scenario-specific terminology claims

### Requirement: First-version Chinese-English language boundary
In the first version, the system SHALL enable only bidirectional Chinese-English translation, SHALL treat English as one language without US, UK, Australian, or other regional variant selection, and MUST reject disabled languages or English locale variants.

#### Scenario: User prepares a first-version call
- **WHEN** the user opens call preparation
- **THEN** the only enabled translation pair is Chinese and English and no regional English variant selector is shown

#### Scenario: English speakers use different accents
- **WHEN** participants speak with different English accents
- **THEN** both are treated as English speakers without requiring a regional English variant setting

#### Scenario: User requests a disabled language or variant
- **WHEN** a scenario profile or user action requests Cantonese, another foreign language, or an English regional variant
- **THEN** the system does not enable it for first-version calling and explains the current language limitation

### Requirement: Retained scenario roadmap
The system SHALL retain structured planning entries for visa verification calls with foreign-language or Cantonese counterparts and for overseas self-drive car-insurance calls, while clearly separating future Cantonese capability from first-version English availability.

#### Scenario: View visa verification planning
- **WHEN** the user opens the visa verification scenario in the first version
- **THEN** the system explains that first-version calling uses Chinese-English while Cantonese support remains planned but unavailable

#### Scenario: View overseas car-insurance scenario
- **WHEN** the user opens the overseas self-drive car-insurance scenario in the first version
- **THEN** the system presents its editable English-path preset and terminology plan without claiming unsupported languages

### Requirement: Active module context
The system SHALL keep the selected module and sub-scenario visible through call preparation and during a connected call so the user can distinguish a scenario preset from the generic call entry.

#### Scenario: Connected call retains context
- **WHEN** a call starts from a sub-scenario preset
- **THEN** the call screen displays the active module and sub-scenario without allowing the preset to replace voice translation
