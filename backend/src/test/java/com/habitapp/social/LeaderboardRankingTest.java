package com.habitapp.social;

import com.habitapp.social.LeaderboardRanking.Candidate;
import com.habitapp.social.dto.LeaderboardEntryDto;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class LeaderboardRankingTest {

    @Test
    void rank_sortujeMalejacoPoStreaku() {
        List<LeaderboardEntryDto> result = LeaderboardRanking.rank(List.of(
                new Candidate(1L, "Ania", 3),
                new Candidate(2L, "Basia", 7),
                new Candidate(3L, "Celina", 5)), 1L);

        assertThat(result).extracting(LeaderboardEntryDto::displayName)
                .containsExactly("Basia", "Celina", "Ania");
        assertThat(result).extracting(LeaderboardEntryDto::rank)
                .containsExactly(1, 2, 3);
    }

    @Test
    void rank_remisDajeToSamoMiejsceANastepneJestPominiete() {
        List<LeaderboardEntryDto> result = LeaderboardRanking.rank(List.of(
                new Candidate(1L, "Ania", 7),
                new Candidate(2L, "Basia", 5),
                new Candidate(3L, "Celina", 5),
                new Candidate(4L, "Dorota", 3)), 1L);

        assertThat(result).extracting(LeaderboardEntryDto::rank)
                .containsExactly(1, 2, 2, 4);
    }

    @Test
    void rank_przyRemisieSortujeAlfabetycznieBezWzgleduNaWielkoscLiter() {
        List<LeaderboardEntryDto> result = LeaderboardRanking.rank(List.of(
                new Candidate(1L, "zofia", 5),
                new Candidate(2L, "Ada", 5)), 1L);

        assertThat(result).extracting(LeaderboardEntryDto::displayName)
                .containsExactly("Ada", "zofia");
        assertThat(result).extracting(LeaderboardEntryDto::rank)
                .containsExactly(1, 1);
    }

    @Test
    void rank_oznaczaTylkoZalogowanegoUzytkownika() {
        List<LeaderboardEntryDto> result = LeaderboardRanking.rank(List.of(
                new Candidate(1L, "Ania", 7),
                new Candidate(2L, "Basia", 5),
                new Candidate(3L, "Celina", 3)), 2L);

        assertThat(result).extracting(LeaderboardEntryDto::me)
                .containsExactly(false, true, false);
    }

    @Test
    void rank_jednaOsobaZeStreakiemZero_maPierwszeMiejsce() {
        List<LeaderboardEntryDto> result = LeaderboardRanking.rank(
                List.of(new Candidate(1L, "Ania", 0)), 1L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).rank()).isEqualTo(1);
        assertThat(result.get(0).me()).isTrue();
    }
}