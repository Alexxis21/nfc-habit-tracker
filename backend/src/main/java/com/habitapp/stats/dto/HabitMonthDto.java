package com.habitapp.stats.dto;

import java.time.LocalDate;
import java.util.List;

public record HabitMonthDto(
        String month,         
        LocalDate createdOn,   
        List<DayScansDto> days 
) {}