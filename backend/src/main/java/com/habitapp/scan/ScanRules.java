package com.habitapp.scan;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.function.Predicate;
import java.util.Optional;

public final class ScanRules {

    public static final Duration COOLDOWN = Duration.ofMinutes(5);
    private static final int BASE_POINTS = 10;
    private static final int STREAK_BONUS_PER_DAY = 2;
    private static final int MAX_STREAK_BONUS = 50;

    private ScanRules() {
    }

    private static Optional<LocalDate> previousScheduledDay(LocalDate before, List<Integer> scheduledDays){
        for (int daysBack = 1; daysBack <= 7; daysBack++){
            LocalDate day = before.minusDays(daysBack);
            if (scheduledDays.contains(day.getDayOfWeek().getValue())){
                return Optional.of(day);
            }
        }
        return Optional.empty();
    }

    private static boolean streakIntact(LocalDate today, List<Integer> scheduledDays, Predicate<LocalDate> wasCompleted) {
        Optional<LocalDate> previous = previousScheduledDay(today, scheduledDays);
        if (previous.isEmpty()) {
            return false;
        }
        if (wasCompleted.test(previous.get())) {
            return true;
        }
        return previousScheduledDay(previous.get(), scheduledDays).map(wasCompleted::test).orElse(false);
    }

    public static boolean isInCooldown(Instant lastSuccessfulScan, Instant now) {
        return lastSuccessfulScan.plus(COOLDOWN).isAfter(now);
    }

    public static int nextStreak(int currentStreak, LocalDate today,
                                 List<Integer> scheduledDays, Predicate<LocalDate> wasCompleted) {
        return streakIntact(today, scheduledDays, wasCompleted) ? currentStreak + 1 : 1;
    }

    public static int pointsFor(int streak) {
        return BASE_POINTS + Math.min(streak * STREAK_BONUS_PER_DAY, MAX_STREAK_BONUS);
    }

    public static int pointsForScan(int streak, long scansToday, int dailyTarget) {
        return scansToday <=dailyTarget ? pointsFor(streak) : 0;
    }

    public static int activeStreak(int storedStreak, LocalDate today, List<Integer> scheduledDays, Predicate<LocalDate> wasCompleted) {
        if (wasCompleted.test(today)){
            return storedStreak;
        } 
        return streakIntact(today, scheduledDays, wasCompleted) ? storedStreak : 0;
    }
}