package com.fitquest.user.controller;

import com.fitquest.user.dto.request.CreateUserProfileRequest;
import com.fitquest.user.dto.request.UpdateUserProfileRequest;
import com.fitquest.user.dto.response.UserProfileResponse;
import com.fitquest.user.service.UserProfileService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users/me/profile")
public class UserProfileController {

    private final UserProfileService userProfileService;

    public UserProfileController(UserProfileService userProfileService) {
        this.userProfileService = userProfileService;
    }

    @PostMapping
    public ResponseEntity<UserProfileResponse> createProfile(
            @AuthenticationPrincipal UUID authUserId,
            @Valid @RequestBody CreateUserProfileRequest request
    ) {
        UserProfileResponse response =
                userProfileService.createProfile(authUserId, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<UserProfileResponse> getProfile(
            @AuthenticationPrincipal UUID authUserId
    ) {
        return ResponseEntity.ok(
                userProfileService.getProfile(authUserId)
        );
    }

    @PutMapping
    public ResponseEntity<UserProfileResponse> updateProfile(
            @AuthenticationPrincipal UUID authUserId,
            @Valid @RequestBody UpdateUserProfileRequest request
    ) {
        return ResponseEntity.ok(
                userProfileService.updateProfile(authUserId, request)
        );
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteProfile(
            @AuthenticationPrincipal UUID authUserId
    ) {
        userProfileService.deleteProfile(authUserId);

        return ResponseEntity.noContent().build();
    }
}