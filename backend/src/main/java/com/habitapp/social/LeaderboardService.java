package com.habitapp.social;

import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.habitapp.auth.User;
import com.habitapp.social.dto.LeaderboardEntryDto;
import com.habitapp.social.dto.PointsLeaderboardEntryDto;
import com.habitapp.friend.FriendshipRepository;
import com.habitapp.friend.FriendshipStatus;
import com.habitapp.habit.HabitRepository;
import com.habitapp.scan.ScanLogRepository;
import com.habitapp.scan.ScanProgress;



@Service 
public class LeaderboardService {

    private final FriendshipRepository friendshipRepository;
    private final ScanProgress scanProgress;
    private final HabitRepository habitRepository;
    private final ScanLogRepository scanLogRepository;

    public LeaderboardService(FriendshipRepository friendshipRepository, ScanProgress scanProgress, HabitRepository habitRepository, ScanLogRepository scanLogRepository) {
        this.friendshipRepository = friendshipRepository;
        this.scanProgress = scanProgress;
        this.habitRepository = habitRepository;
        this.scanLogRepository = scanLogRepository;
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntryDto> getLeaderboard(User me, String timeZone) {
        ZoneId zone = scanProgress.parseZone(timeZone);
        List<LeaderboardRanking.Candidate> candidates = peopleInRanking(me).stream()
                .map(person -> new LeaderboardRanking.Candidate(
                        person.getId(), person.getDisplayName(), bestStreak(person, zone)))
                .toList();

        return LeaderboardRanking.rank(candidates, me.getId()).stream()
                .map(r -> new LeaderboardEntryDto(r.rank(), r.userId(), r.displayName(), (int) r.score(), r.me()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PointsLeaderboardEntryDto> getPointsLeaderboard(User me) {
        List<User> people = peopleInRanking(me);
        List<Long> ids = people.stream().map(User::getId).toList();

        Map<Long, Long> pointsByUser = scanLogRepository.sumPoints(ids).stream()
                .collect(Collectors.toMap(
                        ScanLogRepository.UserPoints::getUserId,
                        ScanLogRepository.UserPoints::getPoints));

        List<LeaderboardRanking.Candidate> candidates = people.stream()
                .map(person -> new LeaderboardRanking.Candidate(
                        person.getId(), person.getDisplayName(),
                        pointsByUser.getOrDefault(person.getId(), 0L)))
                .toList();

        return LeaderboardRanking.rank(candidates, me.getId()).stream()
                .map(r -> new PointsLeaderboardEntryDto(r.rank(), r.userId(), r.displayName(), r.score(), r.me()))
                .toList();
    }

    private List<User> peopleInRanking(User me) {
        List<User> people = new ArrayList<>();
        people.add(me);
        friendshipRepository.findAllInvolving(me.getId()).stream()
                .filter(f -> f.getStatus() == FriendshipStatus.ACCEPTED)
                .map(f -> f.getUser().getId().equals(me.getId()) ? f.getFriend() : f.getUser())
                .forEach(people::add);
        return people;
    }

    private int bestStreak(User user, ZoneId zone) {
        return habitRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .mapToInt(habit -> scanProgress.activeStreak(habit, zone))
                .max()
                .orElse(0);
    }
}
