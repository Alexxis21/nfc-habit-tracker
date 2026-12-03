package com.habitapp.social.dto;

public record PointsLeaderboardEntryDto(int rank, Long userId, String displayName, long points, boolean me) {
    
}
