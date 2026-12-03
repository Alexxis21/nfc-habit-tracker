package com.habitapp.social;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class LeaderboardRanking {
    public record Candidate(Long userId, String displayName, long score) {
    }

    public record Ranked(int rank, Long userId, String displayName, long score, boolean me){

    }

    private LeaderboardRanking() {
    }

    public static List<Ranked> rank(List<Candidate> candidates, Long currentUserId) {

        List<Candidate> sorted = candidates.stream()
                .sorted(Comparator.comparingLong(Candidate::score).reversed()
                        .thenComparing(Candidate::displayName, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(Candidate::userId))
                .toList();  

        List<Ranked> result = new ArrayList<>();
        int rank = 0;
        for (int i = 0; i < sorted.size(); i++) {
            Candidate c = sorted.get(i);
            if (i == 0 || c.score() != sorted.get(i - 1).score()) {
                rank = i + 1;
            }
            result.add(new Ranked(rank, c.userId(), c.displayName(), c.score(), c.userId().equals(currentUserId)));
        }
        return result;
    }
}
