package com.habitapp.challenge;

import com.habitapp.auth.User;
import com.habitapp.habit.HabitTemplate;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "challenge")
public class Challenge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id", nullable = false)
    private User creator;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id", nullable = false)
    private HabitTemplate template;

    @Column(nullable = false)
    private String title;

    @Column(name = "target_value", nullable = false)
    private Integer targetValue;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Challenge() {
        // Default constructor for JPA
    }

    public Challenge(User creator, HabitTemplate template, String title, Integer targetValue, LocalDate startDate, LocalDate endDate) {
        this.creator = creator;
        this.template = template;
        this.title = title;
        this.targetValue = targetValue;
        this.startDate = startDate;
        this.endDate = endDate;
        this.createdAt = Instant.now();
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public User getCreator() { return creator; }
    public HabitTemplate getTemplate() {return template;}
    public String getTitle() { return title; }
    public Integer getTargetValue() { return targetValue; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public Instant getCreatedAt() { return createdAt; }
}