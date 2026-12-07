package com.habitapp.challenge.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateChallengeRequestDto(
    @NotBlank @Size(max = 150) String title,
    @NotNull Long templateId,
    @NotNull @Min(1) @Max(1000) Integer targetValue,
    @NotNull LocalDate startDate,
    @NotNull LocalDate endDate,
    @NotEmpty List<Long> inviteeIds
) {
    
}
