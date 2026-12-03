package com.habitapp.social;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import com.habitapp.social.dto.LeaderboardEntryDto;

public final class LeaderboardRanking {
    public record Candidate(Long userId, String displayName, int streak) {
    }

    public static List<LeaderboardEntryDto> rank(List<Candidate> candidates, Long currentUserId) {

        List<Candidate> sorted = candidates.stream()
                .sorted(Comparator.comparingInt(Candidate::streak).reversed()
                        .thenComparing(Candidate::displayName, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(Candidate::userId))
                .toList();  

        List<LeaderboardEntryDto> result = new ArrayList<>();
        int rank = 0;
        for (int i = 0; i < sorted.size(); i++) {
            Candidate c = sorted.get(i);
            if (i == 0 || c.streak() != sorted.get(i - 1).streak()) {
                rank = i + 1;
            }
            result.add(new LeaderboardEntryDto(rank, c.userId(), c.displayName(), c.streak(), c.userId().equals(currentUserId)));
        }
        return result;
    }
}
