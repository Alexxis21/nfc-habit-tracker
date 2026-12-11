package com.habitapp.stats;

import com.habitapp.habit.Habit;
import com.habitapp.habit.HabitNotFoundException;
import com.habitapp.habit.HabitRepository;
import com.habitapp.habit.HabitTemplate;
import com.habitapp.scan.ScanLogRepository;
import com.habitapp.scan.ScanProgress;
import com.habitapp.stats.StatsCalculator.DailyScans;
import com.habitapp.stats.StatsCalculator.HabitInfo;
import com.habitapp.stats.dto.DayScansDto;
import com.habitapp.stats.dto.HabitMonthDto;
import com.habitapp.stats.dto.MonthDayStatsDto;
import com.habitapp.stats.dto.MonthStatsDto;
import com.habitapp.stats.dto.StatsResponseDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatsService {

    private static final Map<String, Integer> RANGE_DAYS = Map.of("7d", 7, "30d", 30, "90d", 90);

    private final HabitRepository habitRepository;
    private final ScanLogRepository scanLogRepository;
    private final ScanProgress scanProgress;
    private final Clock clock;

    public StatsService(
            HabitRepository habitRepository,
            ScanLogRepository scanLogRepository,
            ScanProgress scanProgress,
            Clock clock
    ) {
        this.habitRepository = habitRepository;
        this.scanLogRepository = scanLogRepository;
        this.scanProgress = scanProgress;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public StatsResponseDto getStats(Long userId, String range, String timeZone) {
        Integer days = RANGE_DAYS.get(range);
        if (days == null) {
            throw new IllegalArgumentException("Invalid range: " + range + " (allowed: 7d, 30d, 90d)");
        }

        ZoneId zone = scanProgress.parseZone(timeZone);
        LocalDate to = clock.instant().atZone(zone).toLocalDate();
        LocalDate from = to.minusDays(days - 1);
        Instant fromInstant = from.atStartOfDay(zone).toInstant();
        Instant toInstant = to.plusDays(1).atStartOfDay(zone).toInstant();

        List<HabitInfo> habits = habitRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(habit -> toInfo(habit, zone))
                .toList();

        List<DailyScans> scans = scanLogRepository
                .countSuccessfulScansPerDay(userId, zone.getId(), fromInstant, toInstant).stream()
                .map(row -> new DailyScans(row.getHabitId(), row.getDay(), row.getCount()))
                .toList();

        return StatsCalculator.calculate(range, from, to, habits, scans);
    }

    @Transactional(readOnly = true)
    public HabitMonthDto getHabitMonth(Long userId, Long habitId, String month, String timeZone) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
            .orElseThrow(() -> new HabitNotFoundException(habitId));

        ZoneId zone = scanProgress.parseZone(timeZone);
        LocalDate today = clock.instant().atZone(zone).toLocalDate();
        YearMonth yearMonth = parseMonth(month, today);

        LocalDate from = yearMonth.atDay(1);
        LocalDate to = yearMonth.atEndOfMonth().isAfter(today) ? today : yearMonth.atEndOfMonth();

        Map<LocalDate, Long> countsByDay = new HashMap<>();
        if(!from.isAfter(to)) {
            scanLogRepository.countSuccessfulScansPerDayForHabit(habitId, zone.getId(), from.atStartOfDay(zone).toInstant(), to.plusDays(1).atStartOfDay(zone).toInstant())
                .forEach(row -> countsByDay.put(row.getDay(), row.getCount()));
        }

        List<DayScansDto> days = new ArrayList<>();
        for (LocalDate day = from; !day.isAfter(to); day = day.plusDays(1)) {
            days.add(new DayScansDto(day, countsByDay.getOrDefault(day, 0L)));
        }

        return new HabitMonthDto(yearMonth.toString(), habit.getCreatedAt().atZone(zone).toLocalDate(), days);
    }

    @Transactional(readOnly = true)
    public MonthStatsDto getMonth(Long userId, String month, String timeZone) {
        ZoneId zone = scanProgress.parseZone(timeZone);
        LocalDate today = clock.instant().atZone(zone).toLocalDate();
        YearMonth yearMonth = parseMonth(month, today);

        LocalDate from = yearMonth.atDay(1);
        LocalDate to = yearMonth.atEndOfMonth().isAfter(today) ? today : yearMonth.atEndOfMonth();

        List<HabitInfo> habits = habitRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(habit -> toInfo(habit, zone))
                .toList();
        LocalDate firstHabitOn = habits.stream()
                .map(HabitInfo::createdOn)
                .min(Comparator.naturalOrder())
                .orElse(null);

        List<MonthDayStatsDto> days = List.of();
        if (!from.isAfter(to)) {
            List<DailyScans> scans = scanLogRepository
                    .countSuccessfulScansPerDay(userId, zone.getId(),
                            from.atStartOfDay(zone).toInstant(),
                            to.plusDays(1).atStartOfDay(zone).toInstant())
                    .stream()
                    .map(row -> new DailyScans(row.getHabitId(), row.getDay(), row.getCount()))
                    .toList();
            days = StatsCalculator.dailyCompletion(from, to, habits, scans);
        }

        return new MonthStatsDto(yearMonth.toString(), firstHabitOn, days);
    }

    private static YearMonth parseMonth(String month, LocalDate today) {
        if (month == null || month.isBlank()) {
            return YearMonth.from(today);
        }
        try {
            return YearMonth.parse(month);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Invalid month: " + month + " (expected YYYY-MM)");
        }
    }

    private HabitInfo toInfo(Habit habit, ZoneId zone) {
        HabitTemplate template = habit.getTemplate();
        return new HabitInfo(
                habit.getId(),
                habit.getDisplayTitle(),
                template.getIcon(),
                template.getCategory().getName(),
                template.getCategory().getColorHex(),
                habit.getDailyTargetCount(),
                habit.getScheduledDays(),
                habit.getCreatedAt().atZone(zone).toLocalDate(),
                scanProgress.activeStreak(habit, zone)
        );
    }
}