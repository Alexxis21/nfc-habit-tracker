package com.habitapp.challenge.dto;

import java.time.LocalDate;

import com.habitapp.challenge.ChallengeParticipantStatus;

public record ChallengeSummaryDto(
    Long id,
    String title,
    String templateTitle,
    String templateIcon,
    int targetValue,
    LocalDate startDate,
    LocalDate endDate,
    String creatorName,
    ChallengeParticipantStatus myStatus
) {
    
}
