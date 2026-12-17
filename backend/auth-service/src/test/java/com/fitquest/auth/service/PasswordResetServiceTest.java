
package com.fitquest.auth.service;

import com.fitquest.auth.domain.entity.AppUser;
import com.fitquest.auth.domain.entity.PasswordResetToken;
import com.fitquest.auth.exception.InvalidPasswordResetTokenException;
import com.fitquest.auth.repository.PasswordResetTokenRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceTest {

    @Mock
    private PasswordResetTokenRepository tokenRepository;

    private PasswordResetService passwordResetService;

    private AppUser user;

    @BeforeEach
    void setUp() {
        passwordResetService =
                new PasswordResetService(tokenRepository, 900000);

        user = new AppUser(
                "test@fitquest.com",
                "encoded-password"
        );
    }

    @Test
    void createPasswordResetTokenShouldStoreHashedToken() {

        when(tokenRepository.findAllByUserIdAndUsedAtIsNull(any()))
                .thenReturn(List.of());

        ArgumentCaptor<PasswordResetToken> captor =
                ArgumentCaptor.forClass(PasswordResetToken.class);

        String rawToken =
                passwordResetService.createPasswordResetToken(user);

        verify(tokenRepository).save(captor.capture());

        PasswordResetToken savedToken = captor.getValue();

        assertNotNull(rawToken);
        assertFalse(rawToken.isBlank());
        assertNotEquals(rawToken, savedToken.getTokenHash());
        assertNotNull(savedToken.getExpiresAt());
        assertTrue(savedToken.getExpiresAt().isAfter(
                OffsetDateTime.now()
        ));
    }

    @Test
    void validatePasswordResetTokenShouldAcceptValidToken() {

        String rawToken = "valid-test-token";

        PasswordResetToken token = mock(PasswordResetToken.class);

        when(tokenRepository.findByTokenHashForUpdate(anyString()))
                .thenReturn(Optional.of(token));

        when(token.isUsed()).thenReturn(false);
        when(token.isExpired()).thenReturn(false);

        AppUser enabledUser = mock(AppUser.class);
        when(token.getUser()).thenReturn(enabledUser);
        when(enabledUser.isEnabled()).thenReturn(true);

        PasswordResetToken result =
                passwordResetService.validatePasswordResetToken(rawToken);

        assertSame(token, result);
    }

    @Test
    void validatePasswordResetTokenShouldRejectUsedToken() {

        PasswordResetToken token = mock(PasswordResetToken.class);

        when(tokenRepository.findByTokenHashForUpdate(anyString()))
                .thenReturn(Optional.of(token));

        when(token.isUsed()).thenReturn(true);

        assertThrows(
                InvalidPasswordResetTokenException.class,
                () -> passwordResetService.validatePasswordResetToken(
                        "used-token"
                )
        );
    }

    @Test
    void validatePasswordResetTokenShouldRejectExpiredToken() {

        PasswordResetToken token = mock(PasswordResetToken.class);

        when(tokenRepository.findByTokenHashForUpdate(anyString()))
                .thenReturn(Optional.of(token));

        when(token.isUsed()).thenReturn(false);
        when(token.isExpired()).thenReturn(true);

        assertThrows(
                InvalidPasswordResetTokenException.class,
                () -> passwordResetService.validatePasswordResetToken(
                        "expired-token"
                )
        );
    }

    @Test
    void validatePasswordResetTokenShouldRejectUnknownToken() {

        when(tokenRepository.findByTokenHashForUpdate(anyString()))
                .thenReturn(Optional.empty());

        assertThrows(
                InvalidPasswordResetTokenException.class,
                () -> passwordResetService.validatePasswordResetToken(
                        "unknown-token"
                )
        );
    }
}
