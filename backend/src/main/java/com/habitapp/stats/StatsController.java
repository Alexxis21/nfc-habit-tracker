package com.habitapp.stats;

import com.habitapp.auth.UserPrincipal;
import com.habitapp.stats.dto.HabitMonthDto;
import com.habitapp.stats.dto.MonthStatsDto;
import com.habitapp.stats.dto.StatsResponseDto;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Statistics", description = "Get statistics about the user's habits.")
@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @Operation(summary = "Get statistics", description = "Returns totals, the completion rate")
    @ApiResponse(responseCode = "200", description = "Statistics retrieved successfully")
    @ApiResponse(responseCode = "400", description = "Invalid input data")
    @GetMapping
    public StatsResponseDto getStats(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "7d") String range,
            @RequestParam(required = false) String timeZone
    ) {
        return statsService.getStats(principal.getUser().getId(), range, timeZone);
    }

    @Operation(summary = "Monthly calendar of one habit",
        description = "Returns the number of successful scans per day of the given month for one habit of the caller. "
                + "Days without scans have 0. For the current month the list ends today.")
    @ApiResponse(responseCode = "200", description = "Days of the month with scan counts")
    @ApiResponse(responseCode = "400", description = "Invalid month (expected YYYY-MM) or time zone")
    @ApiResponse(responseCode = "404", description = "Habit not found, or it belongs to another user")
    @GetMapping("/habits/{habitId}/month")
    public HabitMonthDto getHabitMonth(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long habitId,
            @RequestParam(required = false) String month,
            @RequestParam(required = false) String timeZone
    ) {
        return statsService.getHabitMonth(principal.getUser().getId(), habitId, month, timeZone);
    }

    @Operation(summary = "Monthly overview of all habits",
        description = "For each day of the month: how many habits were scheduled and how many of them reached their daily target. "
                + "For the current month the list ends today.")
    @ApiResponse(responseCode = "200", description = "Days of the month with scheduled and completed habit counts")
    @ApiResponse(responseCode = "400", description = "Invalid month (expected YYYY-MM) or time zone")
    @GetMapping("/month")
    public MonthStatsDto getMonth(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String month,
            @RequestParam(required = false) String timeZone
    ) {
        return statsService.getMonth(principal.getUser().getId(), month, timeZone);
    }
} 