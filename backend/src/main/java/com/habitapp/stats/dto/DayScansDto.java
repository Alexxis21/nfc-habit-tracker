package com.habitapp.stats.dto;

import java.time.LocalDate;

public record DayScansDto(LocalDate date, long scans) {}