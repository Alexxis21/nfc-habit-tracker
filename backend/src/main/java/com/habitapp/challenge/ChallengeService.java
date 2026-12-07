package com.habitapp.challenge;

import com.habitapp.auth.User;
import com.habitapp.challenge.dto.ChallengeDetailsDto;
import com.habitapp.challenge.dto.ChallengeStandingDto;
import com.habitapp.challenge.dto.ChallengeSummaryDto;
import com.habitapp.challenge.dto.CreateChallengeRequestDto;
import com.habitapp.friend.FriendshipRepository;
import com.habitapp.friend.FriendshipStatus;
import com.habitapp.habit.HabitTemplate;
import com.habitapp.habit.HabitTemplateNotFoundException;
import com.habitapp.habit.HabitTemplateRepository;
import com.habitapp.scan.ScanLogRepository;
import com.habitapp.scan.ScanProgress;
import com.habitapp.social.LeaderboardRanking;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ChallengeService {

    private final ChallengeRepository challengeRepository;
    private final ChallengeParticipantRepository participantRepository;
    private final HabitTemplateRepository templateRepository;
    private final FriendshipRepository friendshipRepository;
    private final ScanLogRepository scanLogRepository;
    private final Clock clock;

    public ChallengeService(ChallengeRepository challengeRepository,
                            ChallengeParticipantRepository participantRepository,
                            HabitTemplateRepository templateRepository,
                            FriendshipRepository friendshipRepository,
                            ScanLogRepository scanLogRepository,
                            Clock clock) {
        this.challengeRepository = challengeRepository;
        this.participantRepository = participantRepository;
        this.templateRepository = templateRepository;
        this.friendshipRepository = friendshipRepository;
        this.scanLogRepository = scanLogRepository;
        this.clock = clock;
    }

    @Transactional
    public ChallengeSummaryDto create(User me, CreateChallengeRequestDto request) {
        LocalDate today = LocalDate.now(clock.withZone(ScanProgress.DEFAULT_ZONE));
        if (request.startDate().isBefore(today)) {
            throw new IllegalArgumentException("Challenge cannot start in the past");
        }
        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }

        HabitTemplate template = templateRepository.findById(request.templateId())
                .orElseThrow(() -> new HabitTemplateNotFoundException(request.templateId()));

        Set<Long> inviteeIds = new LinkedHashSet<>(request.inviteeIds());
        inviteeIds.remove(me.getId());
        if (inviteeIds.isEmpty()) {
            throw new IllegalArgumentException("Invite at least one friend");
        }

        Map<Long, User> friends = acceptedFriends(me);
        if (!friends.keySet().containsAll(inviteeIds)) {
            throw new IllegalArgumentException("You can only invite your friends");
        }

        Challenge challenge = challengeRepository.save(new Challenge(
                me, template, request.title().trim(), request.targetValue(),
                request.startDate(), request.endDate()));

        participantRepository.save(
                new ChallengeParticipant(challenge, me, ChallengeParticipantStatus.JOINED));
        inviteeIds.forEach(id -> participantRepository.save(
                new ChallengeParticipant(challenge, friends.get(id), ChallengeParticipantStatus.INVITED)));

        return toSummary(challenge, ChallengeParticipantStatus.JOINED);
    }

    @Transactional(readOnly = true)
    public List<ChallengeDetailsDto> listMine(User me) {
        return participantRepository.findAllForUser(me.getId()).stream()
                .map(mine -> buildDetails(mine, me))
                .sorted(Comparator.comparing((ChallengeDetailsDto d) -> d.challenge().startDate()).reversed())
                .toList();
    }

    @Transactional 
    public ChallengeSummaryDto accept(User me, Long challengeId) {
        ChallengeParticipant mine = findMyParticipation(me, challengeId);
        if (mine.getStatus() == ChallengeParticipantStatus.JOINED) {
            throw new ChallengeConflictException("You have already joined this challenge");
        }
        mine.accept();
        return toSummary(mine.getChallenge(), mine.getStatus());
    }

    @Transactional 
    public void decline(User me, Long challengeId) {
        ChallengeParticipant mine = findMyParticipation(me, challengeId);
        if (mine.getStatus() != ChallengeParticipantStatus.INVITED) {
            throw new ChallengeConflictException("Only pending invitations can be declined");
        }
        participantRepository.delete(mine);
    }

        @Transactional(readOnly = true)
    public ChallengeDetailsDto getDetails(User me, Long challengeId) {
        ChallengeParticipant mine = findMyParticipation(me, challengeId);
        return buildDetails(mine, me);
    }

    private Map<Long, User> acceptedFriends(User me) {
        return friendshipRepository.findAllInvolving(me.getId()).stream()
                .filter(f -> f.getStatus() == FriendshipStatus.ACCEPTED)
                .map(f -> f.getUser().getId().equals(me.getId()) ? f.getFriend() : f.getUser())
                .collect(Collectors.toMap(User::getId, Function.identity()));
    }

        private ChallengeParticipant findMyParticipation(User me, Long challengeId) {
        return participantRepository.findByChallenge_IdAndUser_Id(challengeId, me.getId())
                .orElseThrow(ChallengeNotFoundException::new);
    }

    private Map<Long, Long> countScans(Challenge challenge, List<User> users) {
        Instant from = challenge.getStartDate()
                .atStartOfDay(ScanProgress.DEFAULT_ZONE).toInstant();
        Instant to = challenge.getEndDate().plusDays(1)
                .atStartOfDay(ScanProgress.DEFAULT_ZONE).toInstant();

        List<Long> ids = users.stream().map(User::getId).toList();
        return scanLogRepository.countChallengeScans(ids, challenge.getTemplate().getId(), from, to)
                .stream()
                .collect(Collectors.toMap(
                        ScanLogRepository.UserScanCount::getUserId,
                        ScanLogRepository.UserScanCount::getScans));
    }

    private ChallengeDetailsDto buildDetails(ChallengeParticipant mine, User me) {
        Challenge challenge = mine.getChallenge();
        List<ChallengeParticipant> participants = participantRepository.findAllInChallenge(challenge.getId());

        List<User> joined = participants.stream()
                .filter(p -> p.getStatus() == ChallengeParticipantStatus.JOINED)
                .map(ChallengeParticipant::getUser)
                .toList();

        List<String> invitedNames = participants.stream()
                .filter(p -> p.getStatus() == ChallengeParticipantStatus.INVITED)
                .map(p -> p.getUser().getDisplayName())
                .toList();

        Map<Long, Long> scansByUser = countScans(challenge, joined);

        List<LeaderboardRanking.Candidate> candidates = joined.stream()
                .map(u -> new LeaderboardRanking.Candidate(
                        u.getId(), u.getDisplayName(), scansByUser.getOrDefault(u.getId(), 0L)))
                .toList();

        List<ChallengeStandingDto> standings = LeaderboardRanking.rank(candidates, me.getId()).stream()
                .map(r -> new ChallengeStandingDto(
                        r.rank(), r.userId(), r.displayName(), r.score(),
                        r.score() >= challenge.getTargetValue(), r.me()))
                .toList();

        return new ChallengeDetailsDto(toSummary(challenge, mine.getStatus()), standings, invitedNames);
    }

    private ChallengeSummaryDto toSummary(Challenge c, ChallengeParticipantStatus myStatus) {
        return new ChallengeSummaryDto(
                c.getId(),
                c.getTitle(),
                c.getTemplate().getTitle(),
                c.getTemplate().getIcon(),
                c.getTargetValue(),
                c.getStartDate(),
                c.getEndDate(),
                c.getCreator().getDisplayName(),
                myStatus);
    }
}