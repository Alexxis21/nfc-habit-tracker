package com.habitapp.challenge;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChallengeParticipantRepository extends JpaRepository<ChallengeParticipant, Long> {
    
    @Query("""
        SELECT p FROM ChallengeParticipant p
        JOIN FETCH p.challenge c
        JOIN FETCH c.template
        JOIN FETCH c.creator
        WHERE p.user.id = :userId""")
    List<ChallengeParticipant> findAllForUser(@Param("userId") Long userId);

    @Query("""
        SELECT p FROM ChallengeParticipant p
        JOIN FETCH p.user
        WHERE p.challenge.id = :challengeId""")
    List<ChallengeParticipant> findAllInChallenge(@Param("challengeId") Long challengeId);

    Optional<ChallengeParticipant> findByChallenge_IdAndUser_Id(Long challengeId, Long userId);
}
