package com.habitapp.challenge;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.habitapp.auth.UserPrincipal;
import com.habitapp.challenge.dto.ChallengeDetailsDto;
import com.habitapp.challenge.dto.ChallengeSummaryDto;
import com.habitapp.challenge.dto.CreateChallengeRequestDto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@Tag(name = "Challenges", description = "Group challenges between friends: create, accept invitations, see standings.")
@RestController
@RequestMapping("/api/challenges")
public class ChallengeController {

    private final ChallengeService challengeService;

    public ChallengeController(ChallengeService challengeService) {
        this.challengeService = challengeService;
    }

    @Operation(summary = "My challenges with standings",
            description = "Challenges the caller has joined or been invited to, newest start date first.")
    @GetMapping
    public List<ChallengeDetailsDto> listMine(@AuthenticationPrincipal UserPrincipal principal) {
        return challengeService.listMine(principal.getUser());
    }

    @Operation(summary = "Create a challenge",
            description = "Creator joins automatically; invitees must be accepted friends. Start date cannot be in the past.")
    @ApiResponse(responseCode = "201", description = "Challenge created")
    @ApiResponse(responseCode = "400", description = "Invalid dates, no invitees, or an invitee is not a friend")
    @ApiResponse(responseCode = "404", description = "Habit template not found")
    @PostMapping
    public ResponseEntity<ChallengeSummaryDto> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateChallengeRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(challengeService.create(principal.getUser(), request));
    }

    @Operation(summary = "Challenge details with standings",
            description = "Each joined participant's own count of scans of the challenge template within its dates.")
    @ApiResponse(responseCode = "404", description = "Challenge not found, or the caller is not a participant")
    @GetMapping("/{id}")
    public ChallengeDetailsDto getDetails(
            @AuthenticationPrincipal UserPrincipal principal,
            @Parameter(description = "Challenge id", example = "1") @PathVariable Long id
    ) {
        return challengeService.getDetails(principal.getUser(), id);
    }

    @Operation(summary = "Accept a challenge invitation")
    @ApiResponse(responseCode = "404", description = "Challenge not found, or the caller was not invited")
    @ApiResponse(responseCode = "409", description = "Already joined")
    @PutMapping("/{id}/accept")
    public ChallengeSummaryDto accept(
            @AuthenticationPrincipal UserPrincipal principal,
            @Parameter(description = "Challenge id", example = "1") @PathVariable Long id
    ) {
        return challengeService.accept(principal.getUser(), id);
    }

    @Operation(summary = "Decline a challenge invitation")
    @ApiResponse(responseCode = "204", description = "Invitation declined")
    @ApiResponse(responseCode = "404", description = "Challenge not found, or the caller was not invited")
    @ApiResponse(responseCode = "409", description = "Already joined, so there is no invitation to decline")
    @DeleteMapping("/{id}/invitation")
    public ResponseEntity<Void> decline(
            @AuthenticationPrincipal UserPrincipal principal,
            @Parameter(description = "Challenge id", example = "1") @PathVariable Long id
    ) {
        challengeService.decline(principal.getUser(), id);
        return ResponseEntity.noContent().build();
    }
}