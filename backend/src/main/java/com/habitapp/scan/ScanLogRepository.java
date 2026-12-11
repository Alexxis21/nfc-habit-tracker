package com.habitapp.scan;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.time.LocalDate;

public interface ScanLogRepository extends JpaRepository<ScanLog, Long> {

    Optional<ScanLog> findFirstByNfcTagIdAndStatusOrderByScannedAtDesc(Long nfcTagId, ScanStatus status);

    Optional<ScanLog> findFirstByHabitIdAndStatusOrderByScannedAtDesc(Long habitId, ScanStatus status);

    long countByHabitIdAndStatusAndScannedAtGreaterThanEqualAndScannedAtLessThan(
            Long habitId, ScanStatus status, Instant fromInclusive, Instant toExclusive);

    interface DailyScanCount {
        Long getHabitId();
        LocalDate getDay();
        Long getCount();
    }

    interface UserPoints{
        Long getUserId();
        Long getPoints();
    }

    @Query(value = """
        SELECT habit_id AS habitId,
                   (scanned_at AT TIME ZONE :zone)::date AS day,
                   COUNT(*) AS count
            FROM scan_log
            WHERE user_id = :userId
              AND status = 'SUCCESS'
              AND scanned_at >= :from
              AND scanned_at < :to
            GROUP BY habit_id, day
            """, nativeQuery = true)

     List<DailyScanCount> countSuccessfulScansPerDay(
            @Param("userId") Long userId,
            @Param("zone") String zone,
            @Param("from") Instant from,
            @Param("to") Instant to);

    @Query(value = """
        SELECT habit_id AS habitId,
            (scanned_at AT TIME ZONE :zone)::date AS day,
            COUNT(*) AS count
        FROM scan_log
        WHERE habit_id = :habitId
        AND status = 'SUCCESS'
        AND scanned_at >= :from
        AND scanned_at < :to
        GROUP BY habit_id, day
        """, nativeQuery = true)
    List<DailyScanCount> countSuccessfulScansPerDayForHabit(
        @Param("habitId") Long habitId,
        @Param("zone") String zone,
        @Param("from") Instant from,
        @Param("to") Instant to);

    @Query("""
        SELECT s.user.id AS userId, SUM(s.pointsAwarded) AS points
        FROM ScanLog s
        WHERE s.user.id IN :userIds
            AND s.status = com.habitapp.scan.ScanStatus.SUCCESS
        GROUP BY s.user.id
        """)
    List<UserPoints> sumPoints(
        @Param("userIds") List<Long> userIds);

    interface UserScanCount{ Long getUserId(); Long getScans(); }

    @Query("""
        SELECT s.user.id AS userId, COUNT(s) AS scans
        FROM ScanLog s
        WHERE s.user.id IN :userIds
            AND s.habit.template.id = :templateId
            AND s.status = com.habitapp.scan.ScanStatus.SUCCESS
            AND s.pointsAwarded > 0
            AND s.scannedAt >= :from
            AND s.scannedAt < :to
        GROUP BY s.user.id
        """)
    List<UserScanCount> countChallengeScans(
        @Param("userIds") List<Long> userIds,
        @Param("templateId") Long templateId,
        @Param ("from") Instant from,
        @Param ("to") Instant to);

            
}