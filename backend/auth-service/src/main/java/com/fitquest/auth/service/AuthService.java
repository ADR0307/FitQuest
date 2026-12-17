
package com.fitquest.auth.service;

import com.fitquest.auth.domain.entity.AppUser;
import com.fitquest.auth.domain.entity.PasswordResetToken;
import com.fitquest.auth.dto.request.LoginRequest;
import com.fitquest.auth.dto.request.RegisterRequest;
import com.fitquest.auth.dto.response.AuthResponse;
import com.fitquest.auth.exception.EmailAlreadyExistsException;
import com.fitquest.auth.exception.EmailNotVerifiedException;
import com.fitquest.auth.exception.InvalidCredentialsException;
import com.fitquest.auth.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.fitquest.auth.dto.response.AuthTokenResponse;
import com.fitquest.auth.security.jwt.JwtService;
import com.fitquest.auth.security.service.RefreshTokenService;
import com.fitquest.auth.dto.response.CurrentUserResponse;
import java.util.Optional;
import java.util.UUID;
import java.util.Locale;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final EmailVerificationService emailVerificationService;
    private final EmailSenderService emailSenderService;
    private final PasswordResetService passwordResetService;

    public AuthService(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            RefreshTokenService refreshTokenService,
            EmailVerificationService emailVerificationService,
            EmailSenderService emailSenderService,
            PasswordResetService passwordResetService
    ) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.emailVerificationService = emailVerificationService;
        this.emailSenderService = emailSenderService;
        this.passwordResetService = passwordResetService;
    }


    @Transactional
    public AuthResponse register(RegisterRequest request) {

        String normalizedEmail = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (appUserRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new EmailAlreadyExistsException(normalizedEmail);
        }

        String encodedPassword = passwordEncoder.encode(request.password());

        AppUser user = new AppUser(
                normalizedEmail,
                encodedPassword
        );

        AppUser savedUser = appUserRepository.save(user);

        String verificationToken =
                emailVerificationService.createVerificationToken(savedUser);

        emailSenderService.sendVerificationEmail(
                savedUser.getEmail(),
                verificationToken
        );

        return new AuthResponse(
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.isEmailVerified(),
                "Registration successful. Please check your email to verify your account."
        );
    }



    @Transactional
    public AuthTokenResponse login(LoginRequest request) {

        String normalizedEmail = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        AppUser user = appUserRepository
                .findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(InvalidCredentialsException::new);

        if (!user.isEnabled()) {
            throw new InvalidCredentialsException();
        }

        if (!passwordEncoder.matches(
                request.password(),
                user.getPasswordHash()
        )) {
            throw new InvalidCredentialsException();
        }

        if (!user.isEmailVerified()) {
            throw new EmailNotVerifiedException();
        }

        String accessToken = jwtService.generateAccessToken(
                user.getId(),
                user.getEmail()
        );

        String refreshToken = refreshTokenService.createRefreshToken(user);

        return new AuthTokenResponse(
                user.getId(),
                user.getEmail(),
                accessToken,
                refreshToken,
                "Bearer",
                jwtService.getAccessTokenExpiration() / 1000
        );
    }


    @Transactional
    public void resendVerificationEmail(String email) {

        String normalizedEmail = email.trim()
                .toLowerCase(Locale.ROOT);

        appUserRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(AppUser::isEnabled)
                .filter(user -> !user.isEmailVerified())
                .filter(user -> user.getPasswordHash() != null)
                .ifPresent(user -> {

                    String verificationToken =
                            emailVerificationService.createVerificationToken(user);

                    emailSenderService.sendVerificationEmail(
                            user.getEmail(),
                            verificationToken
                    );
                });
    }


    @Transactional
    public void forgotPassword(String email) {

        String normalizedEmail =
                email.trim().toLowerCase(Locale.ROOT);

        appUserRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(AppUser::isEnabled)
                .filter(user -> user.getPasswordHash() != null)
                .ifPresent(user -> {

                    String rawToken =
                            passwordResetService.createPasswordResetToken(user);

                    emailSenderService.sendPasswordResetEmail(
                            user.getEmail(),
                            rawToken
                    );
                });
    }


    @Transactional
    public void resetPassword(
            String rawToken,
            String newPassword
    ) {

        PasswordResetToken resetToken =
                passwordResetService.validatePasswordResetToken(rawToken);

        AppUser user = resetToken.getUser();

        String encodedPassword = passwordEncoder.encode(newPassword);

        user.setPasswordHash(encodedPassword);

        resetToken.markAsUsed();

        appUserRepository.save(user);

        refreshTokenService.revokeAllRefreshTokens(user.getId());
    }



    @Transactional(readOnly = true)
    public Optional<CurrentUserResponse> getCurrentUser(UUID userId) {

        return appUserRepository.findById(userId)
                .map(user -> new CurrentUserResponse(
                        user.getId(),
                        user.getEmail(),
                        user.isEmailVerified()
                ));
    }


}

