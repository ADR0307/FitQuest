
package com.fitquest.auth.service;

import com.fitquest.auth.domain.entity.AppUser;
import com.fitquest.auth.domain.entity.UserIdentity;
import com.fitquest.auth.domain.enums.AuthProvider;
import com.fitquest.auth.dto.response.AuthTokenResponse;
import com.fitquest.auth.exception.EmailAlreadyExistsException;
import com.fitquest.auth.exception.GoogleOAuthUnavailableException;
import com.fitquest.auth.exception.InvalidCredentialsException;
import com.fitquest.auth.repository.AppUserRepository;
import com.fitquest.auth.repository.UserIdentityRepository;
import com.fitquest.auth.security.jwt.JwtService;
import com.fitquest.auth.security.service.RefreshTokenService;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.IOException;
import java.security.GeneralSecurityException;


@Service
public class GoogleAuthService {

    private final GoogleIdTokenVerifier googleIdTokenVerifier;
    private final AppUserRepository appUserRepository;
    private final UserIdentityRepository userIdentityRepository;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    public GoogleAuthService(
            GoogleIdTokenVerifier googleIdTokenVerifier,
            AppUserRepository appUserRepository,
            UserIdentityRepository userIdentityRepository,
            JwtService jwtService,
            RefreshTokenService refreshTokenService
    ) {
        this.googleIdTokenVerifier = googleIdTokenVerifier;
        this.appUserRepository = appUserRepository;
        this.userIdentityRepository = userIdentityRepository;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }


    @Transactional
    public AuthTokenResponse loginWithGoogle(String idToken) {

        if (idToken == null || idToken.isBlank()) {
            throw new InvalidCredentialsException();
        }

        GoogleIdToken googleIdToken;

        try {
            googleIdToken = googleIdTokenVerifier.verify(idToken);

        } catch (IllegalArgumentException exception) {
            throw new InvalidCredentialsException();

        } catch (GeneralSecurityException | IOException exception) {
            throw new GoogleOAuthUnavailableException(exception);
        }

        if (googleIdToken == null) {
            throw new InvalidCredentialsException();
        }

        GoogleIdToken.Payload payload = googleIdToken.getPayload();

        String googleUserId = payload.getSubject();
        String email = payload.getEmail();

        if (googleUserId == null || googleUserId.isBlank()
                || email == null || email.isBlank()
                || !Boolean.TRUE.equals(payload.getEmailVerified())) {

            throw new InvalidCredentialsException();
        }

        AppUser user = userIdentityRepository
                .findByProviderAndProviderUserId(
                        AuthProvider.GOOGLE,
                        googleUserId
                )
                .map(UserIdentity::getUser)
                .orElseGet(() -> createGoogleUser(googleUserId, email));

        if (!user.isEnabled()) {
            throw new InvalidCredentialsException();
        }

        String accessToken = jwtService.generateAccessToken(
                user.getId(),
                user.getEmail()
        );

        String refreshToken =
                refreshTokenService.createRefreshToken(user);

        return new AuthTokenResponse(
                user.getId(),
                user.getEmail(),
                accessToken,
                refreshToken,
                "Bearer",
                jwtService.getAccessTokenExpiration() / 1000
        );
    }

    private AppUser createGoogleUser(
            String googleUserId,
            String email
    ) {

        String normalizedEmail = email.trim().toLowerCase();

        if (appUserRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new EmailAlreadyExistsException(normalizedEmail);
        }

        AppUser user = new AppUser(normalizedEmail, null);
        user.setEmailVerified(true);

        user = appUserRepository.save(user);

        UserIdentity identity = new UserIdentity(
                user,
                AuthProvider.GOOGLE,
                googleUserId
        );

        userIdentityRepository.save(identity);

        return user;
    }
}
