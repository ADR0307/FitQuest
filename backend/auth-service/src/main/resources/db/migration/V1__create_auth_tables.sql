
CREATE TABLE app_users (
                           id UUID PRIMARY KEY,
                           email VARCHAR(255) NOT NULL,
                           password_hash VARCHAR(255),
                           email_verified BOOLEAN NOT NULL DEFAULT FALSE,
                           enabled BOOLEAN NOT NULL DEFAULT TRUE,
                           created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                           updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Email comparison is case-insensitive.
CREATE UNIQUE INDEX uk_app_users_email_lower
    ON app_users (LOWER(email));


-- 2. External identities (Google, Apple)
CREATE TABLE user_identities (
                                 id UUID PRIMARY KEY,
                                 user_id UUID NOT NULL,
                                 provider VARCHAR(20) NOT NULL,
                                 provider_user_id VARCHAR(255) NOT NULL,
                                 created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                 CONSTRAINT fk_user_identities_user
                                     FOREIGN KEY (user_id)
                                         REFERENCES app_users(id)
                                         ON DELETE CASCADE,

                                 CONSTRAINT chk_user_identities_provider
                                     CHECK (provider IN ('GOOGLE', 'APPLE')),

                                 CONSTRAINT uk_user_identity_provider_user
                                     UNIQUE (provider, provider_user_id),

                                 CONSTRAINT uk_user_identity_user_provider
                                     UNIQUE (user_id, provider)
);

CREATE INDEX idx_user_identities_user_id
    ON user_identities(user_id);


-- 3. Refresh tokens
CREATE TABLE refresh_tokens (
                                id UUID PRIMARY KEY,
                                user_id UUID NOT NULL,
                                token_hash VARCHAR(255) NOT NULL,
                                expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
                                revoked_at TIMESTAMP WITH TIME ZONE,
                                replaced_by_token_id UUID,
                                created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                CONSTRAINT fk_refresh_tokens_user
                                    FOREIGN KEY (user_id)
                                        REFERENCES app_users(id)
                                        ON DELETE CASCADE,

                                CONSTRAINT fk_refresh_tokens_replacement
                                    FOREIGN KEY (replaced_by_token_id)
                                        REFERENCES refresh_tokens(id),

                                CONSTRAINT uk_refresh_tokens_hash
                                    UNIQUE (token_hash)
);

CREATE INDEX idx_refresh_tokens_user_id
    ON refresh_tokens(user_id);

CREATE INDEX idx_refresh_tokens_expires_at
    ON refresh_tokens(expires_at);
