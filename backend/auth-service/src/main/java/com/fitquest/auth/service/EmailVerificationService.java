
package com.fitquest.auth.service;

import com.fitquest.auth.domain.entity.AppUser;
import com.fitquest.auth.domain.entity.EmailVerificationToken;
import com.fitquest.auth.exception.InvalidEmailVerificationTokenException;
import com.fitquest.auth.repository.AppUserRepository;
import com.fitquest.auth.repository.EmailVerificationTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.UUID;

@Service
public class EmailVerificationService {

    private final EmailVerificationTokenRepository tokenRepository;
    private final AppUserRepository appUserRepository;
    private final long tokenExpiration;

    private final SecureRandom secureRandom = new SecureRandom();

    public EmailVerificationService(
            EmailVerificationTokenRepository tokenRepository,
            AppUserRepository appUserRepository,
            @Value("${fitquest.email.verification-token-expiration}")
            long tokenExpiration
    ) {
        this.tokenRepository = tokenRepository;
        this.appUserRepository = appUserRepository;
        this.tokenExpiration = tokenExpiration;
    }

    @Transactional
    public String createVerificationToken(AppUser user) {

        tokenRepository.findAllByUserIdAndUsedAtIsNull(user.getId())
                .forEach(EmailVerificationToken::markAsUsed);

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        EmailVerificationToken verificationToken =
                new EmailVerificationToken(
                        user,
                        hashToken(rawToken),
                        OffsetDateTime.now().plusNanos(
                                tokenExpiration * 1_000_000
                        )
                );

        tokenRepository.save(verificationToken);

        return rawToken;
    }

    @Transactional
    public void verifyEmail(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new InvalidEmailVerificationTokenException();
        }

        EmailVerificationToken token = tokenRepository
                .findByTokenHash(hashToken(rawToken))
                .orElseThrow(InvalidEmailVerificationTokenException::new);

        if (token.isUsed() || token.isExpired()) {
            throw new InvalidEmailVerificationTokenException();
        }

        AppUser user = token.getUser();

        if (!user.isEnabled()) {
            throw new InvalidEmailVerificationTokenException();
        }

        user.setEmailVerified(true);
        token.markAsUsed();

        appUserRepository.save(user);
        tokenRepository.save(token);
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
                    "SHA-256 algorithm is not available",
                    exception
            );
        }
    }
}
