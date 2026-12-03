package com.habitapp.social;

import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.habitapp.auth.User;
import com.habitapp.social.dto.LeaderboardEntryDto;
import com.habitapp.friend.FriendshipRepository;
import com.habitapp.friend.FriendshipStatus;
import com.habitapp.habit.HabitRepository;
import com.habitapp.scan.ScanProgress;



@Service 
public class LeaderboardService {

    private final FriendshipRepository friendshipRepository;
    private final ScanProgress scanProgress;
    private final HabitRepository habitRepository;

    public LeaderboardService(FriendshipRepository friendshipRepository, ScanProgress scanProgress, HabitRepository habitRepository) {
        this.friendshipRepository = friendshipRepository;
        this.scanProgress = scanProgress;
        this.habitRepository = habitRepository;
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntryDto> getLeaderboard(User me, String timeZone) {
        ZoneId zone = scanProgress.parseZone(timeZone);
        List<User> people = new ArrayList<>();
        people.add(me);
        friendshipRepository.findAllInvolving(me.getId()).stream()
                .filter(f -> f.getStatus() == FriendshipStatus.ACCEPTED)
                .map(f -> f.getUser().getId().equals(me.getId()) ? f.getFriend() : f.getUser())
                .forEach(people::add);

        List<LeaderboardRanking.Candidate> candidates = people.stream()
                .map(person -> new LeaderboardRanking.Candidate(
                        person.getId(), person.getDisplayName(), bestStreak(person, zone)))
                .toList();

        return LeaderboardRanking.rank(candidates, me.getId());

    }

    private int bestStreak(User user, ZoneId zone) {
        return habitRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .mapToInt(habit -> scanProgress.activeStreak(habit, zone))
                .max()
                .orElse(0);
    }
}
