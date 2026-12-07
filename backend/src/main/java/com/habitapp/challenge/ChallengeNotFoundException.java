package com.habitapp.challenge;

public class ChallengeNotFoundException extends RuntimeException {
    public ChallengeNotFoundException() {
        super("Challenge not found");
    }
}