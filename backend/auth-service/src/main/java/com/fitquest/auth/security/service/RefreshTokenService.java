
package com.fitquest.auth.security.service;

import com.fitquest.auth.domain.entity.AppUser;
import com.fitquest.auth.domain.entity.RefreshToken;
import com.fitquest.auth.dto.response.AuthTokenResponse;
import com.fitquest.auth.exception.InvalidRefreshTokenException;
import com.fitquest.auth.repository.RefreshTokenRepository;
import com.fitquest.auth.security.jwt.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;
    private final long refreshTokenExpiration;

    private final SecureRandom secureRandom = new SecureRandom();

    public RefreshTokenService(
            RefreshTokenRepository refreshTokenRepository,
            JwtService jwtService,
            @Value("${fitquest.jwt.refresh-token-expiration}")
            long refreshTokenExpiration
    ) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.jwtService = jwtService;
        this.refreshTokenExpiration = refreshTokenExpiration;
    }

    @Transactional
    public String createRefreshToken(AppUser user) {
        GeneratedRefreshToken generated = generateAndSave(user);
        return generated.rawToken();
    }

    @Transactional(noRollbackFor = InvalidRefreshTokenException.class)
    public AuthTokenResponse rotateRefreshToken(String rawToken) {

        String tokenHash = hashToken(rawToken);

        RefreshToken currentToken = refreshTokenRepository
                .findByTokenHashForUpdate(tokenHash)
                .orElseThrow(InvalidRefreshTokenException::new);

        AppUser user = currentToken.getUser();

        if (currentToken.isRevoked()) {
            revokeAllActiveTokens(user);
            throw new InvalidRefreshTokenException();
        }

        OffsetDateTime now = OffsetDateTime.now();

        if (!currentToken.getExpiresAt().isAfter(now)
                || !user.isEnabled()) {
            throw new InvalidRefreshTokenException();
        }

        GeneratedRefreshToken generated = generateAndSave(user);

        currentToken.replaceWith(generated.entity().getId());

        String accessToken = jwtService.generateAccessToken(
                user.getId(),
                user.getEmail()
        );

        return new AuthTokenResponse(
                user.getId(),
                user.getEmail(),
                accessToken,
                generated.rawToken(),
                "Bearer",
                jwtService.getAccessTokenExpiration() / 1000
        );
    }

    private GeneratedRefreshToken generateAndSave(AppUser user) {

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        String tokenHash = hashToken(rawToken);

        RefreshToken refreshToken = new RefreshToken(
                user,
                tokenHash,
                OffsetDateTime.now().plusNanos(
                        refreshTokenExpiration * 1_000_000
                )
        );

        RefreshToken savedToken = refreshTokenRepository.save(refreshToken);

        return new GeneratedRefreshToken(rawToken, savedToken);
    }

    private void revokeAllActiveTokens(AppUser user) {

        OffsetDateTime now = OffsetDateTime.now();

        refreshTokenRepository
                .findAllByUserIdAndRevokedAtIsNull(user.getId())
                .forEach(token -> token.revoke(now));
    }

    public String hashToken(String token) {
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

    @Transactional
    public void revokeRefreshToken(UUID userId, String rawToken) {
        String tokenHash = hashToken(rawToken);

        refreshTokenRepository.findByTokenHashForUpdate(tokenHash)
                .filter(token -> token.getUser().getId().equals(userId))
                .filter(token -> !token.isRevoked())
                .ifPresent(token -> token.revoke(OffsetDateTime.now()));
    }


    @Transactional
    public void revokeAllRefreshTokens(UUID userId) {

        List<RefreshToken> activeTokens =
                refreshTokenRepository.findAllByUserIdAndRevokedAtIsNull(userId);

        OffsetDateTime now = OffsetDateTime.now();

        activeTokens.forEach(token -> token.revoke(now));

        refreshTokenRepository.saveAll(activeTokens);
    }


    private record GeneratedRefreshToken(
            String rawToken,
            RefreshToken entity
    ) {}
}
