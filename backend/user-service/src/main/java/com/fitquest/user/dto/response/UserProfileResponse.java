
package com.fitquest.user.dto.response;

import com.fitquest.user.domain.enums.ActivityLevel;
import com.fitquest.user.domain.enums.FitnessGoal;
import com.fitquest.user.domain.enums.Gender;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record UserProfileResponse(

        UUID authUserId,
        String fullName,
        LocalDate dateOfBirth,
        Gender gender,
        BigDecimal heightCm,
        BigDecimal weightKg,
        ActivityLevel activityLevel,
        FitnessGoal fitnessGoal,
        String profileImageUrl,
        Instant createdAt,
        Instant updatedAt

) {
}
