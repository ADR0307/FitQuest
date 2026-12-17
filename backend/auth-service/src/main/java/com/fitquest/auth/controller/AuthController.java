
package com.fitquest.auth.controller;

import com.fitquest.auth.dto.request.*;
import com.fitquest.auth.dto.response.AuthResponse;
import com.fitquest.auth.dto.response.AuthTokenResponse;
import com.fitquest.auth.security.service.RefreshTokenService;
import com.fitquest.auth.service.AuthService;
import com.fitquest.auth.service.EmailSenderService;
import com.fitquest.auth.service.EmailVerificationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.fitquest.auth.dto.response.CurrentUserResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.fitquest.auth.service.GoogleAuthService;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final RefreshTokenService refreshTokenService;
    private final GoogleAuthService googleAuthService;
    private final EmailVerificationService emailVerificationService;
    private final EmailSenderService emailSenderService;

    public AuthController(
            AuthService authService,
            RefreshTokenService refreshTokenService,
            GoogleAuthService googleAuthService,
            EmailVerificationService emailVerificationService,
            EmailSenderService emailSenderService
    ) {
        this.authService = authService;
        this.refreshTokenService = refreshTokenService;
        this.googleAuthService = googleAuthService;
        this.emailVerificationService = emailVerificationService;
        this.emailSenderService = emailSenderService;
    }


    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request
    ) {
        AuthResponse response = authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    @PostMapping("/login")
    public ResponseEntity<AuthTokenResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {
        AuthTokenResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }


    @PostMapping("/refresh")
    public ResponseEntity<AuthTokenResponse> refresh(
            @Valid @RequestBody RefreshTokenRequest request
    ) {
        AuthTokenResponse response = refreshTokenService.rotateRefreshToken(
                request.refreshToken()
        );

        return ResponseEntity.ok(response);
    }


    @GetMapping("/me")
    public ResponseEntity<CurrentUserResponse> getCurrentUser(
            @AuthenticationPrincipal UUID userId
    ) {
        return authService.getCurrentUser(userId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @AuthenticationPrincipal UUID userId,
            @Valid @RequestBody RefreshTokenRequest request
    ) {
        refreshTokenService.revokeRefreshToken(
                userId,
                request.refreshToken()
        );

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/google")
    public ResponseEntity<AuthTokenResponse> loginWithGoogle(
            @Valid @RequestBody GoogleLoginRequest request
    ) {
        return ResponseEntity.ok(
                googleAuthService.loginWithGoogle(request.idToken())
        );
    }

    @GetMapping("/verify-email")
    public ResponseEntity<String> verifyEmail(
            @RequestParam("token") String token
    ) {
        emailVerificationService.verifyEmail(token);

        return ResponseEntity.ok(
                "Email verified successfully. You can now log in to FitQuest."
        );
    }


    @PostMapping("/resend-verification")
    public ResponseEntity<String> resendVerificationEmail(
            @Valid @RequestBody ResendVerificationRequest request
    ) {
        authService.resendVerificationEmail(request.email());

        return ResponseEntity.ok(
                "If the account requires verification, an email will be sent shortly."
        );
    }


    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request
    ) {
        authService.forgotPassword(request.email());

        return ResponseEntity.ok(
                "If an account exists for this email, " +
                        "a password reset link will be sent shortly."
        );
    }


    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request
    ) {
        authService.resetPassword(
                request.token(),
                request.newPassword()
        );

        return ResponseEntity.ok(
                "Password has been reset successfully. You can now log in."
        );
    }


}
