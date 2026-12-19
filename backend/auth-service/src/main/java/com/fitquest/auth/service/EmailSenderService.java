
package com.fitquest.auth.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailSenderService {

    private static final Logger log =
            LoggerFactory.getLogger(EmailSenderService.class);

    private final JavaMailSender mailSender;
    private final String from;
    private final String verificationUrl;
    private final String passwordResetUrl;
    private final boolean mockEmailEnabled;

    public EmailSenderService(
            JavaMailSender mailSender,
            @Value("${fitquest.email.from}") String from,
            @Value("${fitquest.email.verification-url}") String verificationUrl,
            @Value("${fitquest.email.password-reset-url}") String passwordResetUrl,
            @Value("${fitquest.email.mock:false}") boolean mockEmailEnabled
    ) {
        this.mailSender = mailSender;
        this.from = from;
        this.verificationUrl = verificationUrl;
        this.passwordResetUrl = passwordResetUrl;
        this.mockEmailEnabled = mockEmailEnabled;
    }

    public void sendVerificationEmail(String recipient, String rawToken) {

        String verificationLink =
                verificationUrl + "?token=" + rawToken;

        if (mockEmailEnabled) {
            log.info("========================================");
            log.info("FITQUEST - MOCK VERIFICATION EMAIL");
            log.info("Recipient: {}", recipient);
            log.info("Verification link: {}", verificationLink);
            log.info("========================================");
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(recipient);
        message.setSubject("Verify your FitQuest account");

        message.setText("""
                Welcome to FitQuest!

                Thank you for creating an account.

                Please verify your email address by opening the link below:

                %s

                This link expires in 24 hours.

                If you did not create this account, you can ignore this email.

                The FitQuest Team
                """.formatted(verificationLink));

        try {
            mailSender.send(message);
        } catch (MailException exception) {
            throw new IllegalStateException(
                    "Unable to send email verification message",
                    exception
            );
        }
    }

    public void sendPasswordResetEmail(String recipient, String rawToken) {

        String resetLink = passwordResetUrl + "?token=" + rawToken;

        if (mockEmailEnabled) {
            log.info("========================================");
            log.info("FITQUEST - MOCK PASSWORD RESET EMAIL");
            log.info("Recipient: {}", recipient);
            log.info("Reset link: {}", resetLink);
            log.info("========================================");
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(recipient);
        message.setSubject("Reset your FitQuest password");

        message.setText("""
                Hello!

                We received a request to reset your FitQuest password.

                Use the following link to continue:
                %s

                This link expires in 15 minutes and can only be used once.

                If you did not request a password reset, you can safely ignore this email.

                The FitQuest Team
                """.formatted(resetLink));

        try {
            mailSender.send(message);
        } catch (MailException exception) {
            throw new IllegalStateException(
                    "Unable to send password reset email",
                    exception
            );
        }
    }
}
