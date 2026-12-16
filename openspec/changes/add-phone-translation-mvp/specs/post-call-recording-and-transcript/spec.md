# Spec Delta

## Purpose

定义通话结束后的原声录音与原语言通话记录保存规则，确保两种内容由用户分别决定是否保存，且保存内容不是翻译后的语音或翻译文本。

## ADDED Requirements

### Requirement: Independent post-call save choices
After a connected call ends, the system SHALL present separate choices for saving the original-voice recording and saving the original-language call record, and choosing one MUST NOT automatically choose the other.

#### Scenario: Save both artifacts
- **WHEN** the user selects both save choices
- **THEN** the system saves the original-voice recording and the original-language call record as separate artifacts

#### Scenario: Save recording only
- **WHEN** the user selects only the recording choice
- **THEN** the system saves the original-voice recording and does not retain the call record

#### Scenario: Save record only
- **WHEN** the user selects only the record choice
- **THEN** the system saves the original-language call record and does not retain the call recording

#### Scenario: Save neither artifact
- **WHEN** the user declines both save choices
- **THEN** the system retains neither the recording nor the call record after the choice is finalized

### Requirement: Original-voice recording content
The saved call recording SHALL contain both participants' original voices with speaker identity or channel separation and MUST NOT contain translated TTS as a substitute for or addition to the original-voice recording.

#### Scenario: Chinese speaker and English speaker talk
- **WHEN** the user saves a recording from a connected Chinese-English call
- **THEN** playback contains the Chinese speaker's original Chinese voice and the English speaker's original English voice only

#### Scenario: Translated speech is delivered during the call
- **WHEN** the system plays AI translations during the call
- **THEN** those translated TTS turns are excluded from the saved original-voice recording

### Requirement: Original-language call record content
The saved call record SHALL contain chronological speech-to-text text in each speaker's own source language and MUST NOT replace the source-language text with translated text.

#### Scenario: Save a Chinese-English transcript
- **WHEN** the Chinese speaker's recognized source speech is Chinese and the English speaker's recognized source speech is English
- **THEN** the saved record contains Chinese text for the Chinese speaker and English text for the English speaker with speaker labels

#### Scenario: Translation result exists
- **WHEN** the system has also produced translated text for auxiliary or processing purposes
- **THEN** the call record does not store that translated text as the speaker's record

### Requirement: Missing or failed turns in the record
If a participant's speech cannot be transcribed, the saved call record SHALL preserve chronological order and mark the affected part as unavailable instead of inventing source-language text.

#### Scenario: One turn fails recognition
- **WHEN** the user saves a call record containing an unrecognized turn
- **THEN** the record marks that turn as unavailable at its original position

### Requirement: Temporary pending buffer
To support a decision after the call, the system MAY keep encrypted original audio and source-language transcription in a short-lived pending buffer during the call and until the save choice is completed, and MUST destroy each unsaved artifact after the choice.

#### Scenario: Pending buffer expires
- **WHEN** the post-call decision is not completed within the disclosed pending-buffer window
- **THEN** the system discards the pending artifacts according to the disclosed rule

#### Scenario: User declines one artifact
- **WHEN** the user finishes the post-call choice without selecting recording or record
- **THEN** the system deletes that unselected pending artifact

### Requirement: Artifact ownership and deletion
Saved recordings and records SHALL be associated with the authenticated participant who selected save, and that participant SHALL be able to delete the saved artifact and receive a retryable result when deletion fails.

#### Scenario: Delete a saved recording
- **WHEN** the owning user confirms deletion of a saved recording
- **THEN** the recording is no longer available from that account

#### Scenario: Delete fails temporarily
- **WHEN** the system cannot complete deletion
- **THEN** the system keeps the artifact visible, reports that deletion did not complete, and offers retry

### Requirement: No artifacts for unconnected calls
Calls that are declined, unanswered, rejected, or fail before connection MUST NOT produce a saved recording or conversation record.

#### Scenario: Call never connects
- **WHEN** an invitation ends before either party connects
- **THEN** the post-call artifact area does not offer a conversation recording or speech record
