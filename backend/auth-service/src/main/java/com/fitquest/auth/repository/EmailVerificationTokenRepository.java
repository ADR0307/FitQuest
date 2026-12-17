
package com.fitquest.auth.repository;

import com.fitquest.auth.domain.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmailVerificationTokenRepository
        extends JpaRepository<EmailVerificationToken, UUID> {

    Optional<EmailVerificationToken> findByTokenHash(String tokenHash);

    List<EmailVerificationToken> findAllByUserId(UUID userId);

    List<EmailVerificationToken> findAllByUserIdAndUsedAtIsNull(
            UUID userId
    );

    List<EmailVerificationToken> findAllByExpiresAtBefore(
            OffsetDateTime dateTime
    );
}
