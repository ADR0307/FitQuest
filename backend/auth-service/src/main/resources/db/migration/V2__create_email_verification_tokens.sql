
CREATE TABLE email_verification_tokens (
                                           id UUID PRIMARY KEY,
                                           user_id UUID NOT NULL,
                                           token_hash VARCHAR(255) NOT NULL,
                                           expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
                                           used_at TIMESTAMP WITH TIME ZONE,
                                           created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                           CONSTRAINT fk_email_verification_user
                                               FOREIGN KEY (user_id)
                                                   REFERENCES app_users(id)
                                                   ON DELETE CASCADE,

                                           CONSTRAINT uk_email_verification_token_hash
                                               UNIQUE (token_hash)
);

CREATE INDEX idx_email_verification_user_id
    ON email_verification_tokens(user_id);

CREATE INDEX idx_email_verification_expires_at
    ON email_verification_tokens(expires_at);
