
package com.fitquest.user.service;

import com.fitquest.user.domain.entity.UserProfile;
import com.fitquest.user.dto.request.CreateUserProfileRequest;
import com.fitquest.user.dto.request.UpdateUserProfileRequest;
import com.fitquest.user.dto.response.UserProfileResponse;
import com.fitquest.user.exception.ResourceAlreadyExistsException;
import com.fitquest.user.exception.ResourceNotFoundException;
import com.fitquest.user.repository.UserProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;

    public UserProfileService(UserProfileRepository userProfileRepository) {
        this.userProfileRepository = userProfileRepository;
    }

    public UserProfileResponse createProfile(
            UUID authUserId,
            CreateUserProfileRequest request
    ) {
        if (userProfileRepository.existsById(authUserId)) {
            throw new ResourceAlreadyExistsException(
                    "A profile already exists for this user."
            );
        }

        UserProfile profile = new UserProfile(authUserId);

        profile.setFullName(request.fullName());
        profile.setDateOfBirth(request.dateOfBirth());
        profile.setGender(request.gender());
        profile.setHeightCm(request.heightCm());
        profile.setWeightKg(request.weightKg());
        profile.setActivityLevel(request.activityLevel());
        profile.setFitnessGoal(request.fitnessGoal());
        profile.setProfileImageUrl(request.profileImageUrl());

        UserProfile savedProfile = userProfileRepository.save(profile);

        return toResponse(savedProfile);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(UUID authUserId) {
        UserProfile profile = userProfileRepository.findById(authUserId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User profile not found."
                ));

        return toResponse(profile);
    }

    public UserProfileResponse updateProfile(
            UUID authUserId,
            UpdateUserProfileRequest request
    ) {
        UserProfile profile = userProfileRepository.findById(authUserId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User profile not found."
                ));

        profile.setFullName(request.fullName());
        profile.setDateOfBirth(request.dateOfBirth());
        profile.setGender(request.gender());
        profile.setHeightCm(request.heightCm());
        profile.setWeightKg(request.weightKg());
        profile.setActivityLevel(request.activityLevel());
        profile.setFitnessGoal(request.fitnessGoal());
        profile.setProfileImageUrl(request.profileImageUrl());

        return toResponse(userProfileRepository.save(profile));
    }

    public void deleteProfile(UUID authUserId) {
        UserProfile profile = userProfileRepository.findById(authUserId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User profile not found."
                ));

        userProfileRepository.delete(profile);
    }

    private UserProfileResponse toResponse(UserProfile profile) {
        return new UserProfileResponse(
                profile.getAuthUserId(),
                profile.getFullName(),
                profile.getDateOfBirth(),
                profile.getGender(),
                profile.getHeightCm(),
                profile.getWeightKg(),
                profile.getActivityLevel(),
                profile.getFitnessGoal(),
                profile.getProfileImageUrl(),
                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }
}
