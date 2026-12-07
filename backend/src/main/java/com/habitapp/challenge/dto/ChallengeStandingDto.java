package com.habitapp.challenge.dto;

public record ChallengeStandingDto(int rank,
    Long userId,
    String displayName,
    long scans,
    boolean completed,
    boolean me) {
}
