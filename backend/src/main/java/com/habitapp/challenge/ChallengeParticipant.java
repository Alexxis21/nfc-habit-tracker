package com.habitapp.challenge;

import java.time.Instant;

import com.habitapp.auth.User;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity 
@Table (name = "challenge_participant")
public class ChallengeParticipant {
    
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "challenge_id", nullable = false)
    private Challenge challenge;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ChallengeParticipantStatus status;

    @Column(name = "joined_at", nullable = false, updatable = false)
    private Instant joinedAt;

    protected ChallengeParticipant() {
        // Default constructor for JPA
    }

    public ChallengeParticipant(Challenge challenge, User user, ChallengeParticipantStatus status) {
        this.challenge = challenge;
        this.user = user;
        this.status = status;
    }

    @PrePersist
    protected void onCreate() {
        this.joinedAt = Instant.now();
    }

    public void accept() {
        this.status = ChallengeParticipantStatus.JOINED;
    }

    public Long getId() { return id; }
    public Challenge getChallenge() { return challenge; }
    public User getUser() { return user; }
    public ChallengeParticipantStatus getStatus() { return status; }
    public Instant getJoinedAt() { return joinedAt; }
}
