
package com.fitquest.auth.dto.request;

import com.fitquest.auth.validation.ValidPassword;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(

        @NotBlank(message = "Reset token is required")
        @Size(max = 255, message = "Reset token is too long")
        String token,

        @NotBlank(message = "New password is required")
        @ValidPassword
        String newPassword

) {
}
