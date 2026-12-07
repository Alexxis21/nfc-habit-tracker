ALTER TABLE challenge
    ADD COLUMN template_id BIGINT NOT NULL REFERENCES habit_template(id);

ALTER TABLE challenge DROP COLUMN type;

ALTER TABLE challenge_participant DROP COLUMN progress_value;

ALTER TABLE challenge_participant
    ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'INVITED'
        CHECK (status IN ('INVITED', 'JOINED'));

CREATE INDEX idx_challenge_participant_user_id ON challenge_participant(user_id);