package com.habitapp.challenge.dto;

import java.util.List;

public record ChallengeDetailsDto(
    ChallengeSummaryDto challenge,
    List<ChallengeStandingDto> standings,
    List<String> invitedNames
) {

}
