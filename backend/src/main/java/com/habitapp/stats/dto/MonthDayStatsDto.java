package com.habitapp.stats.dto;

import java.time.LocalDate;

public record MonthDayStatsDto(LocalDate date, int scheduled, int completed) {}