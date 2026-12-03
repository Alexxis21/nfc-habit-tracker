package com.habitapp.social;

import com.habitapp.auth.User;
import com.habitapp.friend.Friendship;
import com.habitapp.friend.FriendshipRepository;
import com.habitapp.scan.ScanLogRepository;
import com.habitapp.habit.Habit;
import com.habitapp.habit.HabitCategory;
import com.habitapp.habit.HabitRepository;
import com.habitapp.habit.HabitTemplate;
import com.habitapp.habit.TimeOfDay;
import com.habitapp.scan.ScanProgress;
import com.habitapp.social.dto.LeaderboardEntryDto;
import com.habitapp.social.dto.PointsLeaderboardEntryDto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.ZoneId;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeaderboardServiceTest {

    private static final ZoneId ZONE = ZoneId.of("Europe/Warsaw");

    @Mock
    private FriendshipRepository friendshipRepository;

    @Mock
    private HabitRepository habitRepository;
    @Mock
    private ScanLogRepository scanLogRepository;

    @Mock
    private ScanProgress scanProgress;

    private LeaderboardService service;
    private User me;
    private User ewa;
    private User jan;
    private User stranger;

    @BeforeEach
    void setUp() {
        service = new LeaderboardService(friendshipRepository, scanProgress, habitRepository, scanLogRepository);
        me = user(1L, "Test");
        ewa = user(2L, "Ewa");
        jan = user(3L, "Jan");
        stranger = user(4L, "Obcy");

        lenient().when(scanProgress.parseZone(null)).thenReturn(ZONE);
        lenient().when(habitRepository.findByUserIdOrderByCreatedAtDesc(anyLong())).thenReturn(List.of());
    }

    @Test
    void getLeaderboard_bierzeTylkoZaakceptowanychZnajomychZObuKierunkow() {
        when(friendshipRepository.findAllInvolving(1L)).thenReturn(List.of(
                accepted(ewa, me),
                accepted(me, jan),
                new Friendship(stranger, me)
        ));

        List<LeaderboardEntryDto> result = service.getLeaderboard(me, null);

        assertThat(result).extracting(LeaderboardEntryDto::displayName)
                .containsExactlyInAnyOrder("Test", "Ewa", "Jan");
    }

    @Test
    void getLeaderboard_bierzeNajwyzszyStreakSposrodNawykowIUkladaRanking() {
        Habit first = habit(me);
        Habit second = habit(me);
        Habit ewaHabit = habit(ewa);
        when(friendshipRepository.findAllInvolving(1L)).thenReturn(List.of(accepted(me, ewa)));
        when(habitRepository.findByUserIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(first, second));
        when(habitRepository.findByUserIdOrderByCreatedAtDesc(2L)).thenReturn(List.of(ewaHabit));
        when(scanProgress.activeStreak(first, ZONE)).thenReturn(2);
        when(scanProgress.activeStreak(second, ZONE)).thenReturn(6);
        when(scanProgress.activeStreak(ewaHabit, ZONE)).thenReturn(3);

        List<LeaderboardEntryDto> result = service.getLeaderboard(me, null);

        assertThat(result).extracting(LeaderboardEntryDto::displayName).containsExactly("Test", "Ewa");
        assertThat(result).extracting(LeaderboardEntryDto::streak).containsExactly(6, 3);
        assertThat(result).extracting(LeaderboardEntryDto::me).containsExactly(true, false);
    }

    @Test
    void getLeaderboard_uzytkownikBezZnajomychINawykow_jestSamNaPierwszymMiejscu() {
        when(friendshipRepository.findAllInvolving(1L)).thenReturn(List.of());

        List<LeaderboardEntryDto> result = service.getLeaderboard(me, null);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).rank()).isEqualTo(1);
        assertThat(result.get(0).streak()).isZero();
        assertThat(result.get(0).me()).isTrue();
    }

    @Test
    void getPointsLeaderboard_sumujePunktyIOsobaBezSkanowMaZero() {
        when(friendshipRepository.findAllInvolving(1L)).thenReturn(List.of(
                accepted(me, ewa),
                accepted(jan, me)));
        when(scanLogRepository.sumPoints(List.of(1L, 2L, 3L))).thenReturn(List.of(
                points(1L, 30L),
                points(2L, 120L)));

        List<PointsLeaderboardEntryDto> result = service.getPointsLeaderboard(me);

        assertThat(result).extracting(PointsLeaderboardEntryDto::displayName)
                .containsExactly("Ewa", "Test", "Jan");
        assertThat(result).extracting(PointsLeaderboardEntryDto::points)
                .containsExactly(120L, 30L, 0L);
        assertThat(result).extracting(PointsLeaderboardEntryDto::rank)
                .containsExactly(1, 2, 3);
        assertThat(result).extracting(PointsLeaderboardEntryDto::me)
                .containsExactly(false, true, false);
    }

    @Test
    void getPointsLeaderboard_liczyTylkoMnieIZaakceptowanychZnajomych() {
        when(friendshipRepository.findAllInvolving(1L)).thenReturn(List.of(
                accepted(ewa, me),
                new Friendship(stranger, me)));
        when(scanLogRepository.sumPoints(List.of(1L, 2L))).thenReturn(List.of());

        List<PointsLeaderboardEntryDto> result = service.getPointsLeaderboard(me);

        assertThat(result).extracting(PointsLeaderboardEntryDto::displayName)
                .containsExactly("Ewa", "Test");
        assertThat(result).extracting(PointsLeaderboardEntryDto::rank)
                .containsExactly(1, 1);
    }

    private static User user(Long id, String displayName) {
        User user = new User(displayName.toLowerCase() + "@example.com", "hash", displayName);
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    private static Habit habit(User owner) {
        HabitCategory category = new HabitCategory("Zdrowie", "#0EA5E9", "💧");
        HabitTemplate template = new HabitTemplate(category, "Picie wody", "💧", 1, null, TimeOfDay.MORNING, 7);
        return new Habit(owner, template, 1, TimeOfDay.MORNING, 7, List.of(1, 2, 3, 4, 5, 6, 7));
    }

    private static Friendship accepted(User sender, User addressee) {
        Friendship friendship = new Friendship(sender, addressee);
        friendship.accept();
        return friendship;
    }

    private static ScanLogRepository.UserPoints points(Long userId, long points) {
        return new ScanLogRepository.UserPoints() {
            @Override
            public Long getUserId() { return userId; }

            @Override
            public Long getPoints() { return points; }
        };
    }
}