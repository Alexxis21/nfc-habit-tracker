package com.habitapp.social.dto;

public record LeaderboardEntryDto(int rank, Long userId, String displayName, int streak, boolean me) {
    
}
