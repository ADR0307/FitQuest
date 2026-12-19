
package com.fitquest.user.dto.request;

import com.fitquest.user.domain.enums.ActivityLevel;
import com.fitquest.user.domain.enums.FitnessGoal;
import com.fitquest.user.domain.enums.Gender;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateUserProfileRequest(

        @Size(max = 100)
        String fullName,

        @Past
        LocalDate dateOfBirth,

        Gender gender,

        @DecimalMin("50.00")
        @DecimalMax("300.00")
        BigDecimal heightCm,

        @DecimalMin("20.00")
        @DecimalMax("500.00")
        BigDecimal weightKg,

        ActivityLevel activityLevel,

        FitnessGoal fitnessGoal,

        @Size(max = 500)
        String profileImageUrl

) {
}
