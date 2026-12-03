package com.habitapp.social;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.habitapp.auth.UserPrincipal;
import com.habitapp.social.dto.LeaderboardEntryDto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Leaderboard", description = "Get leaderboard information about the user's friends.")
@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {
    private final LeaderboardService leaderboardService;

    public LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }


    @Operation(summary = "Streak leaderboard",
            description = "Ranks the caller and their accepted friends by their longest ongoing streak. Ties share a rank.")
    @GetMapping
    public List<LeaderboardEntryDto> getLeaderboard(@AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) String timeZone
    ) {
        return leaderboardService.getLeaderboard(principal.getUser(), timeZone);
    }
}
