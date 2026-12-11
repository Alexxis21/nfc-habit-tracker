package com.habitapp.stats.dto;

import java.time.LocalDate;
import java.util.List;

public record MonthStatsDto(String month, LocalDate firstHabitOn, List<MonthDayStatsDto> days) {
    
}
