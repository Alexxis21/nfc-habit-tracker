package com.habitapp.challenge;

import com.habitapp.auth.User;
import com.habitapp.challenge.dto.ChallengeDetailsDto;
import com.habitapp.challenge.dto.ChallengeStandingDto;
import com.habitapp.challenge.dto.ChallengeSummaryDto;
import com.habitapp.challenge.dto.CreateChallengeRequestDto;
import com.habitapp.friend.Friendship;
import com.habitapp.friend.FriendshipRepository;
import com.habitapp.habit.HabitCategory;
import com.habitapp.habit.HabitTemplate;
import com.habitapp.habit.HabitTemplateRepository;
import com.habitapp.habit.TimeOfDay;
import com.habitapp.scan.ScanLogRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static com.habitapp.challenge.ChallengeParticipantStatus.INVITED;
import static com.habitapp.challenge.ChallengeParticipantStatus.JOINED;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ChallengeServiceTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 6);
    private static final Clock NOON = Clock.fixed(Instant.parse("2026-12-06T10:00:00Z"), ZoneOffset.UTC);

    @Mock private ChallengeRepository challengeRepository;
    @Mock private ChallengeParticipantRepository participantRepository;
    @Mock private HabitTemplateRepository templateRepository;
    @Mock private FriendshipRepository friendshipRepository;
    @Mock private ScanLogRepository scanLogRepository;

    private ChallengeService service;
    private User me;
    private User ewa;
    private User jan;
    private User stranger;
    private HabitTemplate water;

    @BeforeEach
    void setUp() {
        service = serviceAt(NOON);
        me = user(1L, "Test");
        ewa = user(2L, "Ewa");
        jan = user(3L, "Jan");
        stranger = user(4L, "Obcy");

        water = new HabitTemplate(new HabitCategory("Zdrowie", "#0EA5E9", "💧"),
                "Picie wody", "💧", 1, null, TimeOfDay.MORNING, 7);
        ReflectionTestUtils.setField(water, "id", 7L);

        lenient().when(templateRepository.findById(7L)).thenReturn(Optional.of(water));
        lenient().when(friendshipRepository.findAllInvolving(1L)).thenReturn(List.of(
                accepted(me, ewa),
                accepted(jan, me),
                new Friendship(me, stranger)));
        lenient().when(challengeRepository.save(any(Challenge.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    // ---------- create ----------

    @Test
    void create_tworcaDolaczaOdRazu_aZaproszeniDostajaZaproszenie() {
        ChallengeSummaryDto result = service.create(me, request(TODAY, TODAY.plusDays(14), List.of(2L, 3L)));

        ArgumentCaptor<ChallengeParticipant> saved = ArgumentCaptor.forClass(ChallengeParticipant.class);
        verify(participantRepository, times(3)).save(saved.capture());
        assertThat(saved.getAllValues())
                .extracting(p -> p.getUser().getDisplayName(), ChallengeParticipant::getStatus)
                .containsExactly(tuple("Test", JOINED), tuple("Ewa", INVITED), tuple("Jan", INVITED));
        assertThat(result.myStatus()).isEqualTo(JOINED);
        assertThat(result.creatorName()).isEqualTo("Test");
    }

    @Test
    void create_usuwaDuplikatyIMnieZListyZaproszonych() {
        service.create(me, request(TODAY, TODAY, List.of(2L, 2L, 1L)));

        verify(participantRepository, times(2)).save(any(ChallengeParticipant.class));
    }

    @Test
    void create_startWPrzeszlosci_odrzucaINicNieZapisuje() {
        assertThatThrownBy(() -> service.create(me, request(TODAY.minusDays(1), TODAY, List.of(2L))))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("past");

        verifyNoInteractions(challengeRepository, participantRepository);
    }

    @Test
    void create_tuzPoPolnocyWPolsce_dzisiajToJuzNowyDzien() {
        // 23:30 UTC 5 grudnia = 00:30 w Warszawie 6 grudnia
        Clock justAfterMidnight = Clock.fixed(Instant.parse("2026-12-05T23:30:00Z"), ZoneOffset.UTC);

        ChallengeSummaryDto result = serviceAt(justAfterMidnight)
                .create(me, request(TODAY, TODAY, List.of(2L)));

        assertThat(result.startDate()).isEqualTo(TODAY);
    }

    @Test
    void create_zaproszenieOsobySpozaZnajomych_odrzucaINicNieZapisuje() {
        assertThatThrownBy(() -> service.create(me, request(TODAY, TODAY, List.of(2L, 4L))))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("friends");

        verifyNoInteractions(challengeRepository, participantRepository);
    }

    // ---------- accept / decline ----------

    @Test
    void accept_zmieniaZaproszenieNaDolaczenie() {
        ChallengeParticipant invitation = new ChallengeParticipant(challenge(), ewa, INVITED);
        when(participantRepository.findByChallenge_IdAndUser_Id(10L, 2L)).thenReturn(Optional.of(invitation));

        ChallengeSummaryDto result = service.accept(ewa, 10L);

        assertThat(invitation.getStatus()).isEqualTo(JOINED);
        assertThat(result.myStatus()).isEqualTo(JOINED);
    }

    @Test
    void accept_juzDolaczony_konflikt() {
        when(participantRepository.findByChallenge_IdAndUser_Id(10L, 2L))
                .thenReturn(Optional.of(new ChallengeParticipant(challenge(), ewa, JOINED)));

        assertThatThrownBy(() -> service.accept(ewa, 10L))
                .isInstanceOf(ChallengeConflictException.class);
    }

    @Test
    void decline_usuwaZaproszenie() {
        ChallengeParticipant invitation = new ChallengeParticipant(challenge(), ewa, INVITED);
        when(participantRepository.findByChallenge_IdAndUser_Id(10L, 2L)).thenReturn(Optional.of(invitation));

        service.decline(ewa, 10L);

        verify(participantRepository).delete(invitation);
    }

    @Test
    void decline_poDolaczeniu_konfliktINicNieUsuwa() {
        when(participantRepository.findByChallenge_IdAndUser_Id(10L, 2L))
                .thenReturn(Optional.of(new ChallengeParticipant(challenge(), ewa, JOINED)));

        assertThatThrownBy(() -> service.decline(ewa, 10L))
                .isInstanceOf(ChallengeConflictException.class);
        verify(participantRepository, never()).delete(any());
    }

    // ---------- getDetails ----------

    @Test
    void getDetails_osobaSpozaWyzwania_dostaje404() {
        when(participantRepository.findByChallenge_IdAndUser_Id(10L, 4L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getDetails(stranger, 10L))
                .isInstanceOf(ChallengeNotFoundException.class);
    }

    @Test
    void getDetails_rankingTylkoDolaczonych_zZeramiIUkonczeniem() {
        Challenge challenge = challenge(); // cel 20, od 6.12 do 20.12
        when(participantRepository.findByChallenge_IdAndUser_Id(10L, 1L))
                .thenReturn(Optional.of(new ChallengeParticipant(challenge, me, JOINED)));
        when(participantRepository.findAllInChallenge(10L)).thenReturn(List.of(
                new ChallengeParticipant(challenge, me, JOINED),
                new ChallengeParticipant(challenge, ewa, JOINED),
                new ChallengeParticipant(challenge, jan, JOINED),
                new ChallengeParticipant(challenge, stranger, INVITED)));

        // północ 6.12 i północ 21.12 w Warszawie (zimą UTC+1)
        Instant from = Instant.parse("2026-12-05T23:00:00Z");
        Instant to = Instant.parse("2026-12-20T23:00:00Z");
        when(scanLogRepository.countChallengeScans(List.of(1L, 2L, 3L), 7L, from, to))
                .thenReturn(List.of(scans(1L, 7L), scans(2L, 21L)));

        ChallengeDetailsDto result = service.getDetails(me, 10L);

        assertThat(result.standings()).extracting(ChallengeStandingDto::displayName)
                .containsExactly("Ewa", "Test", "Jan");
        assertThat(result.standings()).extracting(ChallengeStandingDto::scans)
                .containsExactly(21L, 7L, 0L);
        assertThat(result.standings()).extracting(ChallengeStandingDto::completed)
                .containsExactly(true, false, false);
        assertThat(result.standings()).extracting(ChallengeStandingDto::me)
                .containsExactly(false, true, false);
        assertThat(result.invitedNames()).containsExactly("Obcy");
    }

    @Test
    void listMine_kazdeWyzwanieMaWlasnyRanking_najnowszeNajpierw() {
        Challenge older = challenge();
        Challenge newer = new Challenge(ewa, water, "Nowe", 5, TODAY.plusDays(3), TODAY.plusDays(10));
        ReflectionTestUtils.setField(newer, "id", 11L);

        ChallengeParticipant meInOlder = new ChallengeParticipant(older, me, JOINED);
        ChallengeParticipant meInNewer = new ChallengeParticipant(newer, me, INVITED);
        when(participantRepository.findAllForUser(1L)).thenReturn(List.of(meInOlder, meInNewer));
        when(participantRepository.findAllInChallenge(10L)).thenReturn(List.of(meInOlder));
        when(participantRepository.findAllInChallenge(11L)).thenReturn(List.of(
                meInNewer, new ChallengeParticipant(newer, ewa, JOINED)));
        when(scanLogRepository.countChallengeScans(any(), any(), any(), any())).thenReturn(List.of());

        List<ChallengeDetailsDto> result = service.listMine(me);

        assertThat(result).extracting(d -> d.challenge().title()).containsExactly("Nowe", "Woda do świąt");
        assertThat(result.get(0).challenge().myStatus()).isEqualTo(INVITED);
        assertThat(result.get(0).standings()).extracting(ChallengeStandingDto::displayName).containsExactly("Ewa");
        assertThat(result.get(0).invitedNames()).containsExactly("Test");
        assertThat(result.get(1).standings()).extracting(ChallengeStandingDto::displayName).containsExactly("Test");
    }

    // ---------- helpers ----------

    private ChallengeService serviceAt(Clock clock) {
        return new ChallengeService(challengeRepository, participantRepository, templateRepository,
                friendshipRepository, scanLogRepository, clock);
    }

    private Challenge challenge() {
        Challenge challenge = new Challenge(me, water, "Woda do świąt", 20, TODAY, LocalDate.of(2026, 12, 20));
        ReflectionTestUtils.setField(challenge, "id", 10L);
        return challenge;
    }

    private static CreateChallengeRequestDto request(LocalDate start, LocalDate end, List<Long> invitees) {
        return new CreateChallengeRequestDto("Woda do świąt", 7L, 20, start, end, invitees);
    }

    private static User user(Long id, String displayName) {
        User user = new User(displayName.toLowerCase() + "@example.com", "hash", displayName);
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    private static Friendship accepted(User sender, User addressee) {
        Friendship friendship = new Friendship(sender, addressee);
        friendship.accept();
        return friendship;
    }

    private static ScanLogRepository.UserScanCount scans(Long userId, long count) {
        return new ScanLogRepository.UserScanCount() {
            @Override public Long getUserId() { return userId; }
            @Override public Long getScans() { return count; }
        };
    }
}