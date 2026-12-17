
package com.fitquest.auth.service;

import com.fitquest.auth.domain.entity.AppUser;
import com.fitquest.auth.domain.entity.PasswordResetToken;
import com.fitquest.auth.exception.InvalidPasswordResetTokenException;
import com.fitquest.auth.repository.PasswordResetTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;

@Service
public class PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final long tokenExpiration;

    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(
            PasswordResetTokenRepository tokenRepository,
            @Value("${fitquest.auth.password-reset-token-expiration}")
            long tokenExpiration
    ) {
        this.tokenRepository = tokenRepository;
        this.tokenExpiration = tokenExpiration;
    }

    @Transactional
    public String createPasswordResetToken(AppUser user) {

        tokenRepository.findAllByUserIdAndUsedAtIsNull(user.getId())
                .forEach(PasswordResetToken::markAsUsed);

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        PasswordResetToken resetToken = new PasswordResetToken(
                user,
                hashToken(rawToken),
                OffsetDateTime.now().plusNanos(
                        tokenExpiration * 1_000_000
                )
        );

        tokenRepository.save(resetToken);

        return rawToken;
    }

    @Transactional
    public PasswordResetToken validatePasswordResetToken(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new InvalidPasswordResetTokenException();
        }

        PasswordResetToken resetToken = tokenRepository
                .findByTokenHashForUpdate(hashToken(rawToken))
                .orElseThrow(InvalidPasswordResetTokenException::new);

        if (resetToken.isUsed() || resetToken.isExpired()) {
            throw new InvalidPasswordResetTokenException();
        }

        if (!resetToken.getUser().isEnabled()) {
            throw new InvalidPasswordResetTokenException();
        }

        return resetToken;
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder().encodeToString(hash);

        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(
                    "SHA-256 algorithm is unavailable",
                    exception
            );
        }
    }
}
